"""FK torso and analytic two-link IK. Coordinates in the calibrated front-view frame."""
import math
import numpy as np
v=lambda *p: np.array(p,float)
bones={}
def joint(name,parent,*p):
    bones[name]=(parent,v(*p))
joint('Root',None,0,615,0)
joint('Hips','Root',0,318,0)
joint('Spine','Hips',0,259,0)
joint('Chest','Spine',0,205,0)
joint('Neck','Chest',0,127,0)
joint('Head','Neck',0,99,0)
for s,n in [(-1,'Right'),(1,'Left')]:
    joint(n+'Shoulder','Chest',s*24,145,0)
    joint(n+'UpperArm',n+'Shoulder',s*60,157,0)
    joint(n+'ForeArm',n+'UpperArm',s*106,217,2)
    joint(n+'Hand',n+'ForeArm',s*142,274,12)
    joint(n+'Grip',n+'Hand',s*160,314,21)
    joint(n+'Thigh','Hips',s*30,318,0)
    joint(n+'Calf',n+'Thigh',s*44,427,8)
    joint(n+'Foot',n+'Calf',s*60,570,0)
    joint(n+'Toe',n+'Foot',s*65,601,50)

def unit(a):
    return a/np.linalg.norm(a)
def spin(axis,t):
    x,y,z=unit(axis)
    k=np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
    return np.eye(3)+math.sin(t)*k+(1-math.cos(t))*k@k
def rot(z=0,x=0,y=0):
    return spin(v(0,0,1),math.radians(z))@spin(v(1,0,0),math.radians(x))@spin(v(0,1,0),math.radians(y))
def align(a,b):
    a,b=unit(a),unit(b)
    u=np.cross(a,b)
    if np.linalg.norm(u)<1e-7: return np.eye(3)
    return spin(u,math.acos(np.clip(a@b,-1,1)))
def offset(name):
    parent,p=bones[name]
    return p-bones[parent][1]
def pose(x=0,y=344,lean=0,pitch=-11,look=0,feet=None,hands=None,dip=0,shrug=0):
    pos={'Hips':v(x,y,0)}
    orient={'Root':np.eye(3),'Hips':rot(lean*.77,pitch*.28)}
    def fk(n,R):
        parent=bones[n][0]
        pos[n]=pos[parent]+orient[parent]@offset(n)
        orient[n]=R
    fk('Spine',rot(.91*lean,pitch*.7))
    fk('Chest',rot(lean,pitch))
    fk('Neck',rot(.85*lean,pitch*.45,look*.5))
    fk('Head',rot(.65*lean,dip+pitch*.16,look))
    def bend(b1,b2,end,target,pole,base):
        p=pos[b1];d=unit(target-p)
        a=np.linalg.norm(offset(b2));b=np.linalg.norm(offset(end))
        l=np.clip(np.linalg.norm(target-p),abs(a-b)+.5,a+b-.07)
        u=(a*a-b*b+l*l)/(2*l)
        q=p+u*d+unit(pole-(pole@d)*d)*math.sqrt(max(0,a*a-u*u))
        orient[b1]=align(base@offset(b2),q-p)@base
        fk(b2,align(base@offset(end),p+l*d-q)@base)
        fk(end,np.eye(3))
    for s,n in [(-1,'Right'),(1,'Left')]:
        # Left and right here are anatomical. Shot names follow the spectator.
        upper,fore,hand,grip=[n+a for a in ['UpperArm','ForeArm','Hand','Grip']]
        thigh,calf,foot=[n+a for a in ['Thigh','Calf','Foot']]
        chest=orient['Chest']
        fk(n+'Shoulder',chest@rot(-s*shrug))
        fk(upper,chest)
        goal=v(*hands[s]) if hands else v(x*.6+s*175,281+(y-344)*.35,126)
        d=unit(goal-pos[upper])
        palm=unit(d+v(0,.08,.19))
        # Bend mostly behind the reach, with a small lateral bias.
        base=rot(lean+s*max(0,min(125,(pos[upper][1]-goal[1]+38)*.9)))
        bend(upper,fore,hand,goal-palm*np.linalg.norm(offset(grip)),chest@v(s*.57,.38,-1),base)
        orient[hand]=align(base@offset(grip),palm)@base
        fk(thigh,np.eye(3))
        a,b,c,r=feet[s] if feet else (s*91,570,0,0)
        bend(thigh,calf,foot,v(a,b,c),rot(lean)@v(s*.22,0,1),orient['Hips'])
        orient[foot]=rot(r,0,s*10)
    return (pos['Hips']-bones['Hips'][1],
            {n:orient[bones[n][0]].T@R for n,R in orient.items() if n!='Root'})

