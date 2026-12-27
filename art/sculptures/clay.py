"""Clay for the three campus sculptures: shapes are kept as signed distances on
a grid, so an arm grows out of a shoulder and a fold out of a sleeve the way
they do in wet cement. Needs numpy only (Blender's own Python has it).

Axes as in the game: x right, y up, z to the front. Metres.
"""
import numpy as np
F=np.float32
V=lambda *a:np.array(a,float)
UP=V(0,1,0)
def unit(v):
    v=np.asarray(v,float);n=np.linalg.norm(v)
    return v/n if n>1e-9 else v
def mix(a,b,t):return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def across(v,axis):
    "The part of v at right angles to axis, as a direction."
    v=np.asarray(v,float);axis=unit(axis)
    return unit(v-axis*(v@axis))
def smooth(a,b,x):
    t=np.clip((x-a)/(b-a),0,1)
    return t*t*(3-2*t)

def smin(a,b,k):
    if np.isscalar(k) and k<=0:return np.minimum(a,b)
    h=np.maximum(k-np.abs(a-b),0)/k
    return np.minimum(a,b)-h*h*k*.25

class Shape:
    """A distance function and the box in which it matters."""
    def __init__(s,lo,hi,f):s.lo,s.hi,s.f=np.asarray(lo,float),np.asarray(hi,float),f

class Clay:
    """A block of the common lattice. Blocks with the same step fit together."""
    def __init__(s,lo,hi,h,empty=.5):
        s.h=h;s.i0=np.floor(np.asarray(lo)/h).astype(int);n=np.ceil(np.asarray(hi)/h).astype(int)-s.i0+1
        s.n=n;s.d=np.full(tuple(n),empty,F)
        s.ax=[((np.arange(n[i])+s.i0[i])*h).astype(F) for i in range(3)]
    def cut_box(s,lo,hi,pad):
        a=np.clip(np.floor((np.asarray(lo)-pad)/s.h).astype(int)-s.i0,0,s.n);b=np.clip(np.ceil((np.asarray(hi)+pad)/s.h).astype(int)-s.i0+1,0,s.n)
        if (b<=a).any():return None,None
        sl=tuple(slice(a[i],b[i]) for i in range(3))
        return sl,(s.ax[0][sl[0]][:,None,None],s.ax[1][sl[1]][None,:,None],s.ax[2][sl[2]][None,None,:])
    def field(s,shape,p,k):
        """The shape on a part of the lattice: every fourth point first, then
        only what lies near its surface, the rest is filled in between."""
        x,y,z=(a.ravel() for a in p);n=(len(x),len(y),len(z))
        if min(n)<14:return shape.f(*p).astype(F)*np.ones(n,F)
        c=[np.unique(np.append(np.arange(0,m,4),m-1)) for m in n];g=shape.f(x[c[0]][:,None,None],y[c[1]][None,:,None],z[c[2]][None,None,:]).astype(F)
        g=g*np.ones([len(q) for q in c],F)
        for i in range(3):
            t=np.arange(n[i]);j=np.clip(np.searchsorted(c[i],t,'right')-1,0,len(c[i])-2);w=((t-c[i][j])/(c[i][j+1]-c[i][j])).astype(F);sh=[1,1,1];sh[i]=-1;w=w.reshape(sh);g=np.take(g,j,i)*(1-w)+np.take(g,j+1,i)*w
        near=np.abs(g)<k+6.5*s.h
        if near.mean()>.7:return shape.f(*p).astype(F)*np.ones(n,F)
        i=np.nonzero(near)
        if len(i[0]):g[i]=shape.f(x[i[0]],y[i[1]],z[i[2]]).astype(F)
        return g
    def add(s,shape,k=0.):
        sl,p=s.cut_box(shape.lo,shape.hi,max(k,.0)+3*s.h)
        if sl:s.d[sl]=smin(s.d[sl],s.field(shape,p,k),k)
        return s
    def cut(s,shape,k=0.):
        sl,p=s.cut_box(shape.lo,shape.hi,max(k,.0)+3*s.h)
        if sl:s.d[sl]=-smin(-s.d[sl],s.field(shape,p,k),k)
        return s
    def push(s,shape):
        "Raise (or sink) the surface by shape.f metres."
        sl,p=s.cut_box(shape.lo,shape.hi,0)
        if sl:s.d[sl]-=shape.f(*p).astype(F)
        return s
    def join(s,o,k=0.,near=None,r=.2):
        "Another block of the same lattice; k only round the point `near` when given."
        a=np.maximum(s.i0,o.i0);b=np.minimum(s.i0+s.n,o.i0+o.n)
        if (b<=a).any():return s
        A=tuple(slice(a[i]-s.i0[i],b[i]-s.i0[i]) for i in range(3));B=tuple(slice(a[i]-o.i0[i],b[i]-o.i0[i]) for i in range(3))
        if near is not None and k>0:
            x,y,z=(s.ax[0][A[0]][:,None,None],s.ax[1][A[1]][None,:,None],s.ax[2][A[2]][None,None,:])
            q=(x-F(near[0]))**2+(y-F(near[1]))**2+(z-F(near[2]))**2
            k=F(k)*np.exp(-q/F(r*r))+F(1e-4)
        s.d[A]=smin(s.d[A],o.d[B],k)
        return s
    def at(s,p):
        "Distance at points (n,3), linear between the lattice."
        q=np.asarray(p)/s.h-s.i0;q=np.clip(q,0,s.n-1.001);i=q.astype(int);f=(q-i).astype(F)
        i=np.minimum(i,s.n-2);d=s.d;x,y,z=i.T;u,v,w=f.T
        a=d[x,y,z]*(1-u)+d[x+1,y,z]*u;b=d[x,y+1,z]*(1-u)+d[x+1,y+1,z]*u
        c=d[x,y,z+1]*(1-u)+d[x+1,y,z+1]*u;e=d[x,y+1,z+1]*(1-u)+d[x+1,y+1,z+1]*u
        return (a*(1-v)+b*v)*(1-w)+(c*(1-v)+e*v)*w
    def slope(s,p,e=None):
        e=e or s.h;p=np.asarray(p,float);g=np.empty_like(p)
        for i in range(3):
            q=p.copy();q[:,i]+=e;r=p.copy();r[:,i]-=e;g[:,i]=s.at(q)-s.at(r)
        return g/np.maximum(np.linalg.norm(g,axis=1,keepdims=True),1e-9)
    def settle(s,p,steps=8):
        "Move points onto the surface, so a stroke may be given roughly."
        p=np.array(p,float).reshape(-1,3)
        for _ in range(steps):p-=np.clip(s.at(p),-.08,.08)[:,None]*s.slope(p)
        return p

