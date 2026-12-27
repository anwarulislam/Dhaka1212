"""The eight of the Anti-Terrorism Raju Memorial (Shyamal Chowdhury with Gopal
Pal, 1997): young people of the nineties in a ring, arm in arm, looking out.

Where everybody stands, and which arm goes through which, was read off eight
published photographs and fitted together with their cameras (median error 6.6
pixels of 1250). The height, 3.05 m, is an estimate from people in a picture of
2010. Heads and faces are types and nobody's portrait, folds are made up.
Notes with sources: tmp/living-dhaka/notes/sculptures.md

A looks to -x, then on past the front: B C D, E to +x, F G H at the back.
"""
from people import *
NAME='raju';TRIS=45000;FAR=1800;FARH=.024;GROUND=.17;H=3.05
J={
'A':dict(NK=(-1.42,2.33,-.05),PV=(-1.28,1.46,0),SR=(-1.36,2.21,-.385),SL=(-1.36,2.21,.285),ER=(-1.15,1.79,-.53),EL=(-1.12,1.76,.47),WR=(-1.50,1.50,-.66),WL=(-1.14,1.27,.42),KR=(-1.60,.84,-.25),KL=(-1.02,.80,.25),AR=(-1.46,.17,-.20),AL=(-.87,.17,.37),TR=(-1.76,.03,-.28),TL=(-1.16,.03,.40)),
'B':dict(NK=(-.56,2.33,.95),PV=(-.53,1.47,.72),SR=(-.875,2.20,.76),SL=(-.215,2.21,.90),ER=(-1.06,1.79,.62),EL=(-.03,1.75,.86),WR=(-.78,1.80,1.06),WL=(-.46,1.70,1.12),KR=(-.67,.78,.52),KL=(-.46,.82,1.07),AR=(-.60,.17,.22),AL=(-.43,.15,.93),TR=(-.60,.03,.49),TL=(-.45,.03,1.22)),
'C':dict(NK=(.08,2.39,.53),PV=(.03,1.48,.48),SR=(-.25,2.28,.42),SL=(.40,2.27,.56),ER=(-.22,1.78,.50),EL=(.42,1.75,.70),WR=(-.01,1.88,.97),WL=(.41,1.23,.84),KR=(-.10,.81,.74),KL=(.23,.78,.66),AR=(-.11,.16,.79),AL=(.24,.16,.50),TR=(-.19,.03,1.06),TL=(.18,.03,.79)),
'D':dict(NK=(1.0,2.24,.80),PV=(1.03,1.42,.66),SR=(.68,2.12,.66),SL=(1.32,2.12,.76),ER=(.50,1.65,.63),EL=(1.42,1.67,.59),WR=(.42,1.17,.84),WL=(1.49,1.24,.37),KR=(.86,.76,.84),KL=(1.22,.76,.80),AR=(.66,.15,1.0),AL=(1.26,.15,.92),TR=(.56,.03,1.26),TL=(1.36,.03,1.17)),
'E':dict(NK=(1.85,2.34,-.04),PV=(1.71,1.46,-.05),SR=(1.77,2.21,.295),SL=(1.77,2.21,-.375),ER=(1.59,1.71,.44),EL=(1.74,1.74,-.63),WR=(1.55,1.24,.41),WL=(2.0,1.88,-.22),KR=(1.57,.74,.08),KL=(2.10,.85,-.22),AR=(1.26,.17,.03),AL=(1.96,.17,-.16),TR=(1.55,.03,.02),TL=(2.26,.03,-.20)),
'F':dict(NK=(.95,2.40,-.70),PV=(.90,1.48,-.58),SR=(1.25,2.29,-.55),SL=(.62,2.28,-.75),ER=(1.44,1.81,-.39),EL=(.47,1.80,-.90),WR=(1.91,1.93,-.56),WL=(.36,1.33,-1.07),KR=(1.20,.80,-.66),KL=(.65,.82,-.66),AR=(1.13,.16,-.67),AL=(.52,.17,-.45),TR=(1.38,.03,-.83),TL=(.47,.03,-.73)),
'G':dict(NK=(0,2.28,-.98),PV=(-.06,1.45,-.80),SR=(.32,2.15,-.86),SL=(-.34,2.15,-.94),ER=(.49,1.69,-.68),EL=(-.54,1.69,-.85),WR=(.41,1.27,-.95),WL=(-.15,1.57,-1.17),KR=(.30,.77,-.72),KL=(-.14,.82,-1.20),AR=(.25,.16,-.42),AL=(-.11,.15,-1.16),TR=(.45,.03,-.60),TL=(-.11,.03,-1.45)),
'H':dict(NK=(-.74,2.34,-.93),PV=(-.64,1.48,-.50),SR=(-.46,2.21,-1.09),SL=(-1.02,2.21,-.75),ER=(-.28,1.76,-.76),EL=(-1.16,1.74,-.68),WR=(-.38,1.88,-1.22),WL=(-1.53,1.45,-.43),KR=(-.46,.84,-.88),KL=(-.75,.82,-.24),AR=(-.48,.16,-.80),AL=(-.76,.17,-.10),TR=(-.47,.03,-1.10),TL=(-.76,.03,-.40)),
}
FACE=dict(A=(-90,-96),B=(-12,-12),C=(-10,-14),D=(-10,-10),E=(90,90),F=(158,162),G=(174,172),H=(211,211))
HEAD=dict(A=((-1.36,2.86,-.02),(-1.55,2.49,-.05),-92,23,0),B=((-.58,2.84,1.02),(-.57,2.44,1.16),-4,18,0),C=((.08,2.92,.55),(.07,2.52,.66),-4,2,0),D=((1.0,2.73,.85),(.95,2.35,1.0),-14,11,0),
    E=((1.85,2.88,-.02),(1.99,2.49,-.03),90,8,0),F=((1.0,2.93,-.80),(.98,2.53,-.92),168,3,0),G=((.15,2.79,-1.09),(.07,2.40,-1.14),176,4,-9),H=((-.71,2.82,-1.06),(-.72,2.43,-1.19),205,6,0))
