from pathlib import Path
import sys,os,json
src=Path(__file__).resolve().parent
sys.path.insert(0,str(src))
import cast as c
from cast import bpy,OUT,V,pi,sin,cos,radians
work=Path(os.environ['GUILD_WORK'])
args=sys.argv[sys.argv.index('--')+1:]
from mathutils import Matrix
def stage(width,height,samples):
    sc=bpy.context.scene
    sc.render.engine='CYCLES';sc.cycles.samples=samples;sc.cycles.use_denoising=True
    sc.cycles.max_bounces=3;sc.cycles.diffuse_bounces=1
    sc.cycles.use_adaptive_sampling=True
    sc.render.resolution_x=width;sc.render.resolution_y=height;sc.render.resolution_percentage=100
    sc.render.image_settings.file_format='PNG';sc.render.image_settings.color_mode='RGBA';sc.render.film_transparent=True
    sc.world=bpy.data.worlds.new('Studio');sc.world.color=(.49,.53,.63)
    sc.view_settings.view_transform='Khronos PBR Neutral'
    cam=bpy.data.objects.new('Lens',bpy.data.cameras.new('Lens'));sc.collection.objects.link(cam);sc.camera=cam
    cam.data.type='ORTHO';cam.data.ortho_scale=width/height*7.37
    cam.location=(0,-30,8.48);cam.rotation_euler=(V((0,0,3.15))-cam.location).to_track_quat('-Z','Y').to_euler()
    for p,w,color,r in [((-6,-6,9),2.28,(1,.851,.724),24),((6,-4,5),1.21,(.755,.842,1),30),((4,4,6),4.3,(1,.854,.656),16)]:
        sun=bpy.data.lights.new('Softbox','SUN');sun.energy=w;sun.color=color;sun.angle=radians(r)
        o=bpy.data.objects.new('Softbox',sun);sc.collection.objects.link(o);o.rotation_euler=(-V(p)).to_track_quat('-Z','Y').to_euler()
    return sc
def shot(dest):
    bpy.context.scene.render.filepath=str(dest)
    assert 'FINISHED' in bpy.ops.render.render(write_still=True)
mode=args.pop(0)
if mode=='preview':
    for k in range(3):
        c.reset()
        for i in range(6):
            ob,rig=c.build(k*6+i)
            rig.location.x=(i-2.5)*4.76
            rig.rotation_euler.z=radians(12 if i%2==0 else -12)
        sc=stage(1872,480,5)
        shot(work/f'test{k}.png')
if mode in ('front','back','all'):
    for k in (list(map(int,args)) or range(3)):
        c.reset()
        group=[]
        for i in range(6):
            ob,rig=c.build(k*6+i)
            group.append(rig)
            rig.location.x=(i-2.5)*5.04
        sc=stage(2520,615,5)
        sc.camera.data.ortho_scale=30.24
        sc.view_settings.exposure=.29
        sun=bpy.data.lights.new('Bounce','SUN')
        sun.energy=1.44;sun.color=(1,.936,.852);sun.angle=radians(27)
        obj=bpy.data.objects.new('Bounce',sun);sc.collection.objects.link(obj)
        obj.rotation_euler=V((.04,1,-.055)).to_track_quat('-Z','Y').to_euler()
        for back in ([False,True] if mode=='all' else [mode=='back']):
            for i,rig in enumerate(group):
                rig.rotation_euler.z=radians(156 if back else [15,-15,14,-12,16,-14][i])
            if back:
                sc.render.resolution_percentage=70;sc.cycles.samples=5
            dest=OUT/'Views'
            dest.mkdir(exist_ok=True)
            shot(dest/(('Back' if back else 'Front')+str(k+1)+'.png'))
