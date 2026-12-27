"""Aparajeyo Bangla before Kala Bhaban (Syed Abdullah Khalid, 1973 to 1979):
a woman with a first-aid box, a young man from a village with his rifle on his
shoulder, a student with his rifle in both hands.

12 feet from the base to the top of the middle one (published), poses read off
seven photographs from all sides and fitted together with their cameras (median
error 6 pixels of 1250). Bodies, faces and folds are ours: types, no portraits.
Notes with sources: tmp/living-dhaka/notes/sculptures.md

W stands at -x (left for whoever looks at them), M in the middle, S at +x.
"""
from people import *
NAME='aparajeyo';TRIS=44000;FAR=1800;FARH=.026;GROUND=.37;LIFT=.335
HT=dict(W=3.12,M=3.66,S=3.47)
J={
'W':dict(NK=(-.97,2.49,-.28),PV=(-.98,1.47,-.26),SR=(-1.27,2.32,-.36),SL=(-.66,2.33,-.24),ER=(-1.41,1.81,-.56),EL=(-.63,1.92,.03),WR=(-1.27,1.57,-.15),WL=(-1.10,1.79,.09),KR=(-1.08,.80,-.16),KL=(-.86,.80,.0),AR=(-1.10,.16,-.24),AL=(-.83,.16,.0),TR=(-1.16,.03,.06),TL=(-.80,.03,.32)),
'M':dict(NK=(-.03,2.87,.08),PV=(-.10,1.80,.05),SR=(-.43,2.72,-.08),SL=(.37,2.70,.08),ER=(-.50,2.13,-.16),EL=(.45,2.09,.24),WR=(-.42,1.99,.40),WL=(.20,1.62,.42),KR=(-.29,.97,.0),KL=(.05,1.02,.45),AR=(-.25,.17,-.14),AL=(.03,.22,.30),TR=(-.36,.03,.16),TL=(.18,.08,.66)),
'S':dict(NK=(.88,2.70,-.26),PV=(.93,1.70,-.22),SR=(.63,2.55,-.05),SL=(1.12,2.53,-.46),ER=(.51,2.00,.05),EL=(1.05,1.96,-.60),WR=(.90,1.66,.27),WL=(1.33,1.87,-.14),KR=(.88,.88,.12),KL=(1.00,.88,-.42),AR=(.84,.17,.05),AL=(.88,.17,-.62),TR=(.80,.03,.38),TL=(1.12,.03,-.44)),
}
FACE=dict(W=(-4,-12),M=(-4,-13),S=(34,38))
HEAD=dict(W=((-.92,3.00,-.29),(-.95,2.62,-.13),4,9,0),M=((-.02,3.49,.10),(-.01,2.99,.23),5,1,0),S=((.89,3.27,-.26),(.86,2.83,-.13),-6,9,0))
RIFLE_S=((.49,1.17,.46),(2.17,2.38,-.66));RIFLE_M=((-.53,1.22,-.20),(-.27,3.66,-.20))
# the fit pulled the legs a little short: seven heads from sole to crown
up_=lambda q:V(q[0],q[1]+LIFT+.07*min(1,max(0,q[1]/.97)),q[2])
def person(n,h):return Person(HT[n],h,{k:up_(v) for k,v in J[n].items()},FACE[n][0],FACE[n][1],seed=ord(n)+30,room=.45)
LOOK=dict(W=(dict(woman=True,mouth=.0,jaw=1.02,neck_r=.30),dict(kind='tied',volume=1.,ears=False,comb=.5),.135),M=(dict(jaw=1.10,brow=1.1,cheek=1.05,neck_r=.265),dict(kind='mane',seed=31,volume=1.,comb=.62),.135),S=(dict(jaw=1.03,cheek=.95,neck_r=.285),dict(kind='cap',part=-1,seed=33,volume=.9,comb=.45),.133))
def crown(p,n,face,hair,u=.135):
    a,b,*q=HEAD[n];hd=p.head(up_(a),up_(b),*q,u=u);hd.face(**face);hd.hair(**hair);p.c.join(hd.c,.02);return p

