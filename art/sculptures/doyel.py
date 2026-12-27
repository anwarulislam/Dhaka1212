"""The two magpie-robins of Doyel Chattar (sculptor named only by one source:
Azizul Jalil Pasha). One bird, twice, the second turned by half a circle.

Proportions: read off nine photographs on Wikimedia Commons and fitted together
with their cameras, with the slab of the game (rim radius 3.67 m) as the scale;
no text gives a height. Notes: tmp/living-dhaka/notes/sculptures.md
Bird's own frame: the middle of its foot is the origin, it looks along +z.
"""
from clay import *
HALF=1.76      # half the distance between the birds
BACK=.29       # each stands this far behind the line through both
TURN=(1,-1)
# belly, breast, neck and head: height, front, half width, half depth
SPINE=[(.74,-1.3,.5,.27),(.60,-.66,.65,.5),(.58,0,.72,.61),(.76,.58,.70,.62),(1.18,1.06,.53,.5),(1.62,1.45,.365,.375),(1.93,1.74,.262,.275)]
A=np.radians(43.)
def wing(s):
    "s: -1 its right wing, 1 its left one"
    D=(s*np.cos(A),np.sin(A),0);q=[0,.55,1.2,2.1,3.0,3.9,4.62]
    # along the wing 0 = side of the body; the gull curve is a hump over the straight line
    return Plate((s*.42,.62,0),D,(0,0,1),q,np.array([-.12,.03,.17,.24,.2,.05,-.18])*(1 if s>0 else -1),
        [-.52,-.62,-.72,-.79,-.82,-.86,-.83],[.60,.68,.74,.62,.27,-.33,-.79],[.17,.11,.085,.075,.062,.045,.03],edge=.026,ramp=.4,bow=np.array([0,.03,.06,.07,.05,.02,0])*(1 if s>0 else -1))
B=np.radians(41.)
TAIL=Plate((0,.6,-.75),(0,np.sin(B),-np.cos(B)),(1,0,0),[0,.7,1.5,2.3,3.1,3.86,4.12],[-.07,-.42,-.47,-.36,-.19,.0,.055][:7],
    [-.5,-.47,-.46,-.475,-.505,-.535,-.545],[.5,.47,.46,.475,.505,.535,.545],[.26,.17,.11,.082,.066,.055,.05],edge=.04,ramp=.22)
HOLE=np.array([.60,.52,.63]);EYE=np.array([.222,1.965,1.85])
def bird(h=.015):
    c=Clay((-4.1,-.05,-4.25),(4.1,4.15,2.6),h)
    P=[(0,y,z) for y,z,a,b in SPINE];c.add(hull(P,(1,0,0),[a for *_,a,b in SPINE],[b for *_,b in SPINE],k=.9))
    # the foot: broad where it stands on the slab
    c.add(loft((0,-.02,0),(0,.55,.04),[(0,.625,.83,.83,.0),(.5,.69,.86,.8,.02),(1,.6,.7,.66,.05)],(-1,0,0),power=2.3),.3)
    c.add(ball((0,1.965,1.79),.262),.1);c.add(hull([(0,1.99,1.86),(0,2.1,2.08),(0,2.245,2.33)],(1,0,0),[.2,.105,.03],[.2,.095,.024],k=.8),.12)
    c.add(TAIL_shape(),.3)
    for s in(-1,1):c.add(Shape(*(lambda w:(w.lo,w.hi,w.f))(wing(s))),.2)
    for s in(-1,1):
        o=HOLE*(s,1,1);n=unit(V(s*.78,.12,.62));r=unit(np.cross(UP,n));u=np.cross(n,r);c.cut(egg(o+n*.05,(.215,.25,.17),(r,u,n)),.03)
        e=EYE*(s,1,1);n=unit(V(s*.93,.2,.3));r=unit(np.cross(UP,n));u=np.cross(n,r);c.add(egg(e,(.085,.085,.03),(r,u,n)),.012)
    # the line of the bill
    for s in(-1,1):c.push(stroke(c.settle([(s*.12,1.99,2.0),(s*.06,2.1,2.18),(s*.02,2.2,2.3)]),.016,-.012))
    # flat on the slab
    c.cut(slab((0,-.5,0),(9,.5,9),np.eye(3),0))
    n=noise(c,.055,5)*F(.0017)+noise(c,.22,6)*F(.0045);c.d-=n
    return c