# ---- shapes -----------------------------------------------------------------
def ball(c,r):
    c=np.asarray(c,float)
    return Shape(c-r,c+r,lambda X,Y,Z:np.sqrt((X-F(c[0]))**2+(Y-F(c[1]))**2+(Z-F(c[2]))**2)-F(r))

def egg(c,r,axes=None):
    """Ellipsoid. axes: three directions as rows."""
    c=np.asarray(c,float);r=np.asarray(r,float);A=np.eye(3) if axes is None else np.array([unit(a) for a in axes])
    e=np.sqrt(((A*r[:,None])**2).sum(0))
    def f(X,Y,Z):
        x,y,z=X-F(c[0]),Y-F(c[1]),Z-F(c[2]);k0=k1=0
        for a,q in zip(A.astype(F),r.astype(F)):
            t=x*a[0]+y*a[1]+z*a[2];k0=k0+(t/q)**2;k1=k1+(t/(q*q))**2
        k0=np.sqrt(k0);k1=np.sqrt(k1)
        return k0*(k0-1)/np.maximum(k1,F(1e-6))
    return Shape(c-e,c+e,f)

def tube(P,R,wide=None,flat=1.,front=(0,0,1),fold=None,k=.12,open_end=False,pad=.0):
    """A limb or a sleeve along the points P with radii R. `wide`,`flat`: flat
    times broader in that direction. fold(s,a): metres to add at the place s
    (0 at the first point, 1 at the second) and the angle a from the front.
    open_end: cut off square like a hem."""
    P=np.asarray(P,float);R=np.asarray(R,float);n=len(P);m=max(R)*max(flat,1)+pad
    w=None if wide is None else unit(wide)
    def f(X,Y,Z):
        out=None;S=None;T=None
        for i in range(n-1):
            a,b=P[i],P[i+1];ab=b-a;L2=ab@ab;L=L2**.5
            t0=((X-F(a[0]))*F(ab[0])+(Y-F(a[1]))*F(ab[1])+(Z-F(a[2]))*F(ab[2]))/F(L2);t=np.clip(t0,0,1)
            ox=X-F(a[0])-t*F(ab[0]);oy=Y-F(a[1])-t*F(ab[1]);oz=Z-F(a[2])-t*F(ab[2])
            if w is not None and flat!=1:
                ww=across(w,ab).astype(F);q=(ox*ww[0]+oy*ww[1]+oz*ww[2])*F(1-1/flat);ox=ox-ww[0]*q;oy=oy-ww[1]*q;oz=oz-ww[2]*q
            d=np.sqrt(ox*ox+oy*oy+oz*oz)-(F(R[i])+F(R[i+1]-R[i])*t)
            if fold is not None:
                fr=across(front,ab);sd=np.cross(ab/L,fr)
                an=np.arctan2(ox*F(sd[0])+oy*F(sd[1])+oz*F(sd[2]),ox*F(fr[0])+oy*F(fr[1])+oz*F(fr[2]))
            if open_end and i==n-2:d=np.maximum(d,(t0-1)*F(L))
            if out is None:
                out=d
                if fold is not None:S=t+i;T=an
            else:
                if fold is not None:
                    c=d<out;S=np.where(c,t+i,S);T=np.where(c,an,T)
                out=smin(out,d,F(k*min(R[i],R[i+1]))) if k>0 else np.minimum(out,d)
        if fold is not None:out=out-fold(S,T).astype(F)
        return out
    return Shape(P.min(0)-m,P.max(0)+m,f)