LEG=(.064,.059,.0505,.0490,.0490,.0515)   # heavier than life, like the cement ones
def person(n,h):
    p=Person(H,h,{k:V(*v)+UP*LIFT for k,v in J[n].items()},FACE[n][0],FACE[n][1],seed=ord(n));p.soft=.013;return p
def crown(p,n,face,hair,**k):
    a,b,*q=HEAD[n];hd=p.head(V(*a)+UP*LIFT,V(*b)+UP*LIFT,*q,u=.129 if n=='D' else .134);hd.flat=1.;hd.face(**face);hd.hair(**hair);p.c.join(hd.c,.02);return p
def hands(p,palmR,palmL,thumbR=None,thumbL=None,sleeve='short',**k):
    for s,q,t in(('R',palmR,thumbR),('L',palmL,thumbL)):p.put(p.fist(s,p.arm(s,sleeve=sleeve,**k),palm=V(*q),thumb=t),s)
def long_shirt(p,hem,rows,folds,slit=.34,seam=None,back=0.):
    """Panjabi or kurta: hangs from the waist to just above the knee."""
    H=p.H;low=V(*hem)+UP*LIFT;g=np.random.default_rng(p.seed+40);ph=g.uniform(0,6.28,6)
    f=lambda v,a:folds*((.0052*np.cos(5*a+ph[0]+.8*np.sin(3*v+ph[1]))+.0034*np.cos(9*a+ph[2]+v*2))*smooth(1.05,.1,v)+.0018*np.cos(v*13+2*np.cos(a+ph[3])))
    p.skirt(low,rows,f,k=.03,top=p.on(.30,0,0));top=p.on(.30,0,0)
    for q in(-88,88):
        P=[mix(low,top,t)+across(p.on(0,q,1)-p.on(0,0,0),UP)*.115*H for t in np.linspace(-.02,slit,6)];p.c.push(stroke(p.c.settle(P,12),.0062*H,-.011*H,ends=.12))
        for d in(-1,1):p.c.push(stroke(p.c.settle([x+unit(np.cross(UP,p.on(0,q,1)-p.on(0,0,0)))*d*.011*H for x in P],12),.006*H,.0038*H,ends=.12))
    if seam:p.creases([[(seam,a) for a in np.linspace(-180,180,25)]+[-.0045]],r=.005,ends=0)
