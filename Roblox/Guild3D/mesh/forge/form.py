from math import *
def add(a,b):return tuple(x+y for x,y in zip(a,b))
def sub(a,b):return tuple(x-y for x,y in zip(a,b))
def mul(a,f):return tuple(x*f for x in a)
def unit(a):return mul(a,1/sqrt(sum(x*x for x in a)))
def cross(a,b):return (a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0])
def rotate(v,rot):
 x,y,z=v
 a,b,c=map(radians,rot)
 y,z=y*cos(a)-z*sin(a),z*cos(a)+y*sin(a)
 x,z=x*cos(b)+z*sin(b),z*cos(b)-x*sin(b)
 return (x*cos(c)-y*sin(c),y*cos(c)+x*sin(c),z)
def xyz(v):return (v,v,v) if isinstance(v,(float,int)) else v
class Mesh:
 def __init__(self):
  self.parts=[]
  self.tris=0
 def raw(self,verts,faces,color):
  faces=list(map(list,faces))
  self.parts.append((list(verts),faces,color.lstrip('#')))
  self.tris+=sum(len(f)-2 for f in faces)
 def loft(self,rows,c):
  vs=[];fs=[];last=None
  for row in rows:
   cur=list(range(len(vs),len(vs)+len(row)));vs.extend(row)
   if last is None:
    if len(cur)>2:fs.append(cur[::-1])
   else:
    n=max(len(last),len(cur))
    for j in range(n):
     fs.append(list(dict.fromkeys([last[j%len(last)],last[(j+1)%len(last)],cur[(j+1)%len(cur)],cur[j%len(cur)]])))
   last=cur
  if len(cur)>2:fs.append(cur)
  self.raw(vs,fs,c)
 def lathe(self,center,profile,color,n=12,rot=(0,0,0)):
  self.loft([[add(center,rotate((r*cos(t*tau/n),y,(z[0] if z else r)*sin(t*tau/n)),rot)) for t in range(n if r else 1)] for y,r,*z in profile],color)
 def ball(self,center,radii,color,n=10,rings=6,rot=(0,0,0)):
  x,y,z=xyz(radii)
  self.lathe(center,[(-y,0)]+[(-y*cos(pi*k/rings),x*sin(pi*k/rings),z*sin(pi*k/rings)) for k in range(1,rings)]+[(y,0)],color,n,rot)
 def box(self,center,size,color,rot=(0,0,0)):
  x,y,z=mul(xyz(size),.5)
  self.loft([[add(center,rotate(p,rot)) for p in [(-x,k,-z),(x,k,-z),(x,k,z),(-x,k,z)]] for k in (-y,y)],color)
 def tube(self,points,radii,color,n=8):
  rows=[];u=None
  if isinstance(radii,(int,float)):radii=[radii]*len(points)
  for j,(p,r) in enumerate(zip(points,radii)):
   tangent=unit(sub(points[min(j+1,len(points)-1)],points[max(j-1,0)]))
   if u is None or sum(x*y for x,y in zip(tangent,u))**2>.99:u=(1,0,0) if abs(tangent[0])<.9 else (0,0,1)
   v=unit(cross(tangent,u));u=cross(v,tangent)
   rows.append([add(p,add(mul(u,r*cos(t*tau/n)),mul(v,r*sin(t*tau/n)))) for t in range(n if r else 1)])
  self.loft(rows,color)
 def ell(self,a,b,r,color,n=8,rings=5):
  d=sub(b,a)
  self.ball(mul(add(a,b),.5),(r,dist(a,b)/2,r),color,n,rings,(degrees(atan2(d[2],d[1])),0,0) if d[0]==0 else (0,-degrees(atan2(d[2],d[0])),-degrees(acos(unit(d)[1]))))
