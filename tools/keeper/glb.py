"""Small, indexed, one-material glTF skin writer. Inputs use reference pixels, Y down."""
import io, struct, json, math
import numpy as np
from pathlib import Path

SCALE = .003
REFLECT = np.diag([1.,-1.,1.])

def world(p):
    return (np.asarray(p)-[0,615,0]) @ REFLECT * SCALE

def quaternion(m):
    # Stable even when a world-space rotation crosses 180 degrees.
    a,b,c = m
    q = np.array([1+a[0]-b[1]-c[2], 1-a[0]+b[1]-c[2],
                  1-a[0]-b[1]+c[2],1+np.trace(m)])
    i = q.argmax()
    q = np.array([[q[0],a[1]+b[0],a[2]+c[0],c[1]-b[2]],
                  [a[1]+b[0],q[1],b[2]+c[1],a[2]-c[0]],
                  [a[2]+c[0],b[2]+c[1],q[2],b[0]-a[1]],
                  [c[1]-b[2],a[2]-c[0],b[0]-a[1],q[3]]])[i]
    return q/np.linalg.norm(q)

def slerp(a,b,t):
    q1,q2=quaternion(a),quaternion(b)
    if q1@q2<0:q2=-q2
    angle=np.arccos(np.clip(q1@q2,0,1))
    if angle<1e-7:return a
    x,y,z,w=(np.sin((1-t)*angle)*q1+np.sin(t*angle)*q2)/np.sin(angle)
    return np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],
        [2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],
        [2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])

def ground_keys(frames,bones,points,joint,weights):
    # Sample the actual weighted deformations between IK poses. Raise only
    # penetrating frames, preserving jump altitude and lateral travel.
    t=[];out=[]
    for a,b in zip(frames,frames[1:]):
        count=math.ceil((b[0]-a[0])*60)
        for i in range(count+int(b is frames[-1])):
            u=i/count
            delta=a[1]*(1-u)+b[1]*u
            centers={};R={};rows=[]
            for n,(parent,p) in bones.items():
                local=slerp(a[2][n],b[2][n],u) if n in a[2] else np.eye(3)
                R[n]=R[parent]@local if parent else local
                centers[n]=centers[parent]+R[parent]@(p-bones[parent][1]) if parent else p+delta
                rows.append([*R[n][1],centers[n][1]-R[n][1]@p])
            transformed=np.einsum('ijk,ik,ij->i',np.asarray(rows)[joint],points,weights)
            delta[1]-=max(0,transformed.max()-614.35)
            t.append([a[0]+u*(b[0]-a[0])]);out.append(delta@REFLECT*SCALE)
    return t,out