def nude(p,rows,q=1.):
    "A bare, well built trunk in broad, quiet forms, as in cement."
    H=p.H;c=p.c;p.trunk(rows,power=2.3);p.shoulders(r=.0335*q,k=.045,up=-.017)
    def at(v,a,e=.075):
        o=c.settle([p.on(v,a,.10)],14)[0];n=unit(p.on(v,a,1)-p.on(v,a,0));r=unit(np.cross(p.spine,n));return o,n,r,np.cross(n,r)
    line=lambda P,r,a,ends=.3:c.push(stroke(c.settle(np.array([p.on(v,g,.095) for v,g in P]),14),r*H,a*H,ends=ends))
    for s in(-1,1):
        # breast, side of the chest, shoulder blade
        o,n,r,u=at(.765,s*27);u=unit(u-n*.30);c.add(egg(o-n*.012*H+u*.004*H,(.047*H,.050*H,.0215*H),(r,u,np.cross(r,u))),.014*H)
        o,n,r,u=at(.66,s*104);c.add(egg(o-n*.012*H,(.035*H,.062*H,.018*H),(r,u,n)),.03*H)
        o,n,r,u=at(.79,s*146);c.add(egg(o-n*.012*H,(.042*H,.052*H,.0165*H),(r,u,n)),.032*H)
        line([(.955-.02*t,s*(12+58*t)) for t in np.linspace(0,1,7)],.0105,.0040,.45)
        line([(.60-.13*t**1.4,s*(8+66*t)) for t in np.linspace(0,1,8)],.013,-.0034)
        line([(.33-.17*t,s*(60-36*t)) for t in np.linspace(0,1,6)],.0095,-.0048)
        for v in(.50,.41):line([(v,s*(3+20*t)) for t in np.linspace(0,1,5)],.0095,-.0009)
        line([(.58-.36*t,s*(27+3*t)) for t in np.linspace(0,1,8)],.0125,-.0014)
    line([(v,0) for v in np.linspace(.86,.24,12)],.0110,-.0044,.15);line([(v,180) for v in np.linspace(.92,.2,12)],.014,-.0085,.45)
    o,n,r,u=at(.335,0);c.cut(ball(o+n*.003*H,.0085*H),.006*H)
def bare_arm(p,s,R):
    """R: radius at shoulder, upper arm, elbow, forearm, before the wrist, wrist, in metres."""
    H=p.H;a=p.arm(s,sleeve=None,skin_r=tuple(np.array(R)/H),room=.36);A_,E,W_=p.j['S'+s],p.j['E'+s],p.j['W'+s];d=unit(E-A_);f=across(W_-A_,d) if np.linalg.norm(np.cross(W_-A_,d))>.03 else across(p.chest_front,d)
    a.add(egg(mix(A_,E,.50)+f*.016*H,(R[1]*.80,.055*H,R[1]*.72),(np.cross(f,d),d,f)),.02*H);a.add(egg(mix(A_,E,.42)-f*.016*H,(R[1]*.80,.062*H,R[1]*.66),(np.cross(f,d),d,f)),.02*H)
    # the shoulder muscle ends in a point on the outside of the arm
    out=across(p.chest_right*(1 if s=='R' else -1),d);a.add(egg(mix(A_,E,.24)+out*.012*H,(R[0]*.88,.062*H,R[0]*.88),(out,d,np.cross(out,d))),.016*H)
    g=unit(W_-E);a.add(egg(mix(E,W_,.26),(R[3]*1.04,.052*H,R[3]*.98),(np.cross(across(V(0,0,1),g),g),g,across(V(0,0,1),g))),.02*H);return a
def bare_leg(p,s,q=1.):
    H=p.H;c=p.c;a,k,n=p.hipjoint(s),p.j['K'+s],p.j['A'+s];f=across(p.hip_front,unit(k-a));g=across(p.hip_front,unit(n-k));r=p.hip_right*(1 if s=='R' else -1)
    c.add(tube([a,mix(a,k,.4),mix(a,k,.82),k,mix(k,n,.28),mix(k,n,.62),n],[.060*H*q,.0585*H*q,.0445*H,.0415*H,.0430*H*q,.0335*H,.0265*H],k=.25),.03*H)
    d=unit(k-a);c.add(egg(mix(a,k,.45)+f*.020*H,(.040*H,.105*H,.043*H),(r,d,f)),.03*H);c.add(egg(mix(a,k,.76)+f*.013*H-r*.020*H,(.020*H,.040*H,.024*H),(r,d,f)),.018*H);c.add(egg(mix(a,k,.72)+f*.013*H+r*.020*H,(.018*H,.045*H,.023*H),(r,d,f)),.018*H)
    c.add(egg(k+f*.030*H,(.020*H,.023*H,.013*H),(r,d,f)),.010*H);d=unit(n-k);c.add(egg(mix(k,n,.27)-g*.020*H,(.034*H,.075*H,.030*H),(r,d,g)),.022*H)
    P=c.settle(np.array([mix(k,n,t)+g*.05*H for t in np.linspace(.12,.8,6)]),10);c.push(stroke(P,.0065*H,.0036*H,ends=.3))
    for q_ in(-1,1):c.add(ball(n+np.cross(g,d)*q_*.0225*H+UP*.004*H,.0115*H),.008*H)

