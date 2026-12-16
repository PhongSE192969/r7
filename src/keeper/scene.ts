import {
  CanvasTexture, DirectionalLight,
  HemisphereLight, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, PlaneGeometry, Scene, SphereGeometry, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader, type GLTF } from 'three/addons/loaders/GLTFLoader.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { KeeperRig } from './rig';
import { GROUND, HEIGHT, WIDTH, type Shot } from './sequence';

let asset: Promise<GLTF> | undefined;
export function loadKeeper() {
  // Shared immutable geometry, material and clips. Only the skeleton is cloned.
  return asset ??= new GLTFLoader().loadAsync('/models/keeper.glb').catch(error => {
    asset = undefined;
    throw error;
  });
}

function football() {
  // Twelve leather pentagons around the vertices of an icosahedron.
  const geo = new SphereGeometry(1, 48, 30);
  const phi = (1 + Math.sqrt(5)) / 2;
  const poles: Vector3[] = [];
  for (const a of [-1, 1]) for (const b of [-phi, phi]) {
    poles.push(new Vector3(0,a,b).normalize(),new Vector3(a,b,0).normalize(),new Vector3(b,0,a).normalize());
  }
  // Compute a continuous chart, including the narrow stitched hexagon seams.
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size; canvas.height = size/2;
  const ctx = canvas.getContext('2d')!;
  const pixels = ctx.createImageData(size,size/2);
  const dir = new Vector3();
  for (let y = 0; y < size/2; ++y) {
    const elevation = Math.PI * (y+.5) / (size/2);
    for (let x = 0; x < size; ++x) {
      const a = 2*Math.PI*(x+.5)/size;
      dir.set(-Math.cos(a)*Math.sin(elevation),Math.cos(elevation),Math.sin(a)*Math.sin(elevation));
      let p = -2, q = -2, r = -2;
      for (const pole of poles) {
        const d = dir.dot(pole);
        if (d>p) { r=q; q=p; p=d; }
        else if (d>q) { r=q; q=d; }
        else if (d>r) r=d;
      }
      const panel = p-q > .205;
      const seam = Math.abs(p-q-.205)<.012 || q-r<.012;
      const base = panel ? 18 : seam ? 146 : 247;
      pixels.data.set([base,base+4,base+13,255],4*(x+y*size));
    }
  }
  ctx.putImageData(pixels,0,0);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = 'srgb';
  return new Mesh(geo, new MeshStandardMaterial({map:texture, roughness:.58, transparent:true}));
}

function shadow() {
  const canvas = document.createElement('canvas');
  canvas.width=128;canvas.height=64;
  const ctx=canvas.getContext('2d')!;
  const fill=ctx.createRadialGradient(64,32,1,64,32,62);
  fill.addColorStop(0,'#01150cf0'); fill.addColorStop(.5,'#00150970'); fill.addColorStop(1,'#00100800');
  ctx.fillStyle=fill;ctx.fillRect(0,0,128,64);
  return new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({
    map:new CanvasTexture(canvas),transparent:true,depthWrite:false,
  }));
}

export function mountScene(canvas: HTMLCanvasElement, gltf: GLTF, current: () => Shot | null) {
  const renderer = new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
  const scene = new Scene();
  const camera = new OrthographicCamera(-WIDTH/2, WIDTH/2, HEIGHT*GROUND, HEIGHT*(GROUND-1),.1,30);
  camera.position.z = 9;
  const model = clone(gltf.scene);
  const rig = new KeeperRig(model,gltf.animations);
  const ball = football();
  const shade = shadow();
  const underBall = shade.clone();
  underBall.material = shade.material.clone();
  scene.add(model,ball,shade,underBall);
  const key = new DirectionalLight(0xfff2e2,1.92);
  const rim = new DirectionalLight(0xc8eaff,2.35);
  key.position.set(-3,5,5);
  rim.position.set(3,4,-3);
  scene.add(new HemisphereLight(0xf2f8ff,0xc5cddb,1.61),key,rim);
  // Evaluate deformation on the GPU. The origin changes during dives.
  model.traverse(o => {o.frustumCulled=false;});
  const low = matchMedia('(pointer: coarse)').matches || navigator.hardwareConcurrency <= 4;
  const resize = () => {
    const {clientWidth:w,clientHeight:h} = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio,low ? 1.5 : 2, 1600/w));
    renderer.setSize(w,h,false);
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  let raf=0, last=-Infinity;
  function render(now:number) {
    raf=requestAnimationFrame(render);
    if(document.hidden || !canvas.clientWidth) return;
    const shot=current();
    const active=shot && now-shot.start < 1430;
    if(now-last < (active && !low ? 1000/65 : 1000/32)) return;
    last=now;
    rig.update(now, shot);
    ball.position.copy(rig.ball);
    ball.scale.setScalar(rig.radius);
    ball.rotation.set(-rig.spin,.32+.39*rig.spin,.4+rig.spin*.2);
    ball.material.opacity=rig.opacity;
    ball.visible=rig.opacity>.005;
    const air = Math.max(0,rig.hip.y-.88);
    const grounded=MathUtils.clamp((.86-rig.hip.y)*1.4,0,1);
    shade.position.set(rig.hip.x,-.012,-1);
    shade.scale.set(1.86+grounded*1.25,.37+air*.35,1);
    shade.material.opacity=.78-air*.45;
    underBall.position.set(rig.ball.x,Math.min(0,rig.ball.y-rig.radius),-1);
    underBall.scale.set(rig.radius*3.2,.29,1);
    underBall.material.opacity=rig.opacity*Math.max(0,.75-rig.ball.y*.57);
    renderer.render(scene,camera);
  }
  render(performance.now());
  return () => {
    cancelAnimationFrame(raf);
    observer.disconnect();
    rig.dispose();
    model.traverse(o => {if ('skeleton' in o) (o as import('three').SkinnedMesh).skeleton.dispose();});
    shade.geometry.dispose();shade.material.map?.dispose();shade.material.dispose();
    underBall.material.dispose();
    ball.geometry.dispose();ball.material.map?.dispose();ball.material.dispose();
    renderer.dispose();
  };
}