def A(h):
    p=person('A',h);c=p.c;p.hips();p.trouser('R',R=LEG,folds=1.3);p.trouser('L',R=LEG,folds=1.3);p.crotch();p.torso();p.belt()
    p.creases([[(.3,-60),(.42,-35),(.6,-48)],[(.28,-20),(.5,-15)],[(.3,45),(.45,30),(.62,42)],[(.27,150),(.5,140)],[(.27,-150),(.55,-140)],[(.75,75),(.62,30)],[(.78,-75),(.6,-32)]])
    p.collar();p.placket(.3,.84);p.pocket(.67,27);p.shoe('R');p.shoe('L');hands(p,(0,.2,1),(1,0,-.3))
    return crown(p,'A',dict(jaw=1.02,cheek=.9,mouth=.35),dict(kind='side',part=1,seed=1,volume=.72))
def B(h):
    p=person('B',h);p.hips();p.trouser('R',R=LEG,folds=1.2);p.trouser('L',R=LEG,folds=1.3);p.crotch();p.torso(fold=1.1);p.belt()
    p.creases([[(.28,-70),(.45,-60),(.62,-75)],[(.28,-28),(.46,-20)],[(.28,30),(.43,22)],[(.28,72),(.5,60)],[(.28,160),(.55,150)],[(.28,-155),(.6,-150)],[(.82,-70),(.68,-25)],[(.80,72),(.66,28)]])
    p.collar(open_=1.15,spread=1.08);p.placket(.28,.83);p.pocket(.69,28,flap=True);p.shoe('R');p.shoe('L');hands(p,(.55,0,-.8),(-.4,0,-.9),UP,UP,sleeve='rolled',wide=.0395)
    return crown(p,'B',dict(jaw=1.05,brow=1.1),dict(kind='side',part=-1,seed=2,volume=1.35))
def C(h):
    p=person('C',h);p.trouser('R',R=(.062,.058,.051,.050,.049,.051));p.trouser('L',R=(.062,.058,.051,.050,.049,.051));p.torso(fold=.8)
    long_shirt(p,(.03,.80,.57),[(-.02,.106,.082,.080,0),(.3,.100,.077,.075,0),(.7,.089,.070,.066,0),(1.05,.083,.066,.060,0)],1.)
    p.creases([[(.78,-72),(.6,-30),(.4,-22)],[(.76,72),(.58,34)],[(.3,20),(.62,12)],[(.72,150),(.4,160)]]);p.collar(open_=.62,spread=.86);p.placket(.60,.88,buttons=3,w=.0075);p.bare('R');p.bare('L');hands(p,(.3,-.2,-.9),(-1,0,0),cuff=.93,wide=.041)
    return crown(p,'C',dict(jaw=.97,nose=1.02),dict(kind='side',part=1,seed=3))