def profile(O,d,u,r,x,top,low,half_,m):
    "A bar with a square section whose upper and lower edge and thickness follow its length."
    X_=[np.asarray(q,float) for q in(x,top,low,half_)]
    def f(X,Y,Z):
        a,b,c=X-F(O[0]),Y-F(O[1]),Z-F(O[2]);p=a*F(d[0])+b*F(d[1])+c*F(d[2]);q=a*F(u[0])+b*F(u[1])+c*F(u[2]);w=np.abs(a*F(r[0])+b*F(r[1])+c*F(r[2]))
        t,l,g=(np.interp(p,X_[0],k).astype(F) for k in X_[1:]);A=np.maximum(np.maximum(q-t,l-q),np.maximum(F(X_[0][0])-p,p-F(X_[0][-1])));B=w-g;k=F(m);return np.sqrt(np.maximum(A+k,0)**2+np.maximum(B+k,0)**2)+np.minimum(np.maximum(A,B)+k,0)-k
    e=np.array([O+d*x_+u*y_+r*z_ for x_ in(X_[0][0],X_[0][-1]) for y_ in(X_[1].max(),X_[2].min()) for z_ in(-1*X_[3].max(),X_[3].max())]);return Shape(e.min(0)-.02,e.max(0)+.02,f)
def rifle(h,butt,muzzle,up):
    """A .303 of the war as the sculptor simplified it: square and heavy.
    butt is the middle of its plate, up the side of the sights. Returns the
    block and a function for places on it."""
    A_,B=up_(butt),up_(muzzle);u=across(up,unit(B-A_));O=A_+u*.15;d=unit(B-O);u=across(up,d);O=A_+u*.15;L=np.linalg.norm(B-O);r=np.cross(d,u);c=Clay(np.minimum(O-u*.35,B)-.2,np.maximum(O,B)+.2,h);at=lambda x,y=0.,z=0.:O+d*x+u*y+r*z
    c.add(profile(O,d,u,r,(0,.03,.30,.50,.58,.66,.98,1.02,1.15,1.6,L-.03,L),(-.015,.0,.028,.040,.055,.082,.082,.070,.074,.066,.046,.044),(-.305,-.31,-.205,-.130,-.108,-.10,-.10,-.095,-.092,-.078,-.040,-.038),(.056,.060,.055,.047,.050,.060,.062,.060,.058,.052,.034,.032),.020))
    side=lambda P,w,a:[c.push(stroke([at(x,y,z*k) for x,y,z in P],w,a,ends=.05)) for k in(-1,1)]
    side([(1.05,.022,.062),(1.6,.018,.055),(L-.30,.012,.041)],.008,-.007);side([(.60,-.03,.058),(.98,-.03,.064)],.008,-.006);side([(.03,-.02,.06),(.03,-.30,.06)],.006,-.004)
    for x in(1.02,1.62,L-.30):
        i=lambda k:np.interp(x,(0,1.02,1.6,L),k);y0,y1=i((.0,.070,.066,.044)),i((-.3,-.095,-.078,-.038));c.add(slab(at(x,(y0+y1)/2),(.022,(y0-y1)/2+.008,i((.06,.060,.052,.032))+.008),(d,u,r),.012),.004)
    c.add(slab(at(L-.045,.064),(.022,.030,.013),(d,u,r),.007),.006);c.add(slab(at(1.20,.092),(.055,.022,.026),(d,u,r),.008),.006)
    # bolt with its knob, magazine, trigger guard
    c.add(tube([at(.66,.088),at(.95,.088)],[.030,.030]),.006);c.add(tube([at(.70,.085),at(.70,.050,.075),at(.70,.005,.092)],[.013,.013,.021]),.004)
    c.add(slab(at(.83,-.125),(.080,.055,.034),(unit(d+u*.10),u,r),.012),.008);c.add(tube([at(.60+.085*np.cos(t),-.115-.052*np.sin(t)) for t in np.linspace(np.pi,0,7)],[.011]*7),.006);c.add(tube([at(.60,-.10),at(.615,-.145)],[.008,.007]),.004)
    return c,at
def band(c,P,wide,thick,side,k=.004):
    """A strap through free points: flat, `wide` half across, side: across."""
    for a,b in zip(P,P[1:]):
        d=unit(b-a);w=across(side,d);c.add(slab((a+b)/2,(wide,np.linalg.norm(b-a)/2+thick*.8,thick),(w,d,np.cross(w,d)),thick*.5),k)

def strap_on(c,P,wide,thick,off=.35):
    "A strap that lies on what is under it, without kinks."
    P=c.settle(np.asarray(P,float),18);k=np.linspace(0,len(P)-1,2*len(P)-1);P=np.stack([np.interp(k,np.arange(len(P)),P[:,i]) for i in range(3)],1);n=np.array([c.slope(q[None],.05)[0] for q in P])
    for _ in range(4):n[1:-1]=(n[:-2]+2*n[1:-1]+n[2:])/4;P[1:-1]=(P[:-2]+4*P[1:-1]+P[2:])/6
    n=np.array([unit(q) for q in n]);P=P+n*thick*(off+.35);B=[]
    for a,b,m,k in zip(P,P[1:],n,n[1:]):d=unit(b-a);w=unit(np.cross(d,m+k));B.append(slab((a+b)/2,(wide,np.linalg.norm(b-a)/2+thick*.6,thick),(w,d,np.cross(w,d)),thick*.5))
    for q in B:c.add(q,.010)
