"""Bodies, clothes, heads and hands for the figures, from joints given in
metres. Everything is a type: ages, hair and clothes of a Dhaka street, no
likeness of anybody."""
from clay import *

class Person:
    """joints: NK neck base, SR SL shoulders, ER EL elbows, WR WL wrists, PV
    middle between the hip joints, KR KL knees, AR AL ankles. facing:
    directions in the plan for hips, chest and face (degrees, 0 = +z, 90 = +x)."""
    def __init__(s,H,h,joints,hips=0,chest=None,seed=1,room=.42):
        s.H=H;s.h=h;s.j={k:V(*v) for k,v in joints.items()};J=s.j
        P=np.array(list(J.values()));s.lo=P.min(0)-room;s.hi=P.max(0)+room;s.lo[1]=min(s.lo[1],-.1);s.hi[1]=J['NK'][1]+.27*H
        s.c=s.clay();s.seed=seed
        d=lambda a:V(np.sin(np.radians(a)),0,np.cos(np.radians(a)))
        s.hip_front=d(hips);s.chest_front=d(hips if chest is None else chest)
        # the right hand of somebody who faces f
        s.hip_right=np.cross(s.hip_front,UP);s.chest_right=unit(J['SR']-J['SL'])
        s.spine=unit(J['NK']-J['PV'])
        s.g=np.random.default_rng(seed)
        s.soft=0.  # how much lower and rounder than the joint the point of the shoulder is
    def clay(s,lo=None,hi=None):return Clay(s.lo if lo is None else lo,s.hi if hi is None else hi,s.h)
    def hipjoint(s,side):return s.j['PV']+s.hip_right*(.05 if side=='R' else -.05)*s.H
    # a place on the trunk: v 0 hips .. 1 neck, a degrees from the front to the left hand, out metres
    def on(s,v,a,r=.1):
        J=s.j;c=mix(J['PV'],J['NK'],v);R=unit(mix(s.hip_right,s.chest_right,v));R=across(R,s.spine);f=np.cross(UP if abs(s.spine[1])>.3 else s.spine,R);f=across(np.cross(s.spine,R),s.spine)
        t=np.radians(a);return c+(f*np.cos(t)-R*np.sin(t))*r*s.H

    # ---- trunk ----
    def trunk(s,rows,k=0.,fold=None,caps=(False,False),power=2.3,bend=(0,0,0),c=None):
        H=s.H;J=s.j;(c or s.c).add(loft(J['PV'],J['NK'],[(v,a*H,b*H,d*H,e*H) for v,a,b,d,e in rows],s.hip_right,s.chest_right,bend=bend,fold=fold,caps=caps,power=power,pad=.05),k)
    def shoulders(s,r=.036,k=.05,up=.012,c=None):
        H=s.H;J=s.j
        for q in('SR','SL'):
            n=J['NK']+s.spine*-.008*H
            (c or s.c).add(tube([mix(n,J[q],.12)+UP*(up-.35*s.soft)*H,J[q]-UP*(.006+s.soft)*H],[r*.92*H,(r-.3*s.soft)*H]),k*H)
    # ---- legs ----
    def trouser(s,side,R=(.062,.055,.0445,.043,.042,.045),hem=.02,folds=1.,k=.03,c=None,seed=0):
        """A trouser leg with the folds of thick cotton: pulled at the crotch,
        broken behind the knee, sitting on the shoe."""
        H=s.H;J=s.j;a=s.hipjoint(side);kn=J['K'+side];an=J['A'+side];g=np.random.default_rng(s.seed*7+(side=='R')+seed)
        end=an+unit(an-kn)*hem*H;bend=unit(mix(unit(a-kn),unit(an-kn),.5));back=np.linalg.norm(mix(unit(a-kn),unit(an-kn),.5))
        P=[a,mix(a,kn,.45),kn,mix(kn,end,.38),mix(kn,end,.78),end]
        ph=g.uniform(0,6.28,8);am=folds*H
        def fold(q,t):
            # q runs 0 hip, 2 knee, 5 hem
            f=.0032*am*np.cos(3*t+ph[0]+q*1.3)*smooth(.3,1.2,q)
            f=f+.0042*am*np.cos(q*7.5+1.1*np.cos(t-ph[1])*2)*np.exp(-((q-2.3)/.55)**2)*(.35+.65*(1-np.cos(t))/2)
            f=f+.0052*am*np.sin(q*9+1.6*np.cos(t+ph[2])+ph[3])*smooth(3.6,4.7,q)
            f=f+.0028*am*np.cos(q*4.2+2.2*t+ph[4])*np.exp(-((q-.7)/.6)**2)
            return f
        (c or s.c).add(tube(P,[r*H for r in R],front=s.hip_front,fold=fold,open_end=True,pad=.03),k*H)
    def crotch(s,n=5,a=.005,c=None):
        "Folds that run from the crotch to the hips."
        H=s.H;J=s.j;c=c or s.c;p=J['PV']-UP*.045*H+s.hip_front*.055*H
        for side,sg in(('R',1),('L',-1)):
            for i in range(n):
                t=i/(n-1);e=p+s.hip_right*sg*(.03+.05*t)*H+UP*(.055-.10*t)*H+s.hip_front*.01*H
                q=c.settle([p+s.hip_right*sg*.012*H,mix(p,e,.55)+UP*.004*H,e]);c.push(stroke(q,.0085*H,(a if i%2==0 else -a)*H,ends=.4))
    def belt(s,v=.27,w=.0085,buckle=True,c=None):
        H=s.H;c=c or s.c;L=np.linalg.norm(s.j['NK']-s.j['PV']);P=c.settle(np.array([s.on(v,a,.085) for a in np.linspace(-180,180,33)]),10)
        c.push(stroke(P,w*.8*H,.0045*H,ends=0))
        for d in(-1,1):c.push(stroke(P+s.spine*d*w*1.5*H,.005*H,-.004*H,ends=0))
        if buckle:
            q=c.settle([s.on(v,0,.09)])[0];f=s.on(v,0,1)-s.on(v,0,0);c.add(slab(q,(.011*H,.0085*H,.004*H),(np.cross(s.spine,unit(f)),s.spine,unit(f)),.002*H))
    # ---- feet ----
    def foot_frame(s,side,turn=0,pitch=0):
        a=s.j['A'+side];t=s.j.get('T'+side)
        f=unit(across(s.hip_front if t is None else t-a,UP))
        if turn:r=np.radians(turn);f=V(f[0]*np.cos(r)+f[2]*np.sin(r),0,f[2]*np.cos(r)-f[0]*np.sin(r))
        return a,f
    def shoe(s,side,turn=0,ground=None,c=None,length=1.):
        H=s.H;c=c or s.c;a,f=s.foot_frame(side,turn);r=np.cross(f,UP);y=(a[1]-.042*H) if ground is None else ground;b=V(a[0],y,a[2]);at=lambda z,u=0,h=0:b+f*z*length*H+r*u*H+UP*h*H
        c.add(tube([at(-.038,0,.026),at(.02,0,.03),at(.072,0,.022),at(.1,0,.017)],[.0265*H,.028*H,.0265*H,.019*H],wide=r,flat=1.16),.012*H)
        c.add(tube([at(-.012,0,.035),at(.0,0,.07)],[.027*H,.03*H]),.02*H)
        S=[slab(at(.03,0,.006),(.074*length*H,.007*H,.0275*H),(f,UP,r),.0055*H)]
        c.add(egg(at(-.036,0,.006),(.031*H,.0075*H,.031*H),(f,UP,r)));c.add(egg(at(.076,0,.006),(.04*H,.0075*H,.0315*H),(f,UP,r)));c.add(S[0])
    def bare(s,side,turn=0,ground=None,c=None,sandal=True,length=1.):
        "A foot with toes, in sandals when asked."
        H=s.H;c=c or s.c;a,f=s.foot_frame(side,turn);r=np.cross(f,UP);y=(a[1]-.04*H) if ground is None else ground;b=V(a[0],y,a[2]);at=lambda z,u=0,h=0:b+f*z*length*H+r*u*H+UP*h*H
        sg=1 if side=='R' else -1;up=.011 if sandal else 0
        c.add(tube([at(-.036,0,.02+up),at(.0,0,.038+up),at(.045,.002*sg,.022+up),at(.07,.003*sg,.013+up)],[.02*H,.024*H,.0205*H,.0145*H],wide=r,flat=1.2),.012*H)
        c.add(tube([at(-.008,0,.035+up),at(.0,0,.085+up)],[.02*H,.0205*H]),.02*H)
        for i in range(5):
            u=(-.0205+.0103*i)*sg;z=.09-.0042*i*(1 if i<5 else 1)-(0 if i else 0);q=.0072 if i else .0098
            c.add(tube([at(.066,u*.85,.012+up),at(z*1.02+.004,u,.007+up)],[q*H,q*.86*H]),.004*H)
        if sandal:
            c.add(slab(at(.028,0,.0055),(.071*length*H,.0055*H,.027*H),(f,UP,r),.0045*H));c.add(egg(at(-.034,0,.0055),(.03*H,.0055*H,.029*H),(f,UP,r)));c.add(egg(at(.075,0,.0055),(.035*H,.0055*H,.031*H),(f,UP,r)))
            for z,w in((.05,.0065),(.022,.0055)):
                P=[at(z,u,.02+up+.022*np.sqrt(max(0,1-(u/.032)**2))) for u in np.linspace(-.031,.031,7)];c.push(stroke(c.settle(P),w*H,.0045*H,ends=0))
    # ---- arms ----
    def arm(s,side,sleeve='short',c=None,skin_r=(.0265,.0285,.0225,.0245,.0205,.0165),cuff=.62,wide=.0375,folds=1.,roll=False,hand=True,room=.22):
        """The arm on a block of its own, so that it never melts into the chest."""
        H=s.H;J=s.j;a,e,w=J['S'+side],J['E'+side],J['W'+side];c=c or s.clay(np.minimum(np.minimum(a,e),w)-room,np.maximum(np.maximum(a,e),w)+room)
        g=np.random.default_rng(s.seed*13+(side=='R'));ph=g.uniform(0,6.28,6)
        a=a-UP*s.soft*H;P=[a,mix(a,e,.5),e,mix(e,w,.3),mix(e,w,.7),w];c.add(tube(P,[r*H for r in skin_r],k=.3))
        # the point of the elbow
        out=unit(e-mix(a,w,.5));c.add(ball(e+out*.006*H,.0195*H),.018*H)
        if sleeve in('short','rolled'):
            q=[mix(a,e,-.05),mix(a,e,.35),mix(a,e,cuff)];am=folds*H
            fold=lambda q_,t:am*(.0035*np.cos(q_*5.5+1.4*np.cos(t+ph[0]))+.0028*np.cos(3*t+ph[1]+q_*2)*smooth(.2,1.6,q_))
            c.add(tube(q,[(min(wide,.0355)-.3*s.soft)*H,(wide*.62+.0142)*H,(wide+.0026)*H],front=s.chest_front,fold=fold,open_end=True,pad=.02))
            if sleeve=='rolled':
                d=unit(e-a);u=mix(a,e,cuff);c.add(tube([u-d*.013*H,u+d*.006*H],[(wide+.0058)*H,(wide+.0052)*H],open_end=True),.0)
                c.push(stroke(c.settle([u-d*.017*H+across(V(*x),d)*wide*H for x in((0,0,1),(1,0,0),(0,0,-1),(-1,0,0),(0,0,1))]),.004*H,-.003*H,ends=0))
        elif sleeve=='long':
            am=folds*H;fold=lambda q_,t:am*(.0042*np.cos(q_*6.5+1.5*np.cos(t+ph[0])+ph[2])*(.4+.6*np.exp(-((q_-2)/.9)**2))+.0024*np.cos(3*t+ph[1]+q_))
            c.add(tube([mix(a,e,-.05),mix(a,e,.5),e,mix(e,w,.45),mix(e,w,.9)],[wide*H,wide*H,.0335*H,.0315*H,.0265*H],front=s.chest_front,fold=fold,open_end=True,pad=.02))
        return c
    def fist(s,side,c,palm=None,thumb=None,size=1.12,axis=None):
        """A closed hand at the wrist. palm: where the palm looks, thumb: where
        the thumb side points."""
        H=s.H*size;J=s.j;e,w=J['E'+side],J['W'+side];y=unit(w-e) if axis is None else unit(axis);z=-across(s.chest_front*-1 if palm is None else palm,y)
        x=np.cross(y,z);x=x if thumb is None or x@np.asarray(thumb,float)>0 else -x
        at=lambda a,b,d:w+(x*a+y*b+z*d)*H
        c.add(tube([w-y*.012*H,at(0,.012,0)],[.0165*H,.0185*H],wide=x,flat=1.25),.01*H)
        c.add(slab(at(-.001,.026,-.002),(.0205*H,.0165*H,.0145*H),(x,y,z),.0095*H),.012*H)
        for i in range(4):
            u=.0165-.0108*i;q=.0063-.0004*abs(i-1.2)
            c.add(tube([at(u,.034-.0012*i,.0095),at(u*.98,.0425-.0014*i,-.002),at(u*.95,.036-.001*i,-.0135),at(u*.9,.022,-.0148)],[q*H,q*1.04*H,q*H,q*.9*H]),.0022*H)
        c.add(tube([at(.0205,.006,-.004),at(.0235,.022,-.0125),at(.013,.0335,-.0195),at(.001,.0355,-.0205)],[.0088*H,.0082*H,.0072*H,.0062*H]),.004*H)
        return c
    def put(s,arm,side,k=.05,r=.075):
        s.c.join(arm,k*s.H,near=s.j['S'+side],r=r*s.H)
        return s
    # ---- shirts and long shirts ----
    def frame(s,v,a=0.,r=.1):
        "Right, up and a point in front of the trunk at height v, turned by a degrees."
        o=s.on(v,a,r);f=unit(o-s.on(v,a,0));u=s.spine;return o,unit(np.cross(f,u)),u
    def torso(s,rows=None,fold=1.,seed=0,c=None,low=.18):
        "The shirt over chest and belly, with the pull of the arms in it."
        g=np.random.default_rng(s.seed*5+seed);ph=g.uniform(0,6.28,8);am=s.H*fold*1.45
        rows=rows or [(low,.081,.062,.060,.0),(.34,.0865,.069,.062,.001),(.55,.0955,.071,.064,.0),(.74,.1005,.070,.066,-.002),(.88,.094,.058,.062,-.003),(.97,.066,.043,.05,-.004),(1.03,.043,.034,.04,-.004)]
        def f(v,a):
            q=.0034*np.cos(6*a+ph[0]+1.2*np.sin(v*7+ph[1]))*smooth(.62,.2,v)
            q=q+.0030*np.cos(v*26+1.7*np.cos(a-ph[2])+ph[3])*np.exp(-((np.abs(a)-1.45)/.55)**2)*smooth(.95,.6,v)
            q=q+.0022*np.cos(v*17+2.3*np.sin(a+ph[4])+ph[5])
            return am*q
        s.trunk(rows,0,fold=f,c=c);s.shoulders(c=c)
    def hips(s,rows=None,c=None,k=.03):
        "Seat and front of the trousers, up to the belt."
        s.trunk(rows or [(-.16,.066,.05,.058,.0),(-.04,.086,.058,.070,-.002),(.1,.0855,.060,.066,-.001),(.24,.080,.0605,.060,.0)],k*s.H,c=c)
    def collar(s,open_=1.,band=.0125,c=None,spread=1.):
        """Lies round the neck and falls open in front in two broad points."""
        H=s.H;c=c or s.c;n=s.j['NK'];r=s.chest_right;u=s.spine;f=np.cross(u,r);f=f if f@s.chest_front>0 else -f
        ring=[n+r*np.sin(t)*.0515*H-f*np.cos(t)*.046*H+u*(.020-.024*max(0,-np.cos(t)))*H for t in np.radians(np.linspace(-142,142,17))]
        c.add(tube(ring,[band*.62*H]*17,wide=u,flat=1.7,k=.4),.010*H)
        o=n+f*.05*H-u*.012*H
        # the throat stays open between the points
        T=[(-.021*open_,.030),(.021*open_,.030),(.003,-.058*open_),(-.003,-.058*open_)];c.push(patch(o,r,u,[(x*H,y*H) for x,y in T],-.0065*H,.007*H,.07*H))
        for q in(-1,1):
            w=spread;P=[(q*.026*w,.030),(q*.056*w,.026),(q*.074*w,-.004),(q*.058*w,-.043*open_),(q*.019*w,-.012*open_)]
            c.push(patch(o,r,u,[(x*H,y*H) for x,y in P],.0062*H,.0026*H,.085*H))
    def placket(s,v0=.2,v1=.86,buttons=4,w=.0085,c=None,x=0.):
        H=s.H;c=c or s.c
        P=c.settle(np.array([s.on(v,x,.085) for v in np.linspace(v0,v1,9)]),10);n=[s.on(v,x,1)-s.on(v,x,0) for v in np.linspace(v0,v1,9)]
        r=s.chest_right
        for q,h in((-1,1),(1,1)):c.push(stroke(P+r*q*w*H,.0032*H,-.0032*H*h,ends=.12))
        c.push(stroke(P,w*.9*H,.0026*H,ends=.1))
        for t in np.linspace(.08,.92,buttons):
            i=t*8;j=min(int(i),7);p=mix(P[j],P[j+1],i-j);c.add(ball(p+unit(n[j])*.0012*H,.0036*H),.0015*H)
    def pocket(s,v=.66,a=26,w=.024,h=.029,c=None,flap=False):
        H=s.H;c=c or s.c;o,r,u=s.frame(v,a,.085);o=c.settle([o])[0]
        P=[(-w,h),(w,h),(w,-h*.7),(0,-h),(-w,-h*.7)];c.push(patch(o,r,u,[(x*H,y*H) for x,y in P],.0042*H,.0022*H,.05*H))
        c.push(patch(o,r,u,[(x*H,y*H) for x,y in((-w,h),(w,h),(w,h*.72),(-w,h*.72))],.0026*H,.002*H,.05*H))
    def creases(s,lines,r=.0065,a=.0066,c=None,ends=.4):
        """Single folds by hand: each line is a list of (v, degrees) on the trunk,
        optionally followed by its own height."""
        H=s.H;c=c or s.c
        for l in lines:
            k=a
            if np.isscalar(l[-1]):k=l[-1];l=l[:-1]
            P=c.settle(np.array([s.on(v,q,.09) for v,q in l]),10);c.push(stroke(P,r*H,k*H,ends=ends))
    def skirt(s,low,rows,folds,c=None,k=.02,top=None,front=None,pad=.05,thick=None,right=None,right1=None,caps=(True,False),power=2.2):
        """Cloth that hangs from the hips to `low` (a point): long shirts, the
        saree, a lungi. rows as in loft, from the hem (0) to the waist (1);
        folds(v,a) in parts of the height."""
        H=s.H;top=s.on(.2,0,0) if top is None else np.asarray(top,float);c=c or s.c
        sh=loft(low,top,[(v,a*H,b*H,d*H,e*H) for v,a,b,d,e in rows],s.hip_right if right is None else right,right1,fold=(lambda v,a:H*folds(v,a)) if folds else None,caps=caps,pad=pad,power=power)
        if thick:
            inner=loft(np.asarray(low,float)-UP*.2,top,[(v,(a-thick)*H,(b-thick)*H,(d-thick)*H,e*H) for v,a,b,d,e in rows],s.hip_right if right is None else right,power=power);cut=Shape(sh.lo,sh.hi,lambda X,Y,Z:np.maximum(inner.f(X,Y,Z),(Y-F(low[1]+.05*H))));sh=without(sh,cut)
        c.add(sh,k*H)
    def head(s,HT,CH,az,pitch=None,roll=0.,u=.134,**face):
        """Head between its crown HT and chin CH."""
        from heads import Head
        HT,CH=V(*HT),V(*CH);H=s.H;pitch=0 if pitch is None else pitch
        o=mix(CH,HT,.49)-V(np.sin(np.radians(az)),0,np.cos(np.radians(az)))*.03*H*np.cos(np.radians(pitch))
        return Head(o,u*H,az,pitch,roll,h=s.h,neck=s.j['NK']-s.spine*.012*H)