def write(file, bones, vertices, uvs, influences, triangles, atlas, clips):
    names=list(bones)
    xyz=world(vertices)
    tri=np.array(triangles)
    a,b,c=xyz[tri].transpose(1,0,2)
    face=np.cross(b-a,c-a)
    # Weld shading across chart seams, while keeping the UVs split.
    _,ind=np.unique(np.round(xyz,6),axis=0,return_inverse=True)
    ind=ind.flatten()
    normals=np.zeros_like(xyz)
    for i in range(3): np.add.at(normals, ind[tri[:,i]], face)
    normals=normals[ind]
    normals/=np.maximum(1e-12,np.linalg.norm(normals,axis=1)[:,None])
    assert np.min(np.linalg.norm(normals,axis=1))>.99
    joint=np.zeros((len(xyz),4),dtype='u1')
    wt=np.zeros((len(xyz),4))
    for i,d in enumerate(influences):
        for j,(n,w) in enumerate(d.items()):
            joint[i,j]=names.index(n)
            wt[i,j]=w
    assert np.allclose(wt.sum(axis=1),1) and wt.min()>=0
    raw=bytearray()
    views=[];acc=[]
    def blob(data):
        raw.extend(bytes(-len(raw)%4))
        views.append(dict(buffer=0,byteOffset=len(raw),byteLength=len(data)))
        raw.extend(data)
        return len(views)-1
    def put(data,typ='VEC3',fmt='f',bounds=False):
        arr=np.array(data,dtype={'f':'<f4','h':'<u2','b':'u1'}[fmt])
        assert np.isfinite(arr).all()
        desc=dict(bufferView=blob(arr.tobytes()),type=typ,count=len(arr),
                  componentType={'f':5126,'h':5123,'b':5121}[fmt])
        if bounds:
            desc.update(min=arr.min(axis=0).tolist(),max=arr.max(axis=0).tolist())
        acc.append(desc)
        return len(acc)-1
    attrs=dict(POSITION=put(xyz,bounds=True),NORMAL=put(normals),TEXCOORD_0=put(uvs,'VEC2'),
               JOINTS_0=put(joint,'VEC4','b'),WEIGHTS_0=put(wt,'VEC4'))
    prim=dict(attributes=attrs,indices=put(tri.flatten(),'SCALAR','h'),material=0)
    nodes=[];ibm=[]
    for name,(parent,p) in bones.items():
        m=np.eye(4); m[3,:3]=-world(p);ibm.append(m)
        d=world(p)-(world(bones[parent][1]) if parent else 0)
        node=dict(name=name,translation=d.tolist())
        children=[i for i,n in enumerate(names) if bones[n][0]==name]
        if children:node['children']=children
        nodes.append(node)
    nodes.append(dict(name='Keeper',mesh=0,skin=0))
    anim=[]
    for clip,frames in clips.items():
        t=put([[f[0]] for f in frames],'SCALAR',bounds=True)
        channels=[];samplers=[]
        def track(n,path,values,typ,keys=t):
            channels.append(dict(sampler=len(samplers),target=dict(node=names.index(n),path=path)))
            samplers.append(dict(input=keys,output=put(values,typ),interpolation='LINEAR'))
        times,positions=ground_keys(frames,bones,np.c_[vertices,np.ones(len(xyz))],joint,wt)
        track('Root','translation',positions,'VEC3',put(times,'SCALAR',bounds=True))
        for n in names:
            if n not in frames[0][2]:continue
            values=[]
            for _,_,rot in frames:
                q=quaternion(REFLECT@rot[n]@REFLECT)
                if values and values[-1]@q<0:q=-q
                values.append(q)
            track(n,'rotation',values,'VEC4')
        anim.append(dict(name=clip,channels=channels,samplers=samplers))
    img=io.BytesIO()
    atlas.save(img,format='PNG',optimize=True)
    image=blob(img.getvalue())
    skin=dict(name='KeeperHumanoid',joints=list(range(len(names))),skeleton=0,
              inverseBindMatrices=put(ibm,'MAT4'))
    raw.extend(bytes(-len(raw)%4))
    doc=dict(asset=dict(version='2.0',generator='MLN131 Keeper Workshop'),scene=0,
             scenes=[dict(nodes=[0,len(names)])],nodes=nodes,skins=[skin],animations=anim,
             meshes=[dict(name='MatchKit',primitives=[prim])],
             materials=[dict(name='Keeper_Atlas',pbrMetallicRoughness=dict(
                 baseColorTexture=dict(index=0),roughnessFactor=.79,metallicFactor=0))],
             textures=[dict(source=0)],images=[dict(bufferView=image,mimeType='image/png')],
             buffers=[dict(byteLength=len(raw))],bufferViews=views,accessors=acc)
    data=json.dumps(doc,separators=(',',':')).encode()
    data+=b' '*(-len(data)%4)
    file.parent.mkdir(exist_ok=True,parents=True)
    file.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(data)+len(raw),len(data),b'JSON')
                     +data+struct.pack('<I4s',len(raw),b'BIN\0')+raw)
    print(file,len(xyz),'vertices',len(tri),'triangles',len(names),'joints',len(anim),'clips',file.stat().st_size,'bytes')