def W(h):
    p=person('W',h);c=p.c;H=p.H;g=np.random.default_rng(12);ph=g.uniform(0,6.28,6)
    p.trunk([(.10,.103,.068,.070,0),(.24,.092,.066,.064,0),(.40,.084,.064,.060,.001),(.58,.0885,.070,.062,.002),(.74,.0905,.069,.062,.001),(.88,.079,.053,.058,-.002),(.98,.054,.040,.047,-.004),(1.05,.041,.035,.039,-.004)]);p.shoulders(r=.036)
    for q in(-1,1):c.add(egg(p.on(.645,q*32,.056),(.032*H,.034*H,.030*H)),.03*H)
    def cloth(v,a):
        # folds that start at her left hip and fall towards the right foot,
        # and slack rings behind the knees
        w=smooth(1.,.1,v);t=9.5*a+5.5*np.clip(1-v,0,1)**1.3*(a+.9)+ph[0];s=np.where(np.abs(np.sin(t/2))>0,np.abs(np.sin(t/2))**.7,0)*2-1.1
        front=.0072*w*smooth(.80,.35,v)*s*(.45+.55*np.exp(-((a-.1)/1.5)**2));t2=26*(v-.30*a-.05*a*a)+ph[1];sweep=.0125*(np.abs(np.sin(t2/2))**.8*2-1.1)*np.exp(-((v-.64)/.23)**2)*np.exp(-((a+.12)/1.05)**2)*smooth(1.,.86,v)
        b=np.pi-np.abs(a);rear=.0085*np.cos(44*(v+.085*np.cos(b*1.1))+ph[2])*np.exp(-(b/1.05)**2)*smooth(.05,.2,v)*smooth(.80,.62,v)
        return front*(1-.8*np.exp(-(b/1.)**2))+sweep+rear
    p.skirt(up_((-.99,-.06,-.12)),[(0,.150,.196,.150,0),(.06,.134,.172,.130,0),(.18,.121,.152,.114,.002),(.40,.114,.134,.104,.004),(.64,.110,.106,.095,.003),(.82,.106,.080,.086,.001),(1.02,.088,.064,.069,0)],cloth,top=p.on(.26,0,0),k=.05,power=2.05,pad=.07)
    c.add(egg(up_((-.80,.86,.14)),(.12,.36,.13)),.22)
    # the end of the saree over chest and left shoulder, in broad diagonal folds
    for i in range(8):
        t=i/7;a0=-100+82*t;P=c.settle(np.array([p.on(.16+.10*t+(.81-.10*t)*q,a0+(50-14*t-a0)*q**.85,.10) for q in np.linspace(0,1,10)]),12);c.push(stroke(P,.0125*H,(.0125 if i%2==0 else -.0095)*H,ends=.12))
    for i in range(5):
        t=i/4;P=c.settle(np.array([p.on(.93-(.22+.10*t)*q,40-(16-34*t)*q,.10) for q in np.linspace(0,1,7)]),12);c.push(stroke(P,.0085*H,(.0095 if i%2==0 else -.0070)*H,ends=.35))
    # its fringed end hangs down her back to below the hip
    pl=Plate(p.j['SL']+V(-.05,.09,-.04),V(-.08,-1.,-.05),V(1,0,-.15),[0,.22,.6,.95,1.2],[.03,.17,.215,.215,.225],[-.10,-.15,-.15,-.14,-.14],[.10,.13,.14,.14,.135],[.045,.045,.040,.034,.028],edge=.02,ramp=.05);n0=pl.f
    c.add(Shape(pl.lo,pl.hi,lambda X,Y,Z:(lambda q,u:n0(X,Y,Z)-.020*np.cos(u*7.5+q*2.4)*smooth(.04,.35,q)-.010*np.cos(u*21)*smooth(1.02,1.08,q))(*(lambda f:(f[0],f[4]))(pl.frame(X,Y,Z)))),.03)
    # hair: parted, pulled back, loose down to the shoulder blades
    T=[up_((-.945,2.74,-.45)),up_((-.96,2.55,-.52)),up_((-.99,2.34,-.56)),up_((-1.02,2.12,-.555)),up_((-1.04,1.93,-.51))];c.add(tube(T,[.062,.072,.100,.092,.045],wide=(1,0,0),flat=1.35,k=.4,fold=lambda q,t:.0065*np.cos(7*t+1.3*np.sin(q*2))),.03)
    # the first-aid box and its strap
    b=up_((-1.50,1.34,-.62));f=V(-.99,0,.10);r=unit(np.cross(UP,f));A3=(r,UP,f);bx=Clay(b-.46,b+.46,h);bx.add(profile(b,UP,f,r,(-.20,-.17,-.165,.11),(.205,.205,.185,.165),(-.205,-.205,-.185,-.165),(.300,.300,.280,.262),.016));bx.add(slab(b+UP*.150,(.278,.045,.180),A3,.020),.003)
    for x in(-.16,.16):bx.add(slab(b+UP*.105+r*x+f*.178,(.026,.052,.012),A3,.006),.003)
    k=b-UP*.045+f*.176;e,w=.095,.032;bx.push(patch(k,r,UP,[(-w,e),(w,e),(w,w),(e,w),(e,-w),(w,-w),(w,-e),(-w,-e),(-w,-w),(-e,-w),(-e,w),(-w,w)],.016,.004,.07));front=r if r[2]>0 else -r
    hand=p.j['WR']+unit(p.j['WR']-p.j['ER'])*.13;P=[b+front*.27+UP*.06,b+front*.36+UP*.0,mix(b+front*.36,hand,.6)-UP*.05,hand+V(.03,-.10,.06)];band(c,[q for q in P],.050,.013,UP,.004);c.add(ball(P[0]+front*.02,.03),.01)
    strap_on(c,[p.on(v,a,.10) for v,a in((.22,-58),(.33,-44),(.44,-30),(.55,-15),(.66,0),(.76,13),(.86,26),(.94,38),(.995,56),(1.01,82),(.97,112))],.050,.017)
    strap=c.settle(np.array([p.on(v,a,.10) for v,a in((.92,130),(.78,152),(.62,176),(.48,200))]),14);c.push(stroke(strap,.028,.026,ends=.02));band(c,[strap[-1]-UP*.01,b-front*.24+UP*.13],.050,.014,UP,.004)
    c.join(bx,.004)
    for s,q,t in(('R',(.35,-.2,-1),(1,.2,.2)),('L',(-.2,-1,-.35),(0,.2,-1))):
        R=(.108,.116,.105,.112,.098,.088);arm=p.arm(s,sleeve='short',cuff=.50,wide=.0360,skin_r=tuple(np.array(R)/H),room=.36);e,a=p.j['E'+s],p.j['S'+s];d=unit(e-a);arm.add(tube([mix(a,e,.46),mix(a,e,.51)],[.0402*H,.0402*H],open_end=True),.0);p.put(p.fist(s,arm,palm=V(*q),thumb=V(*t),size=1.5),s)
    p.bare('L',ground=up_((0,0,0))[1],length=1.1);p.bare('R',ground=up_((0,0,0))[1])
    return crown(p,'W',*LOOK['W'])