def TAIL_shape():return Shape(TAIL.lo,TAIL.hi,TAIL.f)
def paint(P,N):
    """Signed distance to the edge of the white paint (inside positive, metres)
    and how dusty the dark paint is (0..1) at points of one bird."""
    x,y,z=P.T.astype(F);ax=np.abs(x);s=np.where(x<0,-1,1)
    # belly: the border hangs in the middle of the breast and rises to the tail
    # and dips where the wing begins, round the lower half of the hollow
    zz=[-1.5,-1.0,-.5,0,.45,.72,.92,1.2,1.6];b=np.interp(z,zz,[.84,.66,.52,.46,.44,.55,.70,.76,.8]);b=b+.05*np.cos(ax*7.5)*smooth(.7,1.,z)
    f=b-y
    # tail: white below, dark above and on the rim
    q,c,h,e,u=TAIL.frame(x,y,z);back=smooth(-1.0,-1.5,z);f=np.where(z<-1.0,f*(1-back)+(-h-.012)*back,f)
    dust=np.where(z<-1.0,.45*back,0)
    # wings: one long stripe behind the middle, out to the tip
    for sg in(-1,1):
        W=wing(sg);q,c,h,e,u=W.frame(x,y,z);h=h*sg;on=(x*sg>.62)&(q>.5)&(np.abs(h)<.22);a=np.interp(q,W.g,W.a);w=np.interp(q,W.g,W.b)-a
        up=h>0;m=np.interp(q,[1.8,3.4,4.62],[.24,.13,.0]);ww=np.interp(q,[1.8,2.6,3.6,4.62],[.27,.31,.27,.2])*np.where(up,1.25,1.)
        st=np.minimum(np.minimum(c-a-m,a+m+ww-c),(q-1.93-np.where(up,-.1,0)-(c-a-m)*.5)*.9);st=np.minimum(st,e+.02)
        f=np.where(on,st,f);dust=np.where(on,np.where(up,1.,.12),dust)
    # hollow and eye
    for sg in(-1,1):
        d=np.linalg.norm(P-HOLE*(sg,1,1),axis=1);f=np.maximum(f,.235-d)
        d=np.linalg.norm(P-(EYE+(.01,0,0))*(sg,1,1),axis=1);f=np.where(d<.13,np.minimum(.078-d,d-.034),f)
    return f,np.clip(dust,0,1)
def place(P,i):
    "Bird i in the frame of the slab."
    s=TURN[i];return (np.asarray(P)+(-HALF,0,-BACK))*(s,1,s)