def loft(A,B,rows,right0,right1=None,bend=(0,0,0),fold=None,caps=(False,False),pad=.0,power=2.2):
    """A body between the points A (v=0) and B (v=1): rows of
    (v, half width, depth in front, depth behind, shift to the front).
    right0,right1: direction of its right hand at A and B, so it can twist.
    fold(v,a): metres to add; a=0 in front, growing to the left hand."""
    A=np.asarray(A,float);B=np.asarray(B,float);ax=B-A;L=np.linalg.norm(ax);up=ax/L;T=np.array(rows,float)
    r0=across(right0,up);r1=across(right0 if right1 is None else right1,up);bend=np.asarray(bend,float)
    m=T[:,1:4].max()+abs(T[:,4]).max()+np.linalg.norm(bend)+pad
    v0,v1=T[0,0],T[-1,0];lo=np.minimum(A+ax*v0,A+ax*v1)-m;hi=np.maximum(A+ax*v0,A+ax*v1)+m
    tab=np.linspace(v0,v1,65);S=[np.interp(tab,T[:,0],T[:,i]) for i in range(1,5)]
    # soften the corners of the rows
    for q in S:
        for _ in range(3):q[1:-1]=(q[:-2]+2*q[1:-1]+q[2:])/4
    def f(X,Y,Z):
        x,y,z=X-F(A[0]),Y-F(A[1]),Z-F(A[2])
        vv=(x*F(up[0])+y*F(up[1])+z*F(up[2]))/F(L);v=np.clip(vv,v0,v1)
        g=lambda q:np.interp(v,tab,q).astype(F)
        b=(4*v*(1-v))
        px=x-vv*F(ax[0])-b*F(bend[0]);py=y-vv*F(ax[1])-b*F(bend[1]);pz=z-vv*F(ax[2])-b*F(bend[2])
        t=np.clip(v,0,1);rx,ry,rz=(F(r0[i])*(1-t)+F(r1[i])*t for i in range(3));n=np.sqrt(rx*rx+ry*ry+rz*rz)+F(1e-6);rx,ry,rz=rx/n,ry/n,rz/n
        # front = up x right: the right hand of a figure that faces +z is at -x
        fx=F(up[1])*rz-F(up[2])*ry;fy=F(up[2])*rx-F(up[0])*rz;fz=F(up[0])*ry-F(up[1])*rx
        u=px*rx+py*ry+pz*rz;w=px*fx+py*fy+pz*fz-g(S[3])
        ru=g(S[0]);rw=np.where(w>0,g(S[1]),g(S[2]))
        if fold is not None:
            q=fold(v,np.arctan2(-u,w)).astype(F);ru=ru+q;rw=rw+q
        a,c=np.abs(u)/ru,np.abs(w)/rw
        k0=(a**F(power)+c**F(power))**F(1/power);k1=np.sqrt((a/ru)**2+(c/rw)**2)/np.maximum(np.sqrt(a*a+c*c),F(1e-6))
        d=(k0-1)/np.maximum(k1,F(1e-6))*F(.96)
        over=np.maximum(vv-F(v1),0)*F(L);under=np.maximum(F(v0)-vv,0)*F(L)
        end=np.maximum(over,under)
        if caps[0] or caps[1]:
            flat=np.maximum((vv-F(v1))*F(L) if caps[1] else F(-9),(F(v0)-vv)*F(L) if caps[0] else F(-9))
            return np.maximum(np.where(end>0,np.sqrt(np.maximum(d,0)**2+end**2),d),flat)
        return np.where(end>0,np.sqrt(np.maximum(d,-rw*F(.0))**2+end**2)+np.minimum(d,0),d)
    return Shape(lo,hi,f)