def M(h):
    p=person('M',h);c=p.c;H=p.H;nude(p,[(.10,.085,.072,.070,0),(.24,.082,.072,.068,0),(.38,.0815,.073,.064,0),(.56,.087,.077,.068,.001),(.74,.0945,.077,.073,.001),(.87,.089,.064,.069,-.002),(.96,.054,.044,.050,-.005),(1.03,.036,.034,.038,-.005)])
    for s in 'RL':bare_leg(p,s);p.bare(s,sandal=False,ground=p.j['T'+s][1]-.03,length=1.12)
    # the block that joins his legs
    c.add(slab(up_((-.14,.24,.0)),(.17,.36,.19),(unit(V(1,.05,-.25)),unit(V(-.05,1,.08)),unit(V(.25,-.08,1))),.08),.07)
    # a lungi tucked up as for work in the field, and the cartridge belt
    g=np.random.default_rng(7);ph=g.uniform(0,6.28,8);p.hips([(-.17,.060,.052,.058,0),(-.07,.090,.072,.082,0),(.05,.094,.078,.080,0),(.17,.0885,.077,.073,0)],k=.02)
    for i,s in enumerate('RL'):
        a,k=p.hipjoint(s),p.j['K'+s];e=.30 if s=='R' else .22;fold=lambda q,t,i=i:H*(.0085*np.cos(5*t+ph[i]+2.6*q+1.4*np.sin(q*2+ph[i+2]))*smooth(-.1,.7,q)*(.5+.5*np.cos(t)**2)+.0050*np.cos(q*8+2.2*np.cos(t+ph[i+4])))
        c.add(tube([mix(a,k,-.05),mix(a,k,e*.5),mix(a,k,e)],[.071*H,.0755*H,.0735*H],front=p.hip_front,fold=fold,open_end=True,pad=.06),.018*H)
    # the cloth gathered between the legs hangs lowest
    o=p.j['PV']+p.hip_front*.058*H-UP*.030*H;c.add(hull([o+UP*.045*H,o-UP*.020*H,o-UP*.060*H],p.hip_right,[.070*H,.052*H,.022*H],[.040*H,.040*H,.024*H],k=.4),.018*H)
    for x in np.linspace(-.088,.088,9):P=c.settle(np.array([o+p.hip_right*(x*t**.8)*H+UP*(-.078+.140*t)*H+p.hip_front*.08*H for t in np.linspace(.04,1,7)]),14);c.push(stroke(P,.0085*H,.0145*H,ends=.3))
    for q in(-1,1):
        for i in range(3):P=c.settle(np.array([p.on(.02-.05*t-.10*i*t,q*(20+(40+14*i)*t),.11) for t in np.linspace(0,1,6)]),12);c.push(stroke(P,.0100*H,.0080*H,ends=.3))
    ring=lambda v,w,a:c.push(stroke(c.settle(np.array([p.on(v+.006*np.sin(np.radians(g_)*3),g_,.11) for g_ in np.linspace(-180,180,49)]),14),w*H,a*H,ends=0))
    ring(.232,.0125,.0100);ring(.200,.0095,.0070)
    belt=[]
    for i in range(26):
        a=-168+13.8*i
        if 62<abs(a)<96:continue
        o=c.settle([p.on(.205,a,.11)],14)[0]+unit(p.on(.1,a,1)-p.on(.1,a,0))*.004*H;belt.append((o-p.spine*.012*H,o-p.spine*.066*H+unit(p.on(.1,a,1)-p.on(.1,a,0))*.003*H))
    for q in belt:c.add(tube(q,[.0112*H,.0112*H]),.0015*H)
    ring(.120,.0045,.0060)
    R=(.128,.128,.114,.132,.108,.092)
    arm=bare_arm(p,'R',R);p.fist('R',arm,palm=V(1,0,-.1),thumb=UP,size=1.5);p.put(arm,'R',k=.024,r=.07)
    arm=bare_arm(p,'L',R);p.fist('L',arm,palm=V(-1,0,.15),thumb=V(-.2,.2,1),size=1.55);n=p.j['WL']+unit(p.j['WL']-p.j['EL'])*.13+V(-.150,-.03,.060);arm.add(egg(n,(.100,.118,.100)),.004)
    for y in(-.055,0,.055):arm.push(stroke([n+V(np.sqrt(1-(y/.118)**2)*.100*np.sin(t),y,np.sqrt(1-(y/.118)**2)*.100*np.cos(t)) for t in np.linspace(-3.1,3.1,15)],.009,-.009,ends=0))
    for t in np.linspace(-2.6,2.6,7):arm.push(stroke([n+V(.100*np.cos(b)*np.sin(t),.118*np.sin(b),.100*np.cos(b)*np.cos(t)) for b in np.linspace(-1.2,1.2,7)],.009,-.009,ends=0))
    arm.add(tube([n+UP*.105,n+UP*.145],[.026,.020]),.004);p.put(arm,'L',k=.024,r=.07)
    # the sling: over the shoulder, through the fist, back to the butt
    s=p.j['SR'];w_=p.j['WR']+unit(p.j['WR']-p.j['ER'])*.10;x=s[0]+.075;Q=c.settle(np.array([(x,s[1]+.10,s[2]-.30),(x,s[1]+.30,s[2]-.12),(x,s[1]+.30,s[2]+.04),(x-.005,s[1]+.08,s[2]+.30)]),16);Q=Q+np.array([c.slope(q[None])[0]*.012 for q in Q])
    band(c,[up_((-.37,2.60,-.24))]+list(Q)+[w_+V(.015,.10,.0),w_+V(.0,-.10,.0),up_((-.50,1.36,.0))],.052,.013,V(1,0,.1),.004)
    return crown(p,'M',*LOOK['M'])

