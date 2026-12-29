"""Blender surface baker. Sample material patches from the RGBA references.
Object-space paint uses continuous triplanar coordinates, then bakes to UV islands.
The original images stay read-only."""
import bpy,numpy as np,math,json
from pathlib import Path
from math import *
def paint(i,ob,pts,normals,colors,ref,out,verts,tris):
 data=ob.data
 bpy.ops.object.select_all(action='DESELECT')
 bpy.context.view_layer.objects.active=ob;ob.select_set(True)
 bpy.ops.object.mode_set(mode='EDIT')
 bpy.ops.mesh.select_all(action='SELECT')
 bpy.ops.uv.smart_project(angle_limit=1.09,island_margin=.0045,scale_to_bounds=True)
 bpy.ops.object.mode_set(mode='OBJECT')
 uv=data.uv_layers.active
 coords=np.array([tuple(x.uv) for x in uv.data])
 coords[:,1]=1-coords[:,1]
 coords=np.clip(coords,0,1)
 sz=384 if i in (24,19,6,7,18,23,25,26,27,28,59,61,65,69,72) else 256
 inds=[];weights=[];pixels=[]
 for j,face in enumerate(tris):
  a,b,c=coords[j*3:j*3+3]*sz-.5
  lo=np.ceil(np.minimum(np.minimum(a,b),c)).astype(int)
  hi=np.floor(np.maximum(np.maximum(a,b),c)).astype(int)
  if (hi<lo).any():continue
  yy,xx=np.mgrid[lo[1]:hi[1]+1,lo[0]:hi[0]+1]
  p=xx.ravel()-a[0];q=yy.ravel()-a[1]
  x,y=b-a;z,w=c-a
  den=x*w-y*z
  if abs(den)<1e-8:continue
  u=(p*w-q*z)/den;v=(q*x-p*y)/den
  keep=(u>=0)&(v>=0)&(u+v<=1)
  if not np.any(keep):continue
  inds.append(np.tile(face,(keep.sum(),1)))
  weights.append(np.stack([1-u-v,u,v],axis=1)[keep])
  pixels.append((yy*sz+xx).ravel()[keep])
 pix=np.concatenate(pixels)
 idx=np.concatenate(inds)
 wt=np.concatenate(weights)
 def interp(values):return (values[idx]*wt[:,:,None]).sum(1)
 P=interp(pts);N=interp(normals);C=interp(colors)
 src=bpy.data.images.load(str(ref))
 W,H=src.size
 sample=np.empty(W*H*4,np.float32);src.pixels.foreach_get(sample)
 rgba=sample.reshape(H,W,4)[::-1]
 # The color of the visible patches, filtered for opaque material only.
 rgb=np.clip(rgba[:,:,:3],0,1)**(1/2.2)*255
 ok=rgba[:,:,3]>.92
 bpy.data.images.remove(src)
 # Match contiguous patches to component pigmentation; no silhouette, borders or transparent texels.
 step=4
 rad=max(4,min(W,H)//19)
 rows=[]
 for y in range(rad,H-rad,step):
  for x in range(rad,W-rad,step):
   if ok[y-rad:y+rad,x-rad:x+rad].all():rows.append((y,x))
 if not rows:
  y,x=np.where(ok);rows=list(zip(y[::11],x[::11]));rad=2
 cy,cx=np.array(rows).T
 def boxmean(src):
  g=np.pad(src.cumsum(0).cumsum(1),((1,0),(1,0),(0,0)))
  return (g[cy+rad,cx+rad]-g[cy-rad,cx+rad]-g[cy+rad,cx-rad]+g[cy-rad,cx-rad])/(4*rad*rad)
 avg=boxmean(rgb.astype(float));std=np.sqrt(np.maximum(0,boxmean(rgb.astype(float)**2)-avg**2)).mean(1)
 sig=((colors[idx].mean(1).astype(int)//32)*32+16)
 palette,key=np.unique(sig,return_inverse=True,axis=0);key=key.ravel()
 best=(((palette[:,None]-avg)**2).mean(2)+.52*(std-27)**2).argmin(1)[key]
 def mirror(a):return np.clip(np.floor(rad-abs((a+rad)%(4*rad)-2*rad)),-rad,rad-1).astype(int)
 x,y,z=P.T
 U=np.stack([z+.33*y,x+.17*z,x+.32*y],axis=1)
 V=np.stack([y-.11*z,z-.29*x,y-.13*x],axis=1)
 ny=cy[best,None]+mirror(V*96+1.6*np.sin(U*29))
 nx=cx[best,None]+mirror(U*96+1.9*np.sin(V*25))
 ny=ny.clip(0,H-1);nx=nx.clip(0,W-1)
 mix=N**4+.003;mix/=mix.sum(1,keepdims=True)
 tex=((rgb[ny,nx]-avg[best,None,:])*mix[:,:,None]).sum(1)
 # Split weathering, fibre, speckle and wear responses by material family.
 energy=.71 if i in (19,24,25,26,27,28) else .58
 C+=np.clip(energy*tex,-64,74)
 C+=np.clip(avg[best]-sig,-42,42)*.32
 grain=np.sin(x*184+y*203+z*131)*np.cos(y*127-z*77)
 C+=grain[:,None]*5
 if i==24:
  rust=(np.sin(x*28+z*49)+np.sin(y*63-x*37)+np.sin(z*115+y*71)+grain)
  C[(rust>2.42)&(C[:,0]>60)]*=[.91,.54,.31]
 if i in (6,7):
  fiber=np.sin(142*x+5*np.sin(y*6)+140*z)
  C[(sig[:,0]>160)&(sig[:,1]>115)]+=fiber[(sig[:,0]>160)&(sig[:,1]>115),None]*10
 if i==19:
  C[y>1.3]+=np.sin((x[y>1.3]+y[y>1.3]*.024)*392)[:,None]*6
 baked=np.zeros((sz,sz,4),dtype=np.uint8)
 baked.reshape(-1,4)[pix,:3]=np.clip(C,3,255).astype(np.uint8)
 baked.reshape(-1,4)[pix,3]=255
 # Island bleed for mip levels
 for step in (1,1,1,2,3,5,8,13,21,34):
  for a in (0,1):
   for j in (1,-1):
    more=np.roll(baked,j*step,axis=a)
    np.copyto(baked,more,where=(baked[:,:,3:]==0))
 baked[:,:,3]=255
 # Color managed sRGB texture, generated as a packed Blender resource.
 img=bpy.data.images.new('Patina_%02d'%i,width=sz,height=sz,alpha=True)
 img.colorspace_settings.name='sRGB'
 img.pixels.foreach_set(np.ascontiguousarray(baked[::-1],np.float32).ravel()/255)
 img.filepath_raw=str(out/f'{i}.png');img.file_format='PNG';img.save();img.pack()
 (out/f'{i}.pixels').write_bytes(baked.tobytes())
 mat=data.materials[0].copy()
 mat.name='Surface_%02d'%i
 data.materials[0]=mat
 nd=mat.node_tree.nodes
 bs=next(n for n in nd if n.type=='BSDF_PRINCIPLED')
 node=nd.new('ShaderNodeTexImage');node.image=img;node.location=(-380,-98);nd.active=node
 mat.node_tree.links.new(node.outputs['Color'],bs.inputs['Base Color'])
 # Split render vertices at UV seams and hard edges only. Keep the welded topology for QA.
 render=[];indices=[];cache={}
 for k,l in enumerate(data.loops):
  u,v=coords[k]
  nn=data.corner_normals[k].vector
  normal=(nn.x,nn.z,-nn.y)
  key=(l.vertex_index,round(u,6),round(v,6),*(round(z,4) for z in normal))
  if key not in cache:
   cache[key]=len(render)
   render.append([*verts[l.vertex_index][:6],*key[1:]])
  indices.append(cache[key])
 return {'v':render,'f':np.array(indices).reshape(-1,3).tolist()}