def slab(c,half,axes,r=.01):
    "Box with round edges."
    c=np.asarray(c,float);H=np.asarray(half,float);A=np.array([unit(a) for a in axes]);e=(np.abs(A)*H[:,None]).sum(0)+r
    def f(X,Y,Z):
        x,y,z=X-F(c[0]),Y-F(c[1]),Z-F(c[2]);out=0;ins=None
        for a,h in zip(A.astype(F),H):
            q=np.abs(x*a[0]+y*a[1]+z*a[2])-F(h-r);out=out+np.maximum(q,0)**2;ins=q if ins is None else np.maximum(ins,q)
        return np.sqrt(out)+np.minimum(ins,0)-F(r)
    return Shape(c-e,c+e,f)

def half(point,normal,shape):
    "The part of a shape behind a plane."
    p=np.asarray(point,float);n=unit(normal)
    return Shape(shape.lo,shape.hi,lambda X,Y,Z:np.maximum(shape.f(X,Y,Z),(X-F(p[0]))*F(n[0])+(Y-F(p[1]))*F(n[1])+(Z-F(p[2]))*F(n[2])))

def without(shape,other,k=0.):
    return Shape(shape.lo,shape.hi,lambda X,Y,Z:-smin(-shape.f(X,Y,Z),other.f(X,Y,Z),k))

def stroke(P,r,a,ends=.35):
    """A ridge (a>0) or a groove (a<0) of height a and half width r along the
    points P, running out softly at both ends."""
    P=np.asarray(P,float).reshape(-1,3);n=len(P);r=np.broadcast_to(np.asarray(r,float),(n,));m=r.max()*2.2
    seg=np.linalg.norm(np.diff(P,axis=0),axis=1);cum=np.concatenate([[0],np.cumsum(seg)])/max(seg.sum(),1e-9)
    def f(X,Y,Z):
        best=None
        for i in range(n-1):
            p,q=P[i],P[i+1];ab=q-p;L2=max(ab@ab,1e-12)
            t=np.clip(((X-F(p[0]))*F(ab[0])+(Y-F(p[1]))*F(ab[1])+(Z-F(p[2]))*F(ab[2]))/F(L2),0,1)
            d=(X-F(p[0])-t*F(ab[0]))**2+(Y-F(p[1])-t*F(ab[1]))**2+(Z-F(p[2])-t*F(ab[2]))**2
            rr=F(r[i])+F(r[i+1]-r[i])*t;g=np.exp(-d/(rr*rr))
            if ends:
                s=F(cum[i])+F(cum[i+1]-cum[i])*t;g=g*np.clip(np.minimum(s,1-s)/F(ends),0,1)**F(.5)
            best=g if best is None else np.maximum(best,g)
        return best*F(a)
    return Shape(P.min(0)-m,P.max(0)+m,f)

def noise(clay,size,seed,stretch=(1,1,1)):
    "Soft lumps of about `size` metres over the whole block, about -1..1."
    g=np.random.default_rng(seed);out=None;N=[]
    for i in range(3):
        c=size*stretch[i];q=clay.ax[i]/c;lo=int(np.floor(q[0]))-1;k=int(np.ceil(q[-1]))-lo+3;t=q-lo;j=t.astype(int);u=t-j;u=u*u*(3-2*u)
        N.append((k,j,u.astype(F)))
    a=g.standard_normal((N[0][0],N[1][0],N[2][0])).astype(F)
    a=a[N[0][1]]*(1-N[0][2][:,None,None])+a[N[0][1]+1]*N[0][2][:,None,None]
    a=a[:,N[1][1]]*(1-N[1][2][None,:,None])+a[:,N[1][1]+1]*N[1][2][None,:,None]
    a=a[:,:,N[2][1]]*(1-N[2][2][None,None,:])+a[:,:,N[2][1]+1]*N[2][2][None,None,:]
    return a*F(1.25)

# ---- surface ----------------------------------------------------------------
def skin(clay,level=0.):
    """Surface nets: one point per cell that the surface crosses, four-sided
    faces between them. Returns points (n,3) and faces (m,4)."""
    d=clay.d-F(level);s=d<0;n=np.array(d.shape)
    c=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    cut=lambda q:s[q[0]:n[0]-1+q[0],q[1]:n[1]-1+q[1],q[2]:n[2]-1+q[2]]
    cnt=sum(cut(q).astype(np.int8) for q in c);I=np.argwhere((cnt>0)&(cnt<8))
    val={q:d[I[:,0]+q[0],I[:,1]+q[1],I[:,2]+q[2]] for q in c}
    acc=np.zeros((len(I),3),F);num=np.zeros(len(I),F)
    for a in c:
        for ax in range(3):
            if a[ax]:continue
            b=tuple(1 if i==ax else a[i] for i in range(3));x,y=val[a],val[b];m=(x<0)!=(y<0);t=np.where(m,x/np.where(x==y,1,x-y),0)
            for i in range(3):acc[:,i]+=np.where(m,(t if i==ax else a[i]),0)
            num+=m
    P=(I+acc/num[:,None]+clay.i0)*clay.h
    idx=np.full(tuple(n-1),-1,np.int32);idx[tuple(I.T)]=np.arange(len(I));out=[]
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3
        lo=[slice(1,n[i]-1) for i in range(3)];lo[ax]=slice(0,n[ax]-1);hi=list(lo);hi[ax]=slice(1,n[ax])
        a=s[tuple(lo)];b=s[tuple(hi)];E=np.argwhere(a!=b);E[:,[i for i in range(3) if i!=ax]]+=1
        if not len(E):continue
        def at(du,dv):
            q=E.copy();q[:,u]-=du;q[:,v]-=dv
            return idx[tuple(q.T)]
        f=np.stack([at(0,0),at(1,0),at(1,1),at(0,1)],1);inside=s[tuple(E.T)]
        f[~inside]=f[~inside][:,::-1];out.append(f)
    return P,np.concatenate(out)