def D(h):
    p=person('D',h);c=p.c;H_=p.H;p.bare('R');p.bare('L')
    p.trunk([(.2,.074,.056,.056,0),(.36,.0725,.056,.054,0),(.56,.082,.063,.056,.002),(.74,.0875,.066,.057,.002),(.88,.082,.051,.055,-.002),(.98,.052,.036,.045,-.004),(1.05,.036,.03,.035,-.004)]);p.shoulders(r=.031)
    for q in(-1,1):c.add(egg(p.on(.66,q*31,.050),(.029*H_,.031*H_,.026*H_)),.035*H_)
    # the skirt of the saree: tight over the hips, then a fan of folds to the ground, wider towards her left
    g=np.random.default_rng(4);ph=g.uniform(0,6.28,6)
    def pleat(v,a):
        w=smooth(.86,.0,v);t=a*13+ph[0]+1.1*np.sin(a*2+ph[1]);fan=.45+.55*np.exp(-((a-.35)/1.05)**2)
        return (.0115*w*fan*(np.abs(np.sin(t/2))**.7*2-1)+.0042*w*np.cos(a*7+ph[2])+.0030*np.sin(44*(v+a/5.1)+ph[4])*np.exp(-((v-.68)/.17)**2)*np.exp(-((a-.05)/1.15)**2)*smooth(.98,.86,v))
    p.skirt((1.05,LIFT,.84),[(0,.196,.104,.110,0),(.12,.172,.096,.100,.002),(.35,.133,.080,.084,.004),(.62,.104,.067,.070,.004),(.82,.0925,.062,.066,.001),(1.02,.070,.052,.051,0)],pleat,top=p.on(.26,0,0),k=.055,power=2.05,pad=.08,right=(-.5,0,.87),right1=p.hip_right)
    # the end of the saree crosses the chest to the left shoulder
    for i in range(7):
        t=i/6;a0=-62+40*t;v0=.20+.02*t;P=p.c.settle(np.array([p.on(mix([v0],[.99],q)[0],a0+(48-10*t-a0)*q**.9,.09) for q in np.linspace(0,1,8)]),10);c.push(stroke(P,.0095*H_,(.0100 if i%2==0 else -.0075)*H_,ends=.1))
    c.push(stroke(c.settle(np.array([p.on(.22+.73*q,-74+112*q**.9,.09) for q in np.linspace(0,1,9)]),10),.007*H_,.0085*H_,ends=.05))
    # and falls down behind it, blown towards her left hand
    top=p.j['SL']+V(-.09,.10,-.02);D_=unit(V(.42,-1.,-.42));W_=V(.62,0,.55);pl=Plate(top,D_,W_,[0,.3,.7,1.15],[.0,.05,.03,-.02],[-.06,-.12,-.17,-.20],[.07,.15,.21,.25],[.03,.026,.022,.02],edge=.018,ramp=.05)
    n0=pl.f
    def web(X,Y,Z):
        q,u,_,_,_=pl.frame(X,Y,Z);return n0(X,Y,Z)-(.014*np.cos(u*34+q*3))*smooth(.05,.4,q)
    c.add(Shape(pl.lo,pl.hi,web),.05)
    hands(p,(-.5,0,-.8),(1,0,0),cuff=.56,wide=.0315,skin_r=(.0225,.0235,.0185,.0195,.0165,.0142))
    # a long plait comes over the left shoulder to the front
    P=[V(*q)+UP*LIFT for q in[(.985,2.50,.60),(1.10,2.36,.68),(1.175,2.27,.86),(1.165,2.13,1.0),(1.14,1.97,1.045),(1.125,1.80,1.04),(1.115,1.66,1.02)]]
    for i in range(23):
        t=i/22*(len(P)-1);k=min(int(t),len(P)-2);q=mix(P[k],P[k+1],t-k);r=.040-.012*(i/22)**2;c.add(egg(q+V(.011*(-1)**i,0,0),(r,.034,r*.86)),.006)
    crown(p,'D',dict(woman=True,jaw=.96),dict(kind='tied'));return p