def S(h):
    p=person('S',h);c=p.c;H=p.H;nude(p,[(.10,.086,.062,.064,0),(.24,.083,.062,.061,0),(.38,.0825,.062,.058,0),(.56,.088,.066,.061,.001),(.74,.0965,.068,.066,.001),(.87,.090,.056,.062,-.002),(.96,.052,.041,.047,-.005),(1.03,.036,.033,.037,-.005)])
    p.hips([(-.17,.062,.052,.060,0),(-.04,.089,.066,.076,0),(.08,.091,.068,.073,0),(.21,.0865,.066,.066,0)],k=.012)
    for s in 'RL':
        p.trouser(s,R=(.061,.0595,.0515,.0495,.0505,.0525),folds=1.7,hem=-.012);a,k,n=p.hipjoint(s),p.j['K'+s],p.j['A'+s];d=unit(n-k);e=n-d*.012*H;f=across(p.hip_front,d);c.add(tube([e-d*.040*H,e+d*.003*H],[.0565*H,.0572*H],front=p.hip_front,fold=lambda q,t:H*.0024*np.cos(5*t+q*3),open_end=True),.0);c.push(stroke([e-d*.041*H+(np.cos(t)*f+np.sin(t)*np.cross(d,f))*.0555*H for t in np.linspace(0,6.29,17)],.0055*H,-.0065*H,ends=0))
        # the crease down the front
        P=c.settle(np.array([mix(a,k,t)+f*.09*H for t in np.linspace(.35,1,6)]+[mix(k,n,t)+f*.09*H for t in np.linspace(.15,.72,5)]),12);c.push(stroke(P,.0060*H,.0050*H,ends=.15))
    p.crotch(6,.0085);p.creases([[(.195,a) for a in np.linspace(-180,180,37)]+[.0060],[(.130,a) for a in np.linspace(-180,180,37)]+[-.0045]],r=.0058,ends=0)
    p.creases([[(.09,32),(-.10,16)],[(.09,-32),(-.10,-16)],[(.04,62),(-.12,78)],[(.04,-62),(-.12,-78)],[(-.02,28),(-.16,8)],[(-.02,-28),(-.16,-8)]],r=.009,a=.0085);p.pocket(-.03,138,w=.030,h=.034)
    for s in 'RL':p.bare(s,sandal=False,ground=up_((0,0,0))[1],length=1.12)
    R=(.124,.124,.108,.120,.104,.090)
    for s,pal,th in(('R',V(.1,-.25,-1),V(.3,1,-.2)),('L',V(-.15,1,.05),V(-1,0,.2))):
        arm=bare_arm(p,s,R);p.fist(s,arm,palm=pal,thumb=th,size=1.5);p.put(arm,s,k=.024,r=.07)
    return crown(p,'S',*LOOK['S'])