def shade(clay,P,N,far=.9,steps=14,seed=3,rays=40):
    "How much sky each point sees, 0..1: short walks through the block."
    g=np.random.default_rng(seed);i=np.arange(rays)+.5;ph=np.pi*(1+5**.5)*i;y=1-i/rays*1.25
    D=np.stack([np.cos(ph)*np.sqrt(np.maximum(1-y*y,0)),y,np.sin(ph)*np.sqrt(np.maximum(1-y*y,0))],1)
    see=np.zeros(len(P));tot=np.zeros(len(P))
    t=np.geomspace(.03,far,steps)
    for d in D:
        w=np.maximum(N@d,0)*(1 if d[1]>0 else .45);open_=np.ones(len(P));m=w>.02
        if not m.any():continue
        q=P[m]+N[m]*clay.h*1.3;o=np.ones(m.sum())
        for s in t:o=np.minimum(o,np.clip(clay.at(q+d*s)/(s*.16+.006)+.25,0,1))
        open_[m]=o;see+=w*open_;tot+=w
    return see/np.maximum(tot,1e-6)

# ---- a quick look without any program ---------------------------------------
def look(clay,az,file=None,size=(420,640),centre=None,tall=None,dist=None,pitch=0.,sun=(-.5,.75,.6),colour=(214,206,192)):
    """Picture of the block from the side `az` (degrees, 0 = front)."""
    lo=clay.i0*clay.h;hi=lo+(clay.n-1)*clay.h;c=(lo+hi)/2 if centre is None else np.asarray(centre,float);tall=tall or (hi-lo)[1]*1.04;dist=dist or tall*4
    a=np.radians(az);b=np.radians(pitch);f=-V(np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b));r=unit(np.cross(f,(0,1,0)));u=np.cross(r,f);eye=c-f*dist
    w,h=size;px=(np.arange(w)-w/2+.5)/h*tall;py=(h/2-np.arange(h)-.5)/h*tall
    D=(f*dist+r*px[None,:,None]+u*py[:,None,None]).reshape(-1,3);D/=np.linalg.norm(D,axis=1,keepdims=True)
    with np.errstate(divide='ignore',invalid='ignore'):
        t1=(lo-eye)/D;t2=(hi-eye)/D
    tn=np.nanmax(np.minimum(t1,t2),1);tf=np.nanmin(np.maximum(t1,t2),1);t=np.maximum(tn,0)+1e-3;live=np.where(tf>t)[0];hit=np.zeros(len(D),bool)
    for _ in range(110):
        if not len(live):break
        s=clay.at(eye+D[live]*t[live,None]);got=s<clay.h*.12;hit[live[got]]=True;t[live]+=np.where(got,0,np.maximum(s*.8,clay.h*.25))
        live=live[(~got)&(t[live]<tf[live])]
    img=np.full((len(D),3),(108,124,140),float);i=np.where(hit)[0]
    if len(i):
        p=eye+D[i]*t[i,None];n=clay.slope(p);L=unit(sun);ao=np.ones(len(i))
        for s in(.03,.07,.15,.3):ao*=np.clip(.35+.65*clay.at(p+n*s)/s,.25,1)
        sh=np.ones(len(i));q=p+n*clay.h*1.5
        for s in np.geomspace(.04,1.4,16):sh=np.minimum(sh,np.clip(clay.at(q+L*s)/(s*.08+.004)+.3,0,1))
        lum=.2+.95*np.maximum(n@L,0)*sh+.38*(.5+.5*n[:,1])*ao+.1*np.maximum(n@-f,0);lum*=.55+.45*ao
        img[i]=np.clip(np.array(colour)[None]*lum[:,None]*.92,0,255)
    img=img.reshape(h,w,3).astype(np.uint8)
    if file:png(file,img)
    return img