def E(h):
    p=person('E',h);p.trouser('R',R=LEG,folds=1.3);p.trouser('L',R=LEG,folds=1.2);p.torso(fold=1.1);p.hips()
    p.skirt(p.on(-.02,0,0),[(0,.0965,.071,.074,0),(.5,.092,.069,.070,0),(1.1,.0865,.069,.062,0)],lambda v,a:.0042*np.cos(4*a+1.)+.0026*np.cos(9*a+v*3),top=p.on(.36,0,0),k=.018)
    p.creases([[(.80,-72),(.62,-34)],[(.78,74),(.6,36),(.45,30)],[(.2,40),(.5,30)],[(.15,-40),(.42,-26)],[(.6,150),(.3,140)],[(.6,-150),(.3,-155)]]);p.collar(open_=1.05);p.placket(.02,.84,buttons=5);p.pocket(.66,27);p.bare('R');p.bare('L');hands(p,(0,0,1),(-.8,0,.4),None,UP)
    return crown(p,'E',dict(mouth=.45,jaw=1.04,cheek=1.05),dict(kind='back',seed=5))
def F_(h):
    p=person('F',h);p.trouser('R',R=(.062,.058,.051,.050,.049,.051));p.trouser('L',R=(.062,.058,.051,.050,.049,.051));p.torso(fold=.9)
    long_shirt(p,(.83,.80,-.63),[(-.02,.121,.090,.088,0),(.35,.104,.080,.079,0),(.75,.088,.070,.066,0),(1.05,.082,.066,.060,0)],1.35,seam=.26)
    p.creases([[(.80,-72),(.62,-34)],[(.78,74),(.6,36)],[(.66,150),(.4,140)],[(.7,-150),(.42,-155)],[(.32,10),(.55,4)]]);p.collar(open_=.8,spread=.84);p.placket(.52,.86,buttons=3);p.bare('R');p.bare('L');hands(p,(-.3,0,.9),(1,0,0),cuff=.93,wide=.0405)
    return crown(p,'F',dict(moustache=True,jaw=1.03),dict(kind='side',part=-1,seed=6))
def G(h):
    p=person('G',h);p.trouser('R',R=LEG,folds=1.2);p.trouser('L',R=LEG,folds=1.3);p.torso(fold=1.1);p.hips()
    p.skirt(p.on(-.10,170,.03),[(0,.112,.086,.094,0),(.4,.100,.076,.080,0),(1.1,.0865,.069,.062,0)],lambda v,a:(.0105*np.cos(3*a+.6)+.0050*np.cos(8*a+2.))*smooth(1.,.0,v)+.003*np.cos(5*a),top=p.on(.36,0,0),k=.018,right=(1,.10,.14))
    p.creases([[(.80,-72),(.62,-34)],[(.78,74),(.6,36)],[(.2,40),(.5,30)],[(.62,150),(.3,140)],[(.62,-150),(.3,-155)]]);p.collar();p.placket(.05,.84,buttons=5);p.shoe('R');p.shoe('L');hands(p,(-1,0,0),(.6,0,.8),None,UP)
    return crown(p,'G',dict(jaw=.98),dict(kind='side',part=1,seed=7))
def H_(h):
    p=person('H',h);p.hips();p.trouser('R',R=LEG,folds=1.3);p.trouser('L',R=LEG,folds=1.3);p.crotch();p.torso(fold=1.1);p.belt()
    p.creases([[(.28,-65),(.45,-50),(.62,-70)],[(.28,-20),(.46,-15)],[(.28,40),(.45,26)],[(.27,150),(.55,140)],[(.27,-150),(.55,-140)],[(.80,-72),(.64,-30)],[(.80,72),(.64,30)]])
    p.collar();p.placket(.3,.84);p.pocket(.67,27);p.shoe('R');p.shoe('L');hands(p,(-.6,0,.8),(0,0,-1),UP,None)
    return crown(p,'H',dict(cheek=1.06,jaw=.99),dict(kind='wavy',seed=8))
MAKE=dict(A=A,B=B,C=C,D=D,E=E,F=F_,G=G,H=H_)