MAKE=dict(W=W,M=M,S=S)

R8=3.02
def edge(x,z):
    "An eight-sided slab with a corner in front, like the plinth under it."
    a=np.arctan2(x,z);q=np.mod(a,np.pi/4)-np.pi/8;return np.hypot(x,z)*np.cos(q)/np.cos(np.pi/8)
def rock_top(x,z):
    """Flat layers of rock on the slab, as if the three grew out of a river bank."""
    a=np.arctan2(x/1.35,z);r=np.hypot(x/1.35,z);y=.150+.030*smooth(2.4,1.3,r)
    for i,(e,h,s) in enumerate(((1.62,.040,.0),(1.36,.045,1.9),(1.08,.040,3.1),(.84,.035,4.6))):
        w=1+.13*np.sin(2*a+.6+s)+.09*np.sin(3*a+2.*s)+.05*np.sin(5*a+.4+s*3)+.022*np.sin(13*a+s);y=y+h*smooth(e*w+.022,e*w-.022,r)
    return y+.007*np.sin(x*4+z*3)+.006*np.sin(z*6-x*2)+.06*np.exp(-(((x-.05)/.30)**2+((z-.42)/.34)**2))
def rock(h):
    c=Clay((-3.1,-.10,-3.1),(3.1,1.45,3.1),h);X,Y,Z=np.meshgrid(*c.ax,indexing='ij');c.d=((Y-rock_top(X,Z))*.6).astype(F);c.d-=noise(c,.22,41)*F(.006)+noise(c,.05,42,(1,.6,1))*F(.0018)
    # stones at the back
    S=Clay((-1.1,.1,-1.2),(.4,1.3,.6),h)
    for q,k,ax in(((-.36,.10,-.32),(.17,.16,.15),V(1,.1,.3)),((-.72,.0,-.95),(.22,.10,.15),V(1,.12,-.2)),((-.30,.0,-.92),(.15,.07,.12),V(1,-.1,.3))):x=unit(ax);z=across(V(0,0,1),x);S.add(slab(up_(q),k,(x,np.cross(z,x),z),.035))
    S.d-=noise(S,.15,43)*F(.016)+noise(S,.05,44)*F(.004);c.join(S,.05)
    c.add(egg(up_((.92,-.08,-.38)),(.62,.25,.58)),.10);c.add(egg(up_((-.98,-.12,-.03)),(.70,.31,.80)),.14)
    E=edge(X,Z).astype(F);c.d=np.maximum(c.d,(E-F(R8)+(Y-F(.02))*F(.55))*F(.87));c.d=np.maximum(c.d,-(Y+F(.05))).astype(F);return c
def arms(h):return [('rifle of S',rifle(h,*RIFLE_S,(-.45,1,0))[0]),('rifle of M',rifle(h,*RIFLE_M,(1,0,.12))[0])]
def group(h,rest=True):
    c=Clay((-3.1,-.10,-3.1),(3.1,4.25,3.1),h)
    for k in MAKE:c.join(MAKE[k](h).c)
    for _,q in arms(h):c.join(q)
    if rest:c.join(rock(h))
    return c

# ---- for build.py -----------------------------------------------------------
SHARE=dict(W=12200,M=13000,S=11000)
def zoom(p):
    n=p.key;a,b=(up_(q) for q in HEAD[n][:2]);az=np.radians(HEAD[n][2]);f=V(np.sin(az),0,np.cos(az));m=mix(a,b,.60)+f*.08
    return [(mix(a,b,.5)-f*.03,.31,1.)]+[(p.j['W'+s]+unit(p.j['W'+s]-p.j['E'+s])*.12,.19,.85) for s in 'RL']