def png(file,img):
    import zlib,struct
    h,w=img.shape[:2];raw=np.concatenate([np.zeros((h,1),np.uint8),img[...,:3].reshape(h,-1)],1).tobytes()
    ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d))
    open(file,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw,6))+ch(b'IEND',b''))

class Sheet:
    """Several views of one block at little cost: the surface is made once and
    then drawn point by point."""
    def __init__(s,clay,sun=(-.5,.75,.6),light=True,colour=(214,206,192),rays=12):
        s.P,s.Q=skin(clay);s.N=np.concatenate([clay.slope(q) for q in np.array_split(s.P,max(1,len(s.P)//60000))]) if len(s.P) else s.P
        s.h=clay.h;L=unit(sun);s.colour=np.array(colour,float);s.lo=s.P.min(0);s.hi=s.P.max(0)
        s.ao=shade(clay,s.P,s.N,rays=rays,steps=8) if light else np.ones(len(s.P))
        sh=np.ones(len(s.P))
        if light:
            q=s.P+s.N*clay.h*1.5
            for t in np.geomspace(.05,1.6,9):sh=np.minimum(sh,np.clip(clay.at(q+L*t)/(t*.1+.004)+.3,0,1))
        s.lum=.16+1.02*np.maximum(s.N@L,0)*sh+.5*(.55+.45*s.N[:,1])*s.ao
    def through(s,cam,width=1048,tall=786,base=1250.):
        """The view of a fitted camera: (azimuth, distance, height, yaw, pitch,
        roll, log focal length in pixels of a picture `base` wide)."""
        az,D,y,yaw,pitch,roll,lf=cam;a=az+np.pi+yaw;f=V(np.sin(a)*np.cos(pitch),np.sin(pitch),np.cos(a)*np.cos(pitch));r=unit(np.cross(f,UP));u=np.cross(r,f);r,u=np.cos(roll)*r+np.sin(roll)*u,np.cos(roll)*u-np.sin(roll)*r
        return s.view(0,(width,tall),frame=(V(np.sin(az)*D,y,np.cos(az)*D),f,r,u,np.exp(lf)*width/base))
    def view(s,az,size=(300,480),centre=None,tall=None,dist=None,pitch=0.,frame=None):
        c=(s.lo+s.hi)/2 if centre is None else np.asarray(centre,float);tall=tall or (s.hi-s.lo)[1]*1.05;dist=dist or tall*4
        a=np.radians(az);b=np.radians(pitch);f=-V(np.sin(a)*np.cos(b),np.sin(b),np.cos(a)*np.cos(b));r=unit(np.cross(f,(0,1,0)));u=np.cross(r,f);eye=c-f*dist
        w,h=size;m=dist*h/tall
        if frame:eye,f,r,u,m=frame;dist=np.linalg.norm(eye-c)
        d=s.P-eye;z=d@f;x=(d@r)/z*m+w/2;y=h/2-(d@u)/z*m;k=int(np.ceil(s.h*m/dist*1.5))+1;q=s.Q;keep=((s.N[q[:,0]]*-d[q[:,0]]).sum(1)>-.35*z[q[:,0]]);q=q[keep]
        lum=s.lum+.1*np.maximum(-(s.N@f),0);X=x[q];Y=y[q];Z=z[q];C=lum[q];img=np.tile(np.array((108,124,140),np.uint8),(w*h,1));buf=np.full(w*h,1e9)
        A=[];g=(np.arange(k)+.5)/k
        for i in g:
            for j in g:
                W=np.array([(1-i)*(1-j),i*(1-j),i*j,(1-i)*j]);px=(X@W).astype(int);py=(Y@W).astype(int);ok=(px>=0)&(px<w)&(py>=0)&(py<h);A.append((py[ok]*w+px[ok],(Z@W)[ok],(C@W)[ok]))
        I=np.concatenate([a[0] for a in A]);D=np.concatenate([a[1] for a in A]);L=np.concatenate([a[2] for a in A])
        np.minimum.at(buf,I,D);front=D<=buf[I]+s.h*.5;I,L=I[front],L[front]
        n=np.bincount(I,minlength=w*h);t=np.bincount(I,L,minlength=w*h);on=n>0
        img[on]=np.clip(s.colour[None]*(t[on]/n[on])[:,None],0,255).astype(np.uint8)
        return img.reshape(h,w,3)
    def strip(s,file,azs,**k):
        png(file,np.concatenate([s.view(a,**k) for a in azs],1))

def hull(P,wide,A,B,k=.35,pad=0.):
    """A body along the points P whose section is an oval: half width A across
    `wide`, half depth B the other way, each given per point."""
    P=np.asarray(P,float);A=np.asarray(A,float);B=np.asarray(B,float);W=unit(wide);m=max(A.max(),B.max())+pad
    def f(X,Y,Z):
        out=None
        for i in range(len(P)-1):
            a,b=P[i],P[i+1];ab=b-a;L2=ab@ab;w=across(W,ab).astype(F);u=np.cross(unit(ab),w).astype(F)
            t=np.clip(((X-F(a[0]))*F(ab[0])+(Y-F(a[1]))*F(ab[1])+(Z-F(a[2]))*F(ab[2]))/F(L2),0,1)
            ox=X-F(a[0])-t*F(ab[0]);oy=Y-F(a[1])-t*F(ab[1]);oz=Z-F(a[2])-t*F(ab[2]);d2=ox*ox+oy*oy+oz*oz
            p=ox*w[0]+oy*w[1]+oz*w[2];q=ox*u[0]+oy*u[1]+oz*u[2];e2=np.maximum(d2-p*p-q*q,0)
            ra=F(A[i])+F(A[i+1]-A[i])*t;rb=F(B[i])+F(B[i+1]-B[i])*t;r=np.minimum(ra,rb)
            k0=np.sqrt((p/ra)**2+(q/rb)**2+e2/(r*r));k1=np.sqrt((p/(ra*ra))**2+(q/(rb*rb))**2+e2/(r**4))+F(1e-6)
            d=k0*(k0-1)/k1;d=np.where(k0<F(.05),-r,d)
            out=d if out is None else smin(out,d,F(k*min(A[i],B[i],A[i+1],B[i+1])))
        return out
    return Shape(P.min(0)-m,P.max(0)+m,f)

class Plate:
    """A curved plate such as a wing: over the plane (along D, across W) from
    the origin O it lies at the height n(q) along N, between the edges a(q)
    and b(q), with half thickness t(q); bow lifts its middle against its edges."""
    def __init__(s,O,D,W,q,n,a,b,t,edge=.03,ramp=.3,bow=None):
        s.O=np.asarray(O,float);s.D=unit(D);s.W=across(W,D);s.N=np.cross(s.W,s.D);s.q=np.asarray(q,float)
        g=np.linspace(s.q[0],s.q[-1],161);s.g=g
        def curve(y):
            y=np.interp(g,s.q,np.asarray(y,float));e0,e1=y[0],y[-1]
            for _ in range(60):y[1:-1]=(y[:-2]+2*y[1:-1]+y[2:])/4
            y[0],y[-1]=e0,e1
            return y
        s.n,s.a,s.b,s.t=(curve(v) for v in(n,a,b,t));s.bow=np.zeros(161) if bow is None else curve(bow);s.edge,s.ramp=edge,ramp
        s.dn=np.gradient(s.n,g);s.da=np.gradient(s.a,g);s.db=np.gradient(s.b,g)
        pts=np.array([s.O+s.D*u+s.W*w+s.N*h for u,x,y,h in zip(g,s.a,s.b,s.n) for w in(x,y)]);m=max(s.t.max(),edge)+np.abs(s.bow).max()+.05
        s.lo,s.hi=pts.min(0)-m,pts.max(0)+m
    def frame(s,X,Y,Z):
        "along, across, height over the plate, distance inside the outline"
        x,y,z=X-F(s.O[0]),Y-F(s.O[1]),Z-F(s.O[2]);dot=lambda v:x*F(v[0])+y*F(v[1])+z*F(v[2])
        q,c,h=dot(s.D),dot(s.W),dot(s.N);I=lambda v:np.interp(q,s.g,v).astype(F)
        a,b=I(s.a),I(s.b);m=(a+b)/2;w=np.maximum((b-a)/2,F(1e-3));u=(c-m)/w
        h=h-I(s.n)-I(s.bow)*(1-np.minimum(u*u,2))
        e=np.minimum((c-a)/np.sqrt(1+I(s.da)**2),(b-c)/np.sqrt(1+I(s.db)**2));e=np.minimum(e,np.minimum(q-F(s.g[0]),F(s.g[-1])-q))
        return q,c,h,e,u
    def f(s,X,Y,Z):
        q,c,h,e,u=s.frame(X,Y,Z);I=lambda v:np.interp(q,s.g,v).astype(F)
        g=np.clip(e/F(s.ramp),0,1);t=F(s.edge)+np.maximum(I(s.t)-F(s.edge),0)*np.sqrt(g*(2-g))
        flat=(np.abs(h)-t)/np.sqrt(1+I(s.dn)**2);out=-e+F(s.edge*.0)
        return -smin(-flat,-out,F(s.edge*.9))

def patch(o,right,up,poly,a,edge=.006,depth=.1):
    """Raises (or sinks) the surface inside an outline by a metres, for pockets,
    collars and straps. poly: points (right, up) in metres from o."""
    o=np.asarray(o,float);r=unit(right);u=across(up,r);n=np.cross(r,u);Q=np.asarray(poly,float);W=[o+r*p[0]+u*p[1]+n*t for p in Q for t in(-depth,depth)];lo=np.min(W,0)-edge*2;hi=np.max(W,0)+edge*2
    def f(X,Y,Z):
        x,y,z=X-F(o[0]),Y-F(o[1]),Z-F(o[2]);p=x*F(r[0])+y*F(r[1])+z*F(r[2]);q=x*F(u[0])+y*F(u[1])+z*F(u[2]);w=np.abs(x*F(n[0])+y*F(n[1])+z*F(n[2]))
        best=None;ins=None
        for i in range(len(Q)):
            A,B=Q[i],Q[(i+1)%len(Q)];e=B-A;wx,wy=p-F(A[0]),q-F(A[1]);t=np.clip((wx*F(e[0])+wy*F(e[1]))/F(max(e@e,1e-12)),0,1);dx,dy=wx-t*F(e[0]),wy-t*F(e[1]);d=dx*dx+dy*dy
            c1=(q>=F(A[1]));c2=(q<F(B[1]));c3=(F(e[0])*wy>F(e[1])*wx);fl=(c1&c2&c3)|(~c1&~c2&~c3)
            best=d if best is None else np.minimum(best,d);ins=fl if ins is None else ins^fl
        s=np.sqrt(best);s=np.where(ins,s,-s)
        return F(a)*smooth(-edge,edge,s).astype(F)*(1-smooth(depth*.7,depth,w)).astype(F)
    return Shape(lo,hi,f)

def rough(P,T,target,w=None,turn=3.):
    """The far shape: edges are pulled together by their quadric error until
    `target` triangles are left. Blender's Decimate stops far above that,
    because it never closes a hole, and a group with linked arms is full of
    them. w: how much more than its size a point counts."""
    import heapq
    P=[np.array(p,float) for p in P];T=[list(map(int,t)) for t in T];n=len(P);w=np.ones(n) if w is None else w;Q=np.zeros((n,4,4));of=[set() for _ in P]
    def flat(t):
        a,b,c=(P[i] for i in t);q=np.array([(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])]);return q,(q@q)**.5
    for i,t in enumerate(T):
        q,l=flat(t);p=np.append(q/max(l,1e-12),0);p[3]=-p[:3]@P[t[0]]
        for v in t:Q[v]+=np.outer(p,p)*l*w[v];of[v].add(i)
    alive=[True]*len(T);left=len(T);age=[0]*n;heap=[]
    def offer(a,b):
        q=Q[a]+Q[b];A=q[:3,:3]+np.eye(3)*1e-4*np.trace(q[:3,:3])/3;m=(P[a]+P[b])/2;x=np.linalg.solve(A,-q[:3,3]+(A-q[:3,:3])@m) if np.trace(q)>1e-12 else m
        if ((x-m)**2).sum()>1.5*((P[a]-P[b])**2).sum():x=m
        h=np.append(x,1);cost=h@q@h+1e-7*((P[a]-P[b])**2).sum()
        # a triangle that would turn over makes the step dearer, not impossible
        for v,o in((a,b),(b,a)):
            for i in of[v]:
                t=T[i]
                if o in t:continue
                k=t.index(v);old,l=flat(t);s=P[v];P[v]=x;new,m2=flat(t);P[v]=s
                if old@new<.2*l*m2:cost+=turn*1e-3*l+1e-6
        heapq.heappush(heap,(cost,a,b,age[a],age[b],tuple(x)))
    seen=set()
    for t in T:
        for a,b in((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            e=(min(a,b),max(a,b))
            if e not in seen:seen.add(e);offer(*e)
    while left>target and heap:
        c,a,b,i,j,x=heapq.heappop(heap)
        if age[a]!=i or age[b]!=j:continue
        P[a]=np.array(x);Q[a]+=Q[b];age[a]+=1;age[b]=-1
        for i in list(of[b]):
            t=T[i];t[t.index(b)]=a
            if len(set(t))<3:
                alive[i]=False;left-=1
                for v in set(t):of[v].discard(i)
            else:of[a].add(i)
        of[b]=set();kin={}
        for i in list(of[a]):
            k=tuple(sorted(T[i]))
            if k in kin:
                alive[i]=False;left-=1
                for v in k:of[v].discard(i)
            else:kin[k]=i
        for o in {v for i in of[a] for v in T[i]}-{a}:offer(min(a,o),max(a,o))
    T=np.array([t for t,k in zip(T,alive) if k]);u,i=np.unique(T,return_inverse=True);return np.array([P[k] for k in u]),i.reshape(-1,3)