def core(h):
    "What holds them together: rough cement between their backs."
    c=Clay((-1.5,-.05,-1.05),(1.95,2.2,1.0),h)
    c.add(loft((.12,-.05,-.03),(.10,1.95,-.02),[(0,1.04,.50,.48,0),(.45,.90,.44,.42,0),(.8,.76,.37,.38,0),(1,.52,.24,.26,0)],(-1,0,0),power=2.6))
    # every shin stands free in front of it, in a hollow that opens the way they look
    for n,q in J.items():
        f=V(np.sin(np.radians(FACE[n][0])),0,np.cos(np.radians(FACE[n][0])))
        for d in 'RL':
            k,a=V(*q['K'+d])+UP*LIFT,V(*q['A'+d])+UP*(LIFT-.1)
            for o in(0,.13,.26):c.cut(tube([k+f*o,a+f*o],[.175,.185]),.05)
    c.d-=noise(c,.24,11)*F(.026)+noise(c,.075,12)*F(.008)+noise(c,.03,13)*F(.0035);return c
LIFT=.13   # the feet stand this far above the plinth, in a bed of plaster
RIM=2.2    # corners of the plinth's top
def rim(x,z):
    "Eight corners, one of them in front."
    a=np.arctan2(x,z);q=np.mod(a,np.pi/4)-np.pi/8;return RIM*np.cos(np.pi/8)/np.cos(q)
def mound_top(x,z):
    r=np.hypot(x,z);a=np.arctan2(x,z);e=rim(x,z)-.05+.035*np.sin(3*a+1.)+.03*np.sin(7*a+2.2)+.018*np.sin(13*a)
    b=.034*np.sin(x*3.1+1.2*np.sin(z*2.3))+.030*np.sin(z*4.1+1.5*np.sin(x*2.7))+.015*np.sin(x*9+z*7)
    return LIFT+(.035+b)*smooth(e+.02,e-.5,r)-(LIFT+.075)*smooth(e-.30,e+.07,r)**1.6
def mound(h):
    c=Clay((-2.45,-.12,-2.45),(2.45,.40,2.45),h);X,Y,Z=np.meshgrid(*c.ax,indexing='ij');c.d=((Y-mound_top(X,Z))*.72).astype(F);c.d=np.maximum(c.d,(np.hypot(X,Z)-rim(X,Z)-.06).astype(F));c.d=np.maximum(c.d,-(Y+.09)).astype(F);c.d-=noise(c,.09,21)*F(.006)+noise(c,.035,22)*F(.003);return c

def group(h,ps=None,rest=True):
    "All of them in one block, for looking and for the light."
    c=Clay((-2.45,-.12,-2.45),(2.5,3.3,2.45),h)
    for p in ps or [MAKE[k](h).c for k in MAKE]:c.join(p)
    if rest:c.join(core(h));c.join(mound(h))
    return c

# ---- for build.py -----------------------------------------------------------
SHARE=dict(A=5200,B=5300,C=4900,D=5800,E=5000,F=4900,G=4900,H=5200)
def zoom(p):
    "Places that deserve more triangles than their size: faces, then hands."
    n=p.key;a,b=(V(*q)+UP*LIFT for q in HEAD[n][:2]);az=np.radians(HEAD[n][2]);f=V(np.sin(az),0,np.cos(az));m=mix(a,b,.62)+f*.07
    return [(mix(a,b,.5)-f*.03,.245,1.)]+[(p.j['W'+s]+unit(p.j['W'+s]-p.j['E'+s])*.08,.13,.85) for s in 'RL']+[(p.on(.80,0,.03),.40,.3)]
def pieces(h=.008):
    ps=[]
    for k in MAKE:
        p=MAKE[k](h);p.key=k;p.c.d=np.clip(p.c.d,-1,1).astype(np.float16);ps.append(p)
    others=[p.c for p in ps]+[core(h*1.5),mound(h*1.5)]
    def hidden(i):
        def f(P):
            out=np.zeros(len(P),bool)
            for k,c in enumerate(others):
                if k==i:continue
                lo=c.i0*c.h;hi=lo+(c.n-1)*c.h;m=np.where(((P>lo)&(P<hi)).all(1))[0]
                if len(m):out[m]|=c.at(P[m])<-.012
            return out
        return f
    for i,p in enumerate(ps):yield dict(name=p.key,clay=p.c,tris=SHARE[p.key],zoom=zoom(p),share=.24,hidden=hidden(i),soft=.013)
    yield dict(name='core',clay=others[8],tris=1100,hidden=hidden(8),soft=.03)
    yield dict(name='mound',clay=others[9],tris=2500,hidden=lambda P:hidden(9)(P)|(P[:,1]<-.055),soft=.025)
