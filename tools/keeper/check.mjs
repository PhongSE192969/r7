import { readFile } from 'node:fs/promises';
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import assert from 'node:assert/strict';
import {KeeperRig} from '../../src/keeper/rig.ts';
import {lanes,RESULT_MS,BOX_DELAY_MS,END} from '../../src/keeper/sequence.ts';
const bytes=await readFile('public/models/keeper.glb');
const manifest=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
assert.equal(manifest.skins.length,1);
assert.equal(manifest.meshes.length,1);
assert.equal(manifest.meshes[0].primitives.length,1);
const view=manifest.bufferViews[manifest.images[0].bufferView];
const start=28+bytes.readUInt32LE(12)+view.byteOffset;
assert.equal(bytes.readUInt32BE(start+16),1024);
assert.equal(bytes.readUInt32BE(start+20),1024);
assert.ok(bytes.length<5e6);
// Node has no GPU. Decode the rig and buffers and skip only image upload.
globalThis.self=globalThis;
globalThis.createImageBitmap=async()=>({width:1024,height:1024});
const gltf=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');
const {scene,animations}=gltf;
const mesh=scene.getObjectByName('Keeper');
assert.ok(mesh.isSkinnedMesh);
const pt=new THREE.Vector3();
const mixer=new THREE.AnimationMixer(scene);
const read=(n)=>scene.getObjectByName(n).getWorldPosition(new THREE.Vector3()).toArray().map(a=>a.toFixed(3)).join(',');
console.log(mesh.geometry.index.count/3,'triangles, joints:',mesh.skeleton.bones.length);
const boxes={};
for(const clip of animations){
  const action=mixer.clipAction(clip).setLoop(THREE.LoopOnce,1);
  action.clampWhenFinished=true;
  action.play();
  const frames=Array.from(clip.tracks[0].times);
  let floor=100,top=0,wide=0;
  let contact='';
  for(const t of frames){
    mixer.setTime(t);
    scene.updateMatrixWorld(true);
    let bottom=100;
    for(let i=0;i<mesh.geometry.attributes.position.count;i++){
      mesh.getVertexPosition(i,pt);
      bottom=Math.min(bottom,pt.y);top=Math.max(top,pt.y);wide=Math.max(wide,Math.abs(pt.x));
    }
    assert.ok(isFinite(top));
    floor=Math.min(floor,bottom);
    if(process.argv.includes('--detail')&&['Save_Right','Goalkeeper_Idle','Recovery','Save_Center'].includes(clip.name))console.log(t.toFixed(3),'floor',bottom.toFixed(3),read('Head'),read('LeftGrip'));
    if(Math.abs(t-.46)<.0001)contact=read('LeftGrip')+' | '+read('RightGrip');
  }
  console.log(clip.name, floor.toFixed(3),top.toFixed(3),wide.toFixed(3),contact);
  boxes[clip.name]={floor,top,wide};
  action.stop();
}
mixer.uncacheRoot(scene);
const rig=new KeeperRig(scene,animations);
const player=scene.getObjectByName('Keeper');
let bottom=0,step=0;
const prev=new THREE.Vector3();
for (const target of [...lanes(3),...lanes(4)]) {
  for (const goal of [false,true]) {
    const shot={target,goal,start:0};
    const phases=new Set();
    const mid=new THREE.Vector3();
    let minY=10, floorTime=0;
    rig.update(-5,shot);
    for(let j=0;j<=140;j++) {
      rig.update(j*10,shot);
      phases.add(rig.phase);
      if(j*10===RESULT_MS && !goal){
        assert.ok(rig.gloves(mid).distanceTo(rig.ball)<1e-4);
        assert.ok(Math.hypot(target.x-rig.ball.x,target.y-rig.ball.y)<.04);
      }
      if(j*10===RESULT_MS && goal)assert.ok(rig.ball.z<0);
      if(j*10===RESULT_MS+BOX_DELAY_MS)assert.equal(rig.phase,'IDLE');
      if(j>0)step=Math.max(step,prev.distanceTo(rig.hip));
      prev.copy(rig.hip);
      if(!goal && j%2===0) {
        for(let i=0;i<player.geometry.attributes.position.count;i+=5) {
          player.getVertexPosition(i,pt);
          if(pt.y<minY){minY=pt.y;floorTime=j;}
          bottom=Math.min(bottom,pt.y);
        }
      }
    }
    if(!goal)console.log(target.save,'min y',minY.toFixed(4),'at',floorTime/100);
    assert.deepEqual([...phases],['PREPARE','DIVE',goal?'MISS':'SAVE','RECOVERY','IDLE']);
  }
}
console.log({bottom,step});
assert.ok(bottom > -.003);
for(let i=0;i<100;i++){
  const shot={target:lanes(3)[i%3],goal:!!(i%2),start:0};
  for(let j=0;j<END+.15;j+=.04)rig.update(j*1000,shot);
}
assert.equal(rig.mixer.stats.actions.inUse,1);
rig.dispose();
assert.equal(rig.mixer.stats.actions.total,0);
console.log('Pass: transitions, 14 trajectories, 100-shot reuse and mixer cleanup.');
