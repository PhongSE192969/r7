"""Build one skinned goalkeeper. Run from the project root with the four-view sheet."""
from pathlib import Path
import math, sys
sys.path.insert(0,str(Path('.keeper-tools').resolve()))
import numpy as np
from PIL import Image
from motion import bones, make_clips
from glb import write

source=np.array(Image.open(sys.argv[1]).convert('RGB').resize((1254,1254)),float)
atlas=np.zeros((1024,1024,3),np.uint8)
V=[];UV=[];W=[];F=[]
palette=['#e1a587','#ca8669','#995640','#36221c','#291e1a','#46302a','#513931',
         '#ff9113','#e57707','#b8540a','#19233d','#263457','#11192c','#37476a',
         '#fffcf2','#d5d7dd','#a5aabd','#343e58','#222d49','#0e1422','#576a8b',
         '#fff3d6','#392821','#bf6c51','#e2a085','#744738','#241a18','#4c3731']
for i,c in enumerate(palette):
    atlas[952:,i*32:i*32+32]=list(bytes.fromhex(c[1:]))
def uv(color):
    return ((color*32+16)/1024,988/1024)
def vec(p):
    return np.asarray(p,float)
def unit(v):
    return v/np.linalg.norm(v)
def smooth(a,b,x):
    u=np.clip((x-a)/(b-a),0,1)
    return u*u*(3-2*u)
def mix(a,b,t):
    return a+(b-a)*t
def skin(a,b,t):
    return {a:float(1-t),b:float(t)}
def vertex(p,tc,w):
    V.append(p);UV.append(tc);W.append({w:1} if isinstance(w,str) else w)
    return len(V)-1