def scene(h=.032):return group(h)
def finish(P,N,see,i,hollow):
    """Vertex colour: shade, and the brown that rain leaves in the recesses.
    uv: x how much whitewash is left, y moss."""
    x,y,z=P.T;t=1-see;s=.23+.77*see;d=smooth(.97,.45,hollow)[:,None];col=np.stack([s*(1-.05*t),s*(.975-.14*t),s*(.92-.28*t)],1)*(1-d+d*V(.42,.335,.25))
    up=smooth(.35,.95,N[:,1]);n=np.sin(x*2.7+1.3*np.sin(y*2.1+z))*np.sin(y*1.9+z*2.3+1.)
    if i<8:coat=.62+.07*n-.26*smooth(.25,.75,t)-.06*up;moss=.06+.30*up*smooth(1.9,2.9,y)+.14*up+.14*smooth(.3,.8,t)
    elif i==8:col*=(.52,.46,.39);coat=.16+.05*n;moss=.22+0*x
    else:coat=.56+.16*np.sin(x*4.3+2*np.sin(z*3.1))*np.sin(z*3.7+1.)-.25*t-.55*smooth(.14,.0,y);moss=.12+.22*smooth(1.8,2.25,np.hypot(x,z))
    return np.clip(col,0,1),np.clip(np.stack([coat,moss],1),0,1)
def far_colour(U):
    "About what the shader in the game makes of the two measures."
    k=np.clip((U[:,:1]-.12)/.5,0,1);return (V(.37,.32,.25)*(1-k)+V(.55,.51,.43)*k)*(1-.25*U[:,1:2])
def far_zoom():
    return [q for k in J for q in [(mix(V(*HEAD[k][0]),V(*HEAD[k][1]),.5)+UP*LIFT,.22,1.)]]

if __name__=='__main__':
    import sys,time
    out=sys.argv[1];n=sys.argv[2]
    if n=='all':
        h=float(sys.argv[3]) if len(sys.argv)>3 else .02;t=time.time();c=group(h);print('made',round(time.time()-t,1),flush=True);s=Sheet(c,sun=(-.6,.8,.7),rays=12,colour=(226,206,172));print('lit',round(time.time()-t,1),len(s.P),flush=True)
        V_=[(-24,11.2),(50,8),(-84,9.1),(200,10.3),(-113,9.2),(120,10.5)];png(out,np.concatenate([np.concatenate([s.view(a,size=(640,560),tall=3.9,centre=(0,1.6,0),dist=d,pitch=-8) for a,d in V_[i:i+3]],1) for i in(0,3)],0));print(round(time.time()-t,1));sys.exit()
    h=float(sys.argv[3]) if len(sys.argv)>3 else .015;t=time.time();rows=[]
    for k in n:
        p=MAKE[k](h);a=FACE[k][1];s=Sheet(p.c,sun=(np.sin(np.radians(a-40)),.8,np.cos(np.radians(a-40))));m=(p.j['NK']+p.j['PV'])/2
        rows.append(np.concatenate([s.view(q,size=(270,500),tall=3.3,centre=(m[0],1.5,m[2])) for q in(a,a+45,a+90,a+180,a-60)],1));print(k,round(time.time()-t,1),len(s.P),flush=True)
    r=2 if len(rows)>2 else 1;rows+= [np.zeros_like(rows[0])]*(-len(rows)%r);png(out,np.concatenate([np.concatenate(rows[i:i+r],1) for i in range(0,len(rows),r)],0))