# ---- for build.py -----------------------------------------------------------
NAME='doyel'
TRIS=40000
def pieces(h=.02):
    c=bird(h);yield dict(clay=c,tris=TRIS//2,weight=lambda P,N:weight(P,N),factor=.006,copies=[lambda P:place(P,0),lambda P:place(P,1)],turns=TURN)
def weight(P,N):
    "1 where the points must stay dense: along the paint, at the eyes and the bill."
    f,_=paint(P,N);w=.75*np.exp(-(f/.05)**2)
    for s in(-1,1):w=np.maximum(w,np.exp(-(np.linalg.norm(P-EYE*(s,1,1),axis=1)/.12)**4))
    return np.maximum(w,.8*smooth(1.95,2.1,P[:,2]))
def scene(h=.06):
    "Both birds and their slab, coarse: what takes the light from what."
    one=bird(h);c=Clay((-5.8,-.4,-4.7),(5.8,4.3,4.7),h);X,Y,Z=np.meshgrid(*c.ax,indexing='ij');P=np.stack([X,Y,Z],-1).reshape(-1,3);d=np.full(len(P),9.)
    for t in TURN:
        q=P*(t,1,t)+(HALF,0,BACK);lo=one.i0*one.h;hi=lo+(one.n-1)*one.h;out=np.linalg.norm(np.maximum(np.maximum(lo-q,q-hi),0),axis=1);d=np.minimum(d,np.where(out>0,out+.05,one.at(q)))
    r=np.hypot(P[:,0],P[:,2]);d=np.minimum(d,np.maximum(P[:,1],(r-3.05)+np.minimum(P[:,1],0)*.9));c.d=d.reshape(c.d.shape).astype(F);return c
def finish(P,N,see,copy,hollow):
    """Vertex colour (linear) is only the shade and the dirt; the two paints are
    mixed in the game from uv: x distance to the edge of the white in metres
    (.5 = the edge), y dust on the dark paint."""
    t=TURN[copy];q=P*(t,1,t)+(HALF,0,BACK);f,dust=paint(q,N);g=np.random.default_rng(3+copy)
    s=(.34+.66*see)*(1-.30*np.clip((.9-hollow)/.6,0,1));low=np.exp(-np.maximum(P[:,1],0)/.16);tint=np.stack([s*(1-.10*low),s*(1-.14*low),s*(1-.26*low)],1)
    return np.clip(tint,0,1),np.stack([np.clip(.5+f,0,1),dust],1)
def shell():
    """The plain birds: strips laid along the paint, so that few triangles keep
    the pattern that everybody knows them by."""
    c=bird(.04);body=Clay(c.i0*c.h,(c.i0+c.n-1)*c.h,c.h);body.add(hull([(0,y,z) for y,z,a,b in SPINE],(1,0,0),[a for *_,a,b in SPINE],[b for *_,b in SPINE],k=.9));body.add(loft((0,-.02,0),(0,.55,.04),[(0,.625,.83,.83,.0),(.5,.69,.86,.8,.02),(1,.6,.7,.66,.05)],(-1,0,0),power=2.3),.3);body.add(ball((0,1.965,1.79),.262),.1)
    white,dark,grey,dim=(.60,.585,.54),(.028,.028,.030),(.30,.295,.28),(.105,.10,.092);T=[]
    def quad(a,b,c,d,col,s=1):face(a,b,c,col,s);face(a,c,d,col,s)
    def face(a,b,c,col,s=1):T.append((a,b,c,col) if s>0 else (a,c,b,col))   # s: seen from outside on both halves
    def side(y,z):
        a,b=0.,1.3
        for _ in range(16):
            m=(a+b)/2
            if body.at([(m,y,z)])[0]<0:a=m
            else:b=m
        return a
    # The head leans out over nothing, so every height is looked at.
    def ends(z):
        ys=np.linspace(0,2.6,521);k=np.nonzero(body.at(np.stack([0*ys,ys,0*ys+z],1))<0)[0];return ys[k[0]],ys[k[-1]]
    rows=[]
    for z in(-1.45,-.95,-.45,.1,.6,.98,1.3,1.62,1.9):
        l,t=ends(z);bb=float(np.interp(z,[-1.5,-1.0,-.5,0,.45,.72,.92,1.2,1.6],[.84,.66,.52,.46,.44,.55,.70,.76,.8]));e=min(max(bb,l+.02),t-.05);ys=[l+.01,l+(e-l)*.45,e,e+(t-e)*.5,e+(t-e)*.85,t]
        rows.append([(0 if i==5 or i==0 and l>.04 else side(y,z),y,z) for i,y in enumerate(ys)])   # closed under the neck, open on the slab
    tip=(0,2.245,2.33)
    for s in(-1,1):
        m=lambda p:(p[0]*s,p[1],p[2])
        for r0,r1 in zip(rows,rows[1:]):
            for i in range(5):quad(*[m(p) for p in(r0[i],r1[i],r1[i+1],r0[i+1])],white if i<2 and r1[0][2]<1.35 else dark,-s)
        for i in range(5):face(m(rows[-1][i]),tip,m(rows[-1][i+1]),dark,-s)
        W=wing(s);at=lambda q,c:tuple(W.O+W.D*q+W.W*c+W.N*(np.interp(q,W.g,W.n)+np.interp(q,W.g,W.bow)*.6));Q=[.35,1.0,1.95,2.8,3.7,4.6];cut=[]
        for q in Q:
            a,b=np.interp(q,W.g,W.a),np.interp(q,W.g,W.b);k=np.interp(q,[1.8,3.4,4.62],[.24,.13,.0]);w=np.interp(q,[1.8,2.6,3.6,4.62],[.29,.33,.29,.2]);cut.append([a,min(a+k,b),min(a+k+w,b),b])
        for i in range(5):
            for j in range(3):
                quad(at(Q[i],cut[i][j]),at(Q[i+1],cut[i+1][j]),at(Q[i+1],cut[i+1][j+1]),at(Q[i],cut[i][j+1]),grey if j==1 and i>=2 else dim if s>0 else dark)
    for up in(-1,1):
        Q=[.25,1.0,1.8,2.6,3.4,4.1];at=lambda q,c:tuple(TAIL.O+TAIL.D*q+TAIL.W*c+TAIL.N*(np.interp(q,TAIL.g,TAIL.n)+up*np.interp(q,TAIL.g,TAIL.t)))
        for q,r in zip(Q,Q[1:]):quad(at(q,np.interp(q,TAIL.g,TAIL.a)),at(r,np.interp(r,TAIL.g,TAIL.a)),at(r,np.interp(r,TAIL.g,TAIL.b)),at(q,np.interp(q,TAIL.g,TAIL.b)),white if up*TAIL.N[1]<0 else dim)
    return [(tuple(place(a,i)),tuple(place(b,i)),tuple(place(c_,i)),col) for i in(0,1) for a,b,c_,col in T]

if __name__=='__main__':
    import sys
    c=bird(.03);s=Sheet(c,rays=14);f,d=paint(s.P,s.N);t=np.where(f>0,1.,.17+.22*d);s.lum=s.lum*t
    s.strip(sys.argv[1],[0,40,90,150,-30],size=(420,300),tall=4.6,centre=(0,1.9,-.8))