def grid(rows,color,weight,chart=None,cap=True,flip=False):
    """Loft longitudinal edge loops. Vertex order is back -> left -> front -> right."""
    count=len(rows[0]);ids=[]
    for i,row in enumerate(rows):
        a=[]
        for j,p in enumerate(row):
            w=weight(i,j,p) if callable(weight) else weight
            if chart:
                x,y,l,h=chart;tc=((x+.5+(l-1)*j/(count-1))/1024,(y+.5+(h-1)*i/(len(rows)-1))/1024)
            else:tc=uv(color(i,j,p) if callable(color) else color)
            a.append(vertex(p,tc,w))
        ids.append(a)
    def face(a,b,c):
        F.append((a,c,b) if flip else (a,b,c))
    for a,b in zip(ids,ids[1:]):
        for j in range(count-1):
            face(a[j],b[j],a[j+1]);face(b[j],b[j+1],a[j+1])
    if cap:
        for k in [0,-1]:
            row=ids[k];middle=row[count//2]
            center=vertex(np.mean(rows[k][:-1],axis=0),UV[middle],W[middle])
            for j in range(count-1):
                if k==0:face(center,row[j],row[j+1])
                else:face(center,row[j+1],row[j])
    if chart: bake(np.array(rows),chart,color)
def sample(x,y):
    i=x.astype(int);j=y.astype(int)
    u=(x-i)[...,None];v=(y-j)[...,None]
    return mix(mix(source[j,i],source[j,i+1],u),mix(source[j+1,i],source[j+1,i+1],u),v)
def bake(rows,chart,kind):
    # Re-project the four calibrated views into continuous cylindrical UV charts.
    x0,y0,w,h=chart
    yy,xx=np.mgrid[:h,:w]
    t=yy/(h-1)*(len(rows)-1);u=xx/(w-1)*(rows.shape[1]-1)
    i=np.minimum(t.astype(int),len(rows)-2);j=np.minimum(u.astype(int),rows.shape[1]-2)
    f=(u-j)[...,None];g=(t-i)[...,None]
    p=mix(mix(rows[i,j],rows[i,j+1],f),mix(rows[i+1,j],rows[i+1,j+1],f),g)
    x,y,z=p.transpose(2,0,1)
    a=(xx/(w-1)-.5)*2*np.pi
    ca=np.cos(a)
    front=sample(x+312,y)
    back=sample(940-x,y+623)
    if kind in ('face','hair','ear'):
        side=np.where((x<0)[...,None],sample(940-z,y-.7),sample(312+z,y+624))
        col=mix(side,front,smooth(.23,.69,ca)[...,None])
        col=mix(col,back,smooth(.26,.72,-ca)[...,None])
        if kind=='ear':col=side
        if kind=='face' or kind=='ear':
            valid=smooth(1,24,col[:,:,0]-col[:,:,2])*smooth(64,134,col[:,:,0])
            col=mix(vec([193,126,98]),col,valid[...,None])
            col=np.where(((ca>.38)&(y>48)&(y<97)&(np.abs(x)<24))[...,None],front,col)
            col=col*.93+13
        else:
            col=mix(vec([45,32,27]),col,smooth(125,62,col[:,:,0])[...,None])
            col=col*.91+2
    else:
        base=vec([245,131,9] if kind!='leg' else [28,37,61])
        col=mix(back,front,smooth(-.48,.48,ca)[...,None])
        if kind=='leg':valid=smooth(130,65,col[:,:,0])*smooth(0,12,col[:,:,2]-col[:,:,0])
        else:valid=smooth(54,158,col[:,:,0]-col[:,:,2])
        col=mix(base,col,(valid*.72)[...,None])
        if kind=='shirt' or kind=='arm':col=col*vec([1.03,1.01,.88])
        # Knit grain and shaded edge stitching.
        grain=np.sin(xx*2.8+np.sin(yy*2.5))*.012+np.sin(yy*2.4)*.009
        col*= (1+grain)[...,None]
        line=lambda delta:np.exp(-delta**2)
        seam=line((np.abs(a)-1.29)*63)
        if kind=='shirt':
            seam+=line((y-122-abs(x)*.43)/.85)*(abs(x)>23)*(ca>0)
            seam+=line((y-302)/.65)
        if kind=='leg':seam+=line((y-418-3*np.cos(a*2))/.85)
        col*= (1-.24*seam)[...,None]
    atlas[y0-4:y0+h+4,x0-4:x0+w+4]=np.pad(np.clip(col,0,255).astype('uint8'),((4,4),(4,4),(0,0)),mode='edge')
def angles(n):
    return np.linspace(-np.pi,np.pi,n+1)
def tube(points,radii,color,weight,n=6):
    pts=np.array(points,float);rows=[];u=None
    for i,p in enumerate(pts):
        d=unit(pts[min(len(pts)-1,i+1)]-pts[max(i-1,0)])
        if u is None:u=vec([1,0,0] if abs(d[0])<.85 else [0,0,1])
        u=unit(u-d*(d@u));v=np.cross(u,d)
        r=radii[i] if isinstance(radii,list) else radii
        rx,rz=r if isinstance(r,tuple) else (r,r)
        rows.append([p+u*rx*np.sin(a)+v*rz*np.cos(a) for a in angles(n)])
    grid(rows,color,weight)
def loft(profile,n,color,weight,chart=None,shape=None):
    rows=[]
    for i,(y,x,z,w,d) in enumerate(profile):
        row=[]
        for a in angles(n):
            p=vec([x+w*math.sin(a),y,z+d*math.cos(a)])
            row.append(shape(p,a,i) if shape else p)
        rows.append(row)
    grid(rows,color,weight,chart)
def oval(p,r,c,w,n=10,m=6):
    x,y,z=p;rx,ry,rz=r
    loft([(y-ry*math.cos(t),x,z,rx*math.sin(t),rz*math.sin(t)) for t in np.linspace(.12,math.pi-.12,m)],n,c,w)
def bez(ctrl,n=9):
    a,b,c,d=vec(ctrl)
    return [(1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d for t in np.linspace(0,1,n)]

# Face: anatomical cross-sections (height, half width, bare front, occiput).
skull=[(19,5,6,-12),(23,17,20,-26),(28,24,28,-33),(34,28,32,-37),(42,30,34,-39),
 (49,30.5,35,-40),(54,30,35,-40),(57,30,35,-40),(60,30,34,-40),(62,30,33,-40),
 (64,30,32.5,-40),(65.5,30,32,-39),(67,30,32,-39),(68.5,30,32,-39),(70,30,33,-38),
 (72,30.2,33,-37),(74,30.3,33.5,-36),(76,30.1,34,-35),(78,29.8,34,-34),
 (80,29.4,34,-32),(82,29,34,-30),(84,28.8,34,-28),(86,28.3,34,-26),(88,28,34,-23),
 (90,27.3,34,-21),(92,26.7,34,-19),(94,26,33.5,-16),(96,25.3,33,-13),
 (99,23,33,-8),(102,20,33,-2),(105,17,33,4),(108,13,32,11),(110,9,30,17),(111,5,28,21)]
def sculpt(p,a,i):
    x,y,z=p;u=abs(x)
    if math.cos(a)<0:return p
    def bump(u0,y0,sx,sy):
        return math.exp(-((u-u0)/sx)**2-((y-y0)/sy)**2)
    # Nose pyramid, alae, brows, lids, cheekbones, philtrum and upturned lips.
    z+=math.cos(a)**.65*(
        3*bump(0,63,4,7)+6*bump(0,73,4.6,8)+6*bump(0,78,5.3,4.1)+3*bump(5,79,3,2.7)
        -1.6*bump(3,81,1.3,1)+2.6*bump(13,59,9,3)-3.1*bump(13.1,66,8,4)
        +1.9*bump(13,66,5.5,2)+.8*bump(13,63,6,1)+.7*bump(13,68,6,1)
        +3*bump(18,76,8,7)-1.7*bump(13,88,2.3,4)+1.7*bump(0,84,8,4)
        -.9*bump(0,84,1.3,2)+2.6*bump(3,89,7,1.9)+2.2*bump(0,92.4,8,1.8)
        -1.2*bump(0,96,8,2.8)+1.2*bump(0,103,9,4))
    return [x,y,z]
loft([(y,0,(f+b)/2,w,(f-b)/2) for y,w,f,b in skull],56,'face','Head',(6,6,496,255),sculpt)
loft([(78,0,-6,18,19),(99,0,-5,22,22),(113,0,-4,21,22),(122,0,-3,24,23),(135,0,0,28,25)],24,0,
     lambda i,j,p:skin('Head','Neck',smooth(87,116,p[1])))
for s in [-1,1]:
    def ear(p,a,i):
        p[0]+=s*(1.4*math.cos(a)-1.4*math.sin(i*.8))
        return p
    loft([(y,31*s,z,r,d) for y,z,r,d in [(65,-1,2,3),(67,-1,4,6),(70,-2,5,7),(75,-2,5,7),(81,-1,4,6),(86,1,3,4),(88,2,1,2)]],
         14,'ear','Head',(515 if s<0 else 652,6,126,110),ear)
    tube([(s*33,84,3),(s*35,79,2),(s*36,73,0),(s*34,69,-3),(s*31,68,-4)],[.7,1,1.2,1,.6],0,'Head')
# Swept undercut with a variable hairline and molded ridges.
def hairpoint(a,t):
    ca=math.cos(a);sa=math.sin(a)
    edge=np.interp(abs(a),[0,.49,.81,1.04,1.22,1.45,1.65,1.93,2.28,3.15],[35,34,37,44,52,69,63,79,93,99])
    end=math.acos(np.clip((58-edge)/43,-1,1))
    b=.04+t*(end-.04)
    wave=math.sin(14*a+4*t+math.sin(3*a))*.8+math.sin(32*a+8*t)*.38
    bulge=math.sin(t*np.pi)
    x=(35+wave+2*bulge)*sa*math.sin(b)-4*(1-t)
    z=(44+wave+3*bulge)*ca*math.sin(b)-3
    if ca>0:z+=max(0,ca)**3*(2*bulge+.4*t)
    y=58-43*math.cos(b)-bulge*(1+5*max(ca,0)*math.cos(a*3+.7))
    return vec([x,y,z])
hair=[[hairpoint(a,t) for a in angles(48)] for t in np.linspace(0,1,15)]
hair.append([p*vec([.85,1,.86])+[0,-1,0] for p in hair[-1]])
grid(hair,'hair','Head',(6,272,495,194))
for k in range(9):
    pts=bez([[-31+k*.3,49-k*.8,14+k*.8],[-27,18-k*.6,27+k*.6],[13,27-k*2,41-k*1.6],[23+k*.21,36-k,21-k*1.3]],12)
    tube(pts,[.25,1.3,1.7,1.9,1.8,1.7,1.8,1.7,1.6,1.2,.8,.25],[4,5,3,22,4,5,3,4,5][k],'Head',6)
for s in [-1,1]:
    for k in range(5):
        pts=bez([[24*s,34+k*3,27],[39*s,32+k*4,12],[39*s,44+k*4,-9],[29*s,55+k*2,-25]],9)
        tube(pts,[.3,1.7,2,2.2,2.4,2.1,1.9,1.3,.4],[3,5,4,22,4][k],'Head')
# Athletic cut with a ribbed collar, side panels and diagonal compression folds.
def bodyWeight(i,j,p):
    y=p[1]
    if y<187:return skin('Chest','Neck',smooth(150,110,y)*max(0,1-abs(p[0])/30))
    if y<250:return skin('Chest','Spine',smooth(187,250,y))
    return skin('Spine','Hips',smooth(253,309,y))
def fabric(p,a,i):
    x,y,z=p
    lower=smooth(218,287,y)
    f=lower*(math.sin(y*.35+2.1*math.sin(a))+math.cos(y*.17-4*a)*.62)
    f+=smooth(142,290,y)*math.cos(8*a+y*.028)*1.15
    f+=math.sin(12*a+y*.08)*.65
    return [x+math.sin(a)*f,y+lower*1.6*math.cos(a*3),z+math.cos(a)*f]
shirt=[(119,25,24),(125,33,27),(131,48,31),(137,61,34),(146,67,37),(158,68,40),
       (168,66,42),(180,62,43),(190,60,42),(200,58,40),(213,56,39),(227,54,39),
       (240,53,39),(251,53,40),(262,54,41),(268,55,42),(274,54,41),(278,55,42),
       (282,54,42),(288,56,43),(293,57,43),(298,58,44),(302,58,44),(306,59,44),(309,58,44)]
loft([(y,0,0,w,d) for y,w,d in shirt],32,'shirt',bodyWeight,(6,476,492,460),fabric)
loft([(y,0,0,w,d) for y,w,d in [(116,24,24),(117,25,25),(122,28,27),(124,30,28),(125,30,27)]],
     32,lambda i,j,p:8 if i in (0,4) else 7,bodyWeight,shape=lambda p,a,i:p+[0,11*max(0,math.cos(a))**2,1])
# Soft waistband and shorts yoke merging into tapered legs.
loft([(290,0,0,52,37),(305,0,0,56,40),(317,0,-1,58,37),(331,0,-2,56,33),(340,0,-2,47,25),(344,0,0,30,13)],28,10,'Hips')
for s,side in [(-1,'Right'),(1,'Left')]:
    def joint(part):return side+part
    def sleeves(i,j,p):
        y=p[1];u=abs(p[0])
        if y<167:
            if u<53:return skin('Chest',joint('Shoulder'),smooth(35,53,u))
            return skin(joint('Shoulder'),joint('UpperArm'),smooth(53,75,u))
        if y<250:return skin(joint('UpperArm'),joint('ForeArm'),smooth(197,233,y))
        return skin(joint('ForeArm'),joint('Hand'),smooth(264,289,y))
    arm=[(136,57,0,6,8),(141,60,0,13,15),(149,64,0,18,22),(157,68,0,21,24),
      (166,73,0,21,24),(176,79,1,21,23),(188,87,1,20,22),(197,94,1,20,20),
      (201,97,1,21,21),(206,100,1,20,20),(211,104,2,21,20),(215,106,2,21,19),
      (219,109,2,19,18),(225,112,3,20,19),(232,116,4,21,19),(241,122,6,20,18),
      (252,129,8,19,17),(264,137,10,17,15),(271,141,11,16,14),(274,143,12,16,14)]
    def armShape(p,a,i):
        x,y,z=p
        fold=math.exp(-((y-211)/18)**2)
        return [x+math.sin(a)*fold*math.cos(y*.54+2*a)*1.7,
                y-(abs(x)-arm[i][1])*smooth(226,270,y)*.56+fold*2*math.sin(2*a+i),z]
    loft([(y,s*x,z,w,d) for y,x,z,w,d in arm],20,'arm',sleeves,(510 if s<0 else 768,126,244,314),armShape)
    # Gloves: two-tone wrist straps, padded back, articulated silhouette and thumb.
    hand=joint('Hand')
    for i,(y1,y2,r,c) in enumerate([(270,274,15,11),(274,285,15.4,14),(285,289,16,17),(289,297,15.8,14)]):
        tube([[s*(141+(y-270)*.5),y,12+(y-270)*.25] for y in [y1,y2]],r,c,sleeves,16)
    palm=[(292,152,17,13,13),(297,155,18,15,14),(306,158,19,16,13),(314,161,20,15,11),(321,162,20,13,8)]
    loft([(y,x*s,z,w,d) for y,x,z,w,d in palm],16,14,hand)
    tube([[s*147,302,27],[s*145,310,30],[s*145,319,32],[s*146,325,34],[s*147,328,34]],[5.5,6,6,5,2],14,hand,9)
    for k in range(4):
        x=151.5+k*7.3;length=[33,37,35,29][k]
        knots=[(0,0,0,4.1),(.28,1,0,4.2),(.42,1.7,1,3.9),(.62,2,3,4),(.76,2,5,3.8),(.92,2,8,3.6),(1,1.5,10,2)]
        tube([[(x+dx)*s,317+length*t,19+dz] for t,dx,dz,r in knots],
             [(r,r*1.36) for t,dx,dz,r in knots],lambda i,j,p:15 if i in (2,4) else 14,hand,8)
    tube([[s*144,297,24],[s*154,301,31],[s*166,308,30],[s*173,314,24]],[1,3.3,3,1],17,hand)
    def trouserWeights(i,j,p):
        y=p[1]
        if y<376:return skin('Hips',joint('Thigh'),smooth(302,351,y))
        if y<516:return skin(joint('Thigh'),joint('Calf'),smooth(397,453,y))
        return skin(joint('Calf'),joint('Foot'),smooth(558,582,y))
    leg=[(302,29,0,25,32),(311,30,0,28,36),(324,31,0,30,38),(340,32,0,31,37),
       (358,35,1,30,35),(378,39,3,28,32),(397,41,5,26,29),(407,42,6,25,27),
       (414,43,7,24,26),(421,44,8,24,25),(431,45,8,23,24),(443,46,7,22,23),
       (450,48,5,22,23),(457,49,3,21,24),(465,50,0,23,25),(480,51,-3,23,26),
       (496,53,-4,22,25),(512,55,-3,20,23),(526,57,-2,18,21),(536,58,-1,17,21),
       (542,59,0,18,20),(547,59,0,17,19),(551,60,0,19,21),(557,60,0,16,19),
       (562,60,0,16,18),(568,60,0,15,17),(574,60,0,16,17)]
    def folds(p,a,i):
        x,y,z=p
        k=math.exp(-((y-450)/18)**2)+math.exp(-((y-546)/19)**2)
        f=k*math.cos(y*.41+2.5*math.sin(a)+2*a)*1.8+.83*math.cos(8*a+y*.028)
        return [x+math.sin(a)*f,y+math.cos(a*2+.5)*1.8+k*math.sin(3*a+i)*2.4,z+math.cos(a)*f]
    loft([(y,x*s,z,w,d) for y,x,z,w,d in leg],24,'leg',trouserWeights,(510 if s<0 else 766,452,248,484),folds)
    foot=joint('Foot')
    # Boots run from heel to toe, with a narrow arch and studded sole.
    def boot(sole):
        rows=[]
        for z,w,y in [(-26,4,582),(-22,13,571),(-14,17,566),(0,18,565),(13,17,568),(26,16,577),
                      (39,18,586),(51,20,590),(61,18,592),(67,12,595),(70,4,599)]:
            hi,lo=(598,609) if sole else (y,605)
            row=[]
            for a in angles(16):
                c=math.cos(a)
                row.append(vec([s*(60+z*.089)+w*(1.06 if sole else 1)*math.sin(a),mix(hi,lo,.5+.5*math.copysign(abs(c)**.72,c)),z]))
            rows.append(row)
        grid(rows,19 if sole else 11,foot,flip=True)
    boot(False);boot(True)
    for z in [-14,2,37,57]:
        for x in [-10,10]:
            tube([[s*(60+x+z*.089),607,z],[s*(60+x+z*.089),614.5,z]],[4.1,3.2],19,foot,6)
    for k in range(5):
        z=14+k*5.3;y=568+k*3.55
        tube([[s*(51+z*.089),y+3,z],[s*(60+z*.089),y-.9,z+2],[s*(69+z*.089),y+3,z+3]],1.23,13,foot,5)
    for k in [-1,1]:
        tube([[s*(60+15*k),585,-16],[s*(60+18*k),596,8],[s*(64+15*k),591,31],[s*(64+17*k),595,43]],1.3,13,foot,5)

if __name__=='__main__':
    write(Path('public/models/keeper.glb'),bones,V,UV,W,F,Image.fromarray(atlas),make_clips())
