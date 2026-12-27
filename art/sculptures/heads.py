"""One head for everybody, changed by hair, jaw, mouth and the way it looks.
Deliberately general: planes of a face as a mason sees them, nobody's portrait."""
from clay import *

class Head:
    """o: middle of the head, az: where it looks (0 = +z, 90 = +x), pitch: chin
    up, roll: towards the left shoulder, all degrees. u: height of the head."""
    def __init__(s,o,u,az,pitch=0,roll=0,h=.0065,neck=None):
        a,b,c=np.radians([az,pitch,roll]);f=V(np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b));l=unit(np.cross((0,1,0),f));up=np.cross(f,l)
        l,up=l*np.cos(c)-up*np.sin(c),up*np.cos(c)+l*np.sin(c)
        s.o=np.asarray(o,float);s.u=u;s.A=np.array([l,up,f]);r=.78*u;lo=s.o-r;hi=s.o+r
        if neck is not None:lo=np.minimum(lo,np.asarray(neck)-.22*u);hi=np.maximum(hi,np.asarray(neck)+.22*u)
        s.c=Clay(lo,hi,h);s.flat=0.;s.neck=None if neck is None else np.asarray(neck,float)
    def p(s,x,y,z):return s.o+s.u*(s.A.T@V(x,y,z))
    def egg(s,c,r,tilt=0):
        A=s.A
        if tilt:t=np.radians(tilt);A=np.array([A[0],A[1]*np.cos(t)+A[2]*np.sin(t),A[2]*np.cos(t)-A[1]*np.sin(t)])
        return egg(s.p(*c),V(*r)*s.u,A)
    def ball(s,c,r):return ball(s.p(*c),r*s.u)
    def tube(s,P,R,**k):return tube([s.p(*q) for q in P],[r*s.u for r in R],**k)
    def line(s,P,r,a,ends=.3,settle=True):
        q=np.array([s.p(*x) for x in P]);q=s.c.settle(q) if settle else q
        s.c.push(stroke(q,r*s.u,a*s.u,ends=ends))
    def face(s,jaw=1.,mouth=0.,woman=False,cheek=1.,nose=1.,brow=1.,age=0.,moustache=False,neck_r=.25):
        c=s.c;u=s.u;w=.94 if woman else 1.;m=mouth
        # flat 0..1: a shorter back of the head
        q=s.flat;c.add(s.egg((0,.16,-.07+.035*q),(.342*w,.345,.425-.04*q)));c.add(s.egg((0,-.1,.075),(.262*w,.385,.295)),.09*u)
        for k in(-1,1):
            c.add(s.tube([(k*.205*jaw*w,-.2,.0),(k*.13*jaw*w,-.36,.15),(k*.035,-.42-.05*m,.255)],[.07,.066*jaw,.066]),.1*u)
            c.add(s.egg((k*.168*w,-.05,.235),(.098,.066*cheek,.096)),.07*u);c.cut(s.egg((k*.352*w,.1,.2),(.06,.13,.12)),.05*u)
        if woman:
            for k in(-1,1):c.add(s.egg((k*.125,-.165,.225),(.095,.125,.095)),.08*u)
        c.add(s.ball((0,-.412-.055*m,.272),.07*(1 if not woman else .85)),.05*u)
        c.add(s.egg((0,-.225-.02*m,.285),(.128,.1,.086)),.06*u)
        b=.034*brow*(.55 if woman else 1);c.add(s.tube([(-.205*w,.075,.262),(-.105,.112,.34),(0,.092,.35),(.105,.112,.34),(.205*w,.075,.262)],[b*.8,b,b*.9,b,b*.8]),.045*u)
        for k in(-1,1):
            c.cut(s.egg((k*.116,.026,.392),(.08,.044,.062)),.05*u)
            c.add(s.egg((k*.114,.02,.3),(.066,.05,.057)),.008*u)
            c.add(s.tube([(k*.046,.03,.347),(k*.085,.058,.362),(k*.13,.058,.353),(k*.185,.022,.303)],[.012,.0155,.0155,.012]),.01*u)
            c.add(s.tube([(k*.052,.008,.342),(k*.115,-.02,.342),(k*.178,.01,.305)],[.01,.012,.01]),.014*u)
            c.cut(s.ball((k*.112,.018,.375),.0245),.008*u)
        n=nose;c.add(s.tube([(0,.09,.335),(0,.0,.378),(0,-.088,.43*n+.0)],[.03,.0335,.043]),.036*u);c.add(s.ball((0,-.098,.43*n),.0435),.02*u)
        for k in(-1,1):c.add(s.ball((k*.045,-.113,.386),.031),.02*u);c.cut(s.ball((k*.023,-.138,.405),.0125),.01*u)
        # mouth
        d=.055*m;c.add(s.tube([(-.088,-.224,.328),(-.032,-.203,.38),(0,-.21,.384),(.032,-.203,.38),(.088,-.224,.328)],[.011,.019,.0185,.019,.011]),.016*u)
        c.add(s.tube([(-.08,-.234-d*.7,.33),(0,-.262-d,.374),(.08,-.234-d*.7,.33)],[.011,.0255,.011]),.018*u)
        if m>.05:c.cut(s.egg((0,-.236-d*.45,.385),(.064,.012+.034*m,.075)),.012*u)
        else:c.cut(s.tube([(-.092,-.231,.348),(0,-.233,.4),(.092,-.231,.348)],[.007,.011,.007]),.012*u)
        c.push(stroke([s.p(-.06,-.305-d,.352),s.p(0,-.312-d,.36),s.p(.06,-.305-d,.352)],.022*u,-.014*u))
        for k in(-1,1):
            c.push(stroke(c.settle([s.p(k*.07,-.12,.38),s.p(k*.125,-.21,.33),s.p(k*.12,-.28,.3)]),.016*u,-((.005 if woman else .012)+.012*age)*u))
            if age:c.push(stroke(c.settle([s.p(k*.06,-.035,.35),s.p(k*.13,-.06,.33)]),.013*u,-.01*age*u))
        if moustache:c.add(s.tube([(-.112,-.212,.322),(-.045,-.168,.398),(0,-.176,.405),(.045,-.168,.398),(.112,-.212,.322)],[.014,.031,.025,.031,.014]),.008*u)
        # ears
        for k in(-1,1):
            c.add(s.egg((k*.338*w,.0,-.035),(.03,.1,.062),-14),.02*u);c.cut(s.egg((k*.372*w,.01,-.022),(.022,.062,.034),-14),.01*u)
        if s.neck is not None:
            q=s.p(0,-.2,-.1);r=neck_r*(.86 if woman else 1)*u;c.add(tube([q,mix(q,s.neck,.55),s.neck-UP*.02*u],[r*.98,r*.95,r*1.12],k=.8),.07*u)
            for k in(-1,1):
                e=mix(s.neck,s.o,.06)+s.A[2]*.2*u+s.A[0]*k*.03*u;c.push(stroke(c.settle([s.p(k*.25,-.25,-.04),mix(s.p(k*.2,-.36,.02),e,.5),e]),.05*u,.028*u,ends=.25))
            if not woman:c.add(ball(mix(s.p(0,-.42,.12),s.neck+s.A[2]*.2*u,.45),.04*u),.05*u)
    def hair(s,kind='side',part=1,seed=1,volume=1.,ears=True,comb=1.):
        """kind: side (parted, part=1 on the left), back, wavy, long, tied,
        cap (short and close, combed over from `part`), mane (over the ears down
        to the jaw). comb: how deep the strands are cut."""
        c=s.c;u=s.u;g=np.random.default_rng(seed);v=volume;H=Clay(s.o-.8*u,s.o+.8*u,c.h);ph=g.uniform(0,6.28,6)
        big=.018*v;H.add(s.egg((0,.20,-.105+.03*s.flat),(.366+big,.362+big*1.3,.452+big-.045*s.flat)) if kind!='tied' else s.egg((0,.17,-.10),(.352+.03*v,.350+.02*v,.430+.02*v)))
        if kind=='tied':
            for k in(-1,1):H.add(s.egg((k*.27,.02,-.10),(.075+.035*v,.24,.26)),.10*u)
        if kind=='side':
            H.add(s.egg((-.10*part,.405,.155),(.215,.105*v,.165)),.09*u);H.add(s.egg((-.235*part,.30,.17),(.105,.12*v,.125)),.07*u);H.add(s.egg((.21*part,.34,.08),(.12,.10*v,.2)),.06*u)
        if kind=='back':H.add(s.egg((0,.41,.10),(.25,.105*v,.22)),.09*u);H.add(s.egg((0,.1,-.44+.06*s.flat),(.22,.2,.1)),.08*u)
        if kind=='wavy':
            for i in range(44):
                a=g.uniform(0,6.28);t=g.uniform(.05,1.3);d=V(np.sin(t)*np.cos(a),np.cos(t),np.sin(t)*np.sin(a)-.1);H.add(s.ball(tuple(d*V(.345,.36,.44-.05*s.flat)+V(0,.19,-.09+.035*s.flat)),g.uniform(.05,.085)*v),.025*u)
        if kind=='cap':H.add(s.egg((.03*part*-1,.36,.12),(.25,.13*v,.20)),.12*u)
        if kind=='mane':
            H.add(s.egg((0,.37,.10),(.27,.125*v,.21)),.12*u);H.add(s.tube([(0,.12,-.30),(0,-.18,-.30),(0,-.46,-.27)],[.24,.225,.19],wide=s.A[0],flat=1.42),.12*u)
            for k in(-1,1):H.add(s.tube([(k*.30,.22,.05),(k*.335,.02,-.03),(k*.325,-.20,-.08),(k*.29,-.40,-.11)],[.10,.085,.085,.075]),.09*u)
        if kind=='long':
            for k in(-1,1):H.add(s.tube([(k*.27,.25,.05),(k*.33,.0,-.05),(k*.31,-.24,-.12),(k*.25,-.44,-.14)],[.115,.1,.11,.075]),.07*u)
            H.add(s.tube([(0,.1,-.36),(0,-.2,-.37),(0,-.45,-.32)],[.2,.2,.13],wide=s.A[0],flat=1.35),.1*u)
        if kind=='tied':H.add(s.egg((0,.02,-.40),(.17,.16,.12)),.08*u)
        # strands: grooves that run the way the comb went
        oo,AA=s.o.astype(F),s.A.astype(F)
        def strands(X,Y,Z):
            x,y,z=X-oo[0],Y-oo[1],Z-oo[2];l,m,n=((x*q[0]+y*q[1]+z*q[2])/F(u) for q in AA)
            if kind=='side':
                w=(l-F(.17*part))*F(-part);t=n*58+np.sin(w*9+ph[0])*1.4+np.abs(w)*6;q=np.sin(t+ph[1])+.55*np.sin(t*1.9+ph[2]+w*7);rear=smooth(-.16,-.34,n);t=l*40+np.sin(m*7+ph[3])*1.2;q=q*(1-rear)+(np.sin(t)+.5*np.sin(t*2.2+ph[4]))*rear;q=q-3.2*np.exp(-(w/.028)**2)*(m>.3)
            elif kind=='cap':
                rear=smooth(-.10,-.30,n);t=n*52+l*F(9*part)+np.sin(l*7+ph[0])*1.2;q=np.sin(t+ph[1])+.5*np.sin(t*1.9+ph[2]);t=l*44+np.sin(m*7+ph[3])*1.2;q=q*(1-rear)+(np.sin(t)+.5*np.sin(t*2.2+ph[4]))*rear
            elif kind=='mane':
                # down all round the head, but swept to both sides over the forehead
                t=np.arctan2(l,-n-F(.05))*15+1.5*np.sin(m*9+ph[0]+l*5);q=np.sin(t+ph[1])+.5*np.sin(t*2.1+ph[2]);g=smooth(-.06,.20,n)*smooth(.10,.32,m);t=m*46-np.abs(l+.05)*30+ph[3];q=q*(1-g)+(np.sin(t)+.4*np.sin(t*2.1+ph[4])-1.6*np.exp(-((l+.05)/.03)**2))*g
            elif kind=='wavy':q=np.sin(l*31+ph[0]+2.2*np.sin(n*13+ph[1]))+np.sin(m*27+ph[2]+2*np.sin(n*15+l*9))*.8
            else:
                t=np.arctan2(l,m+.12)*(17 if kind!='tied' else 21)+np.sin(n*8+ph[3])*(1.5 if kind!='tied' else .6);q=np.sin(t+ph[1])+.5*np.sin(t*2.1+ph[2])
                if kind=='tied':q=q*.7-3.*np.exp(-(l/.022)**2)*(m>.2)
            return q*F(.0125*u*comb)
        H.push(Shape(s.o-.75*u,s.o+.75*u,strands))
        # the hairline: level over the forehead, a corner at the temple, then
        # down in front of the ear and round it to the nape
        o,A=s.o.astype(F),s.A.astype(F);high=dict(tied=.30,mane=.285,cap=.30).get(kind,.315)
        def keep(X,Y,Z):
            x,y,z=X-o[0],Y-o[1],Z-o[2];l,m,n=((x*q[0]+y*q[1]+z*q[2])/F(u) for q in A)
            top=m-F(high)+(F(.36)-n)*F(.16)+l*l*F(.9)+F(.012)*np.sin(l*34+ph[4])+F(.010)*np.sin(l*71+ph[5]);side=F(.085)-n-np.maximum(-.02-m,0)*F(1.2)
            k=-smin(-top,-side,F(.10))
            if kind not in('long','mane'):
                nape=m-(F(-.235)+np.clip(n+.12,0,.3)*F(.75));k=smin(k,nape,F(.05))
            if ears and kind not in('long','mane'):
                e=np.sqrt((n+.02)**2+((m+.02)*F(.72))**2)-F(.088);k=smin(k,np.where(np.abs(l)>.2,e,F(1)),F(.03))
            return k*F(u)
        H.cut(Shape(s.o-u,s.o+u,keep),.055*u)
        c.join(H,.012*u);return H
