"""Blender 5: render the actual exported skin in bind pose. No source image needed."""
import bpy as b, math, sys
from pathlib import Path
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
b.ops.import_scene.gltf(filepath=str(Path('public/models/keeper.glb').resolve()))
scene=b.context.scene
out=Path('.keeper-check').resolve()
out.mkdir(exist_ok=True)
if '--editable' in sys.argv:
    for action in b.data.actions:
        action.use_fake_user=True
    b.ops.file.pack_all()
    b.ops.wm.save_as_mainfile(filepath=str(out/'keeper.blend'),compress=True)
for obj in list(scene.objects):
    if obj.type=='ARMATURE':
        obj.animation_data_clear()
        obj.data.pose_position='REST'
        rig=obj
print('Imported skeleton',len(rig.data.bones),'actions',len(b.data.actions),flush=True)
scene.render.engine='CYCLES'
scene.cycles.samples=4
scene.cycles.use_denoising=True
scene.cycles.max_bounces=1
scene.view_settings.view_transform='Standard'
scene.world=b.data.worlds.new('Studio')
scene.world.color=(.46,.5,.55)
def light(p,energy,size):
    b.ops.object.light_add(type='AREA',location=p)
    o=b.context.object
    o.rotation_euler=(Vector((0,0,1.1))-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.energy=energy;o.data.shape='DISK';o.data.size=size
light((-2,-3,4),230,3)
light((3,-2,2),90,2)
light((1,2,3),260,2)
b.ops.object.camera_add()
cam=scene.camera=b.context.object
cam.data.type='ORTHO'
def render(name,az,z,scale,w,h):
    a=math.radians(az)
    cam.location=(4*math.sin(a),-4*math.cos(a),z)
    cam.rotation_euler=(Vector((0,0,z))-cam.location).to_track_quat('-Z','Y').to_euler()
    cam.data.ortho_scale=scale
    scene.render.resolution_x=w;scene.render.resolution_y=h
    scene.render.resolution_percentage=100
    scene.render.filepath=str(out/(name+'.png'))
    b.ops.render.render(write_still=True)
render('front',0,.92,1.94,475,740)
render('face',22,1.656,.375,410,410)
render('profile',-90,.92,1.94,315,650)
render('back',180,.92,1.94,475,740)
render('other',90,.92,1.94,315,650)