def make_clips():
    clips={}
    idle=pose()
    def clip(name,frames):
        clips[name]=[(t,*p) for t,p in frames]
    clip('Goalkeeper_Idle',[(i*.15,pose(x=10*math.sin(i*math.pi/8),y=344+3*math.sin(i*math.pi/4),
         lean=1.6*math.sin(i*math.pi/8),pitch=-11+1.4*math.sin(i*math.pi/4),
         look=5*math.sin(i*math.pi/8))) for i in range(17)])
    for s,direction in [(-1,'Left'),(1,'Right')]:
        def pair(lead,trail):
            def mirror(p):
                return (s*p[0],p[1],p[2],*(s*a for a in p[3:]))
            return {s:mirror(lead),-s:mirror(trail)}
        def side(x,y,lean,feet,hands,pitch=-7,dip=0,look=16,shrug=0):
            return pose(x*s,y,lean*s,pitch,look*s,pair(*feet),pair(*hands),dip,shrug)
        load=side(23,375,9,[(104,570,0,0),(-91,565,-2,6)],[(208,290,132),(-130,270,134)])
        land=side(473,559,83,[(237,565,36,75),(281,522,-61,51)],
                  [(785,576,115),(697,466,170)],-10,-8,3)
        fall=side(471,556,74,[(251,570,16,74),(304,476,-90,67)],
                  [(732,577,103),(650,517,162)],-9,-19,0)
        recover=[(0,land),(.08,fall),
            (.20,side(388,488,48,[(201,561,61,31),(244,550,-68,28)],[(618,545,106),(433,464,182)],-22,-20,-5)),
            (.34,side(281,399,12,[(205,569,81,4),(156,563,-39,16)],[(467,428,142),(246,376,194)],-25,-15,-10)),
            (.48,side(149,344,-7,[(263,564,20,5),(-5,542,-56,0)],[(313,297,129),(-41,279,114)],-10,0,-8)),
            (.6,side(40,353,-5,[(170,560,-20,10),(-91,570,0,0)],[(236,270,132),(-147,272,126)])),
            (.72,idle)]
        clip('Recovery' if s==1 else 'Recovery_Left',recover)
        for name,y,tilt,handY in [('Save',304,58,125),('Save_High',218,51,-39),
                                  ('Save_Low',469,78,471),('Failed_Save',372,67,282)]:
            high=name=='Save_High';low=name=='Save_Low';miss=name=='Failed_Save'
            push=side(104,377 if low else 317 if high else 339,30,
                [(143,568 if low else 534,41,8),(-75,554,-3,33)],
                [(358,375 if low else 142,108),(132,253,185)],-10,-2,24,8)
            leap=side(256,(355+y)*.5,tilt*.8,[(98,524 if low else y*.4+319,65,42),(42,452 if low else y*.55+232,-53,60)],
                [(556,handY+27,67),(460,handY+12,137)],-7,0,20,13)
            contact=side(411,y,tilt,[(211,y+105,33,59),(202,y+1,-70,58)],
                [(743,handY+10,75),(742,handY-37,92)],-5,0,15,18)
            drop=side(467,y+(538-y)*.39,tilt+10,[(235,y+(543-y)*.42+55,40,66),(307,y+(526-y)*.36-67,-79,48)],
                [(797,handY+(575-handY)*.39,104),(747,handY+(474-handY)*.44,146)],-9,-10 if miss else 0,8)
            clip(('Failed_Save' if s==1 else 'Failed_Save_Left') if miss else name+'_'+direction,
                 [(0,idle),(.105,load),(.207,push),(.336,leap),(.46,contact),(.585,drop),(.77,land)])
    def middle(y,h,w,z,pitch=-5,dip=0):
        return pose(y=y,pitch=pitch,dip=dip,feet={s:(s*77,min(570,y+246),0,0) for s in [-1,1]},
                    hands={s:(s*w,h,z) for s in [-1,1]},shrug=12 if h<135 else 0)
    high=middle(218,-119,35,90,-2,15)
    hold=middle(344,195,37,115,-12,-11)
    clip('Save_Center',[(0,idle),(.11,middle(381,285,141,142,-15)),(.21,middle(321,130,130,136)),
                        (.32,middle(249,-36,83,116,-2,9)),(.46,high)])
    clip('Catch_Ball',[(0,high),(.07,middle(235,-78,34,113,-1,12)),(.17,middle(306,84,34,138)),
                       (.26,middle(369,216,34,142,-16,-12)),(.38,hold)])
    clip('Recovery_Center',[(0,hold),(.105,middle(351,255,70,162,-13,-6)),(.28,idle)])
    return clips