def pieces(h=.0085):
    ps=[]
    for k in MAKE:
        p=MAKE[k](h);p.key=k;p.c.d=np.clip(p.c.d,-1,1).astype(np.float16);ps.append(p)
    guns=arms(h*.9);others=[p.c for p in ps]+[g for _,g in guns]+[rock(h*1.5)]
    def hidden(i):
        def f(P):
            out=np.zeros(len(P),bool)
            for k,c in enumerate(others):
                if k==i:continue
                lo=c.i0*c.h;hi=lo+(c.n-1)*c.h;m=np.where(((P>lo)&(P<hi)).all(1))[0]
                if len(m):out[m]|=c.at(P[m])<-.012
            return out
        return f
    for i,p in enumerate(ps):yield dict(name=p.key,clay=p.c,tris=SHARE[p.key],zoom=zoom(p),share=.25,hidden=hidden(i),soft=.014)
    for i,(n,g) in enumerate(guns):yield dict(name=n,clay=g,tris=(2100,1700)[i],hidden=hidden(3+i),soft=.008)
    yield dict(name='rock',clay=others[5],tris=3800,hidden=lambda P:hidden(5)(P)|(P[:,1]<-.05),soft=.025)
def scene(h=.036):return group(h)
def finish(P,N,see,i,hollow):
    """Vertex colour: shade and dirt, and the lines the boards of the casting
    left all round. uv: x whitewash, y moss (heads, shoulders, rifles)."""
    x,y,z=P.T;t=1-see;s=.23+.77*see;d=smooth(.97,.45,hollow)[:,None];seam=np.exp(-(((y+.02*np.sin(x*2+z))/.305)%1-.5)**2/.0009) if i<3 else 0;s=s*(1-.10*seam);col=np.stack([s*(1-.04*t),s*(.985-.12*t),s*(.95-.24*t)],1)*(1-d+d*V(.43,.36,.28))
    up=smooth(.3,.95,N[:,1]);n=np.sin(x*2.3+1.3*np.sin(y*2.+z))*np.sin(y*1.7+z*2.1+1.)
    if i<5:coat=.66+.08*n-.26*smooth(.25,.75,t)-.08*up;moss=.05+.36*up*smooth(2.0,3.2,y)+.16*up+.14*smooth(.3,.8,t)+(.10 if i>2 else 0)
    else:coat=.58+.16*np.sin(x*3.3+2*np.sin(z*3.1))*np.sin(z*2.7+1.)-.22*t;moss=.16+.10*n
    return np.clip(col,0,1),np.clip(np.stack([coat,moss],1),0,1)
def far_colour(U):
    k=np.clip((U[:,:1]-.12)/.5,0,1);return (V(.37,.32,.25)*(1-k)+V(.55,.51,.43)*k)*(1-.25*U[:,1:2])
def far_zoom():return [(mix(up_(HEAD[k][0]),up_(HEAD[k][1]),.5),.28,1.) for k in J]

if __name__=='__main__':
    import sys,time
    out=sys.argv[1];n=sys.argv[2];h=float(sys.argv[3]) if len(sys.argv)>3 else .015;t=time.time()
    if n in('all','photo'):
        c=group(h);print('made',round(time.time()-t,1),flush=True)
        if n=='photo':
            # the cameras of the fit, to lay beside the photographs
            q=np.load(sys.argv[4]);q[:,2]+=LIFT;s=Sheet(c,sun=(-.6,.8,.7),rays=12,colour=(214,206,190))
            for i in map(int,sys.argv[5].split(',')):png(out.replace('.png','-F%d.png'%(i+1)),s.through(q[i],tall=1048 if i in(2,) else 786))
            print(round(time.time()-t,1));sys.exit()
        s=Sheet(c,sun=(-.6,.8,.7),rays=12,colour=(214,206,190));print('lit',round(time.time()-t,1),len(s.P),flush=True)
        V_=[(3,14.8),(35,8.7),(-60,11.8),(149,9.7),(180,12),(-20,13)];png(out,np.concatenate([np.concatenate([s.view(a,size=(620,640),tall=4.8,centre=(.1,2.0,0),dist=d,pitch=-7) for a,d in V_[i:i+3]],1) for i in(0,3)],0));print(round(time.time()-t,1));sys.exit()
    rows=[]
    for k in n:
        p=MAKE[k](h);a=FACE[k][1]
        if k=='S':p.c.join(rifle(h,*RIFLE_S,(-.45,1,0))[0])
        if k=='M':p.c.join(rifle(h,*RIFLE_M,(1,0,.12))[0])
        s=Sheet(p.c,sun=(np.sin(np.radians(a-40)),.8,np.cos(np.radians(a-40))));m=(p.j['NK']+p.j['PV'])/2
        rows.append(np.concatenate([s.view(q,size=(380,640),tall=4.2,centre=(m[0],2.0,m[2])) for q in(a,a+45,a+90,a+180,a-60)],1));print(k,round(time.time()-t,1),len(s.P),flush=True)
    png(out,np.concatenate(rows,0))
