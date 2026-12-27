"""Many people at once, all of them designed voices: a laugh, a surprised room,
the murmur between two talks, and the answers of the march.

  "$PY" scripts/voices/crowd.py laugh surprise murmur
  "$PY" scripts/voices/crowd.py answers --minutes 4
The mixes go to .sound/living/crowd. foley.mjs gives the ones for the hall
their room, build.mjs levels the answers and writes public/audio/march.
"""
import argparse,time,zlib
from studio import *

CROWD=STORE/'crowd';PARTS=CROWD/'parts';OUT=44100
BOOK=ART/'takes.json'
def seed_of(*words): return zlib.crc32('|'.join(map(str,words)).encode())
def sides(p): return math.cos((p+1)*math.pi/4),math.sin((p+1)*math.pi/4)
def up(a,rate=RATE):
    from scipy.signal import resample_poly
    g=math.gcd(OUT,rate);return resample_poly(a,OUT//g,rate//g).astype(np.float32)
def far(a,metres,rate=OUT):
    """Distance takes the treble away and some of the level."""
    from scipy.signal import butter,sosfilt
    return sosfilt(butter(1,min(rate*.45,max(1800,14000-metres*900)),fs=rate,output='sos'),a).astype(np.float32)
def even(a,to=.1):
    loud=np.sort(np.abs(a))[int(len(a)*.6):];return a*(to/max(1e-6,float(np.sqrt((loud**2).mean()))))
def edges(a,rate=RATE,below=30):
    hop=rate//200;n=len(a)//hop;db=10*np.log10((a[:n*hop].reshape(n,hop)**2).mean(1)+1e-12)
    on=np.flatnonzero(db>np.percentile(db,90)-below)
    return a[max(0,on[0]*hop-rate//100):min(len(a),(on[-1]+1)*hop+rate//25)] if len(on) else a
def write(name,x):
    CROWD.mkdir(parents=True,exist_ok=True);x=np.stack(x,1);x*=min(1,.8/float(np.abs(x).max()))
    sf.write(CROWD/f'{name}.wav',x,OUT,subtype='PCM_24')
def ready():
    """Everybody who already has a voice."""
    return [k for k,c in cast().items() if c.get('seed') and (STORE/'reference'/f'{k}.wav').exists()]
def speak_all(voice,name,people,texts,seconds,until,shaped=None):
    """One short sound per person and text, kept so a second run is free."""
    PARTS.mkdir(parents=True,exist_ok=True);who=cast();out=[]
    for i,(k,text) in enumerate((k,t) for t in texts for k in people):
        f=PARTS/f'{name}-{k}-{seed_of(text,who[k]["seed"],who[k]["hz"],seconds)%10**7}.wav'
        if not f.exists():
            if time.time()>until: continue
            ref=shaped(k) if shaped else STORE/'reference'/f'{k}.wav'
            # Twenty steps are plenty for one voice among many.
            sf.write(f,voice().say(text,seconds*(1+.06*((i*7)%5-2)/2),seed_of(k,text)%10**6,ref=ref,ref_text=who[k]['clip'],steps=20),RATE,subtype='PCM_16')
        out.append((k,read(f)[0]))
    return out

def beat(a,rate=RATE):
    """How many bursts per second and how deep. A laugh is 4 to 7 deep ones."""
    hop=rate//100;n=len(a)//hop;e=np.sqrt((a[:n*hop].reshape(n,hop)**2).mean(1));e=np.convolve(e,np.hanning(7)/np.hanning(7).sum(),'same')
    if n<40: return 0,0
    s=np.abs(np.fft.rfft((e-e.mean())*np.hanning(n),1024));hz=np.fft.rfftfreq(1024,.01);w=(hz>2.2)&(hz<9)
    return float(hz[w][s[w].argmax()]),float(e.std()/max(1e-6,e.mean()))

def laugh(voice,until,ear):
    people=ready()[:17];parts=speak_all(voice,'laugh',people,['[laughter]','[laughter] হা হা হা!'],1.9,until)
    judged=[]
    for k,a in parts:
        a=edges(a);hz,deep=beat(a);heard=ear().write(ear().features([a]),[14])[0]
        # Whisper writes laughter as ha ha or leaves it out. Words are no laugh.
        words=[w for w in heard.replace('-',' ').replace(',',' ').replace('!',' ').replace('।',' ').split() if not set(w)<=set('হাআ্ঃহিেোঁ')]
        judged.append((len(words)*2+abs(hz-5)*.3-deep,k,a,hz,deep,heard))
    judged.sort(key=lambda j:j[0])
    for s,k,a,hz,deep,heard in judged: print(f'  laugh {k:8} {s:5.2f} {len(a)/RATE:.2f} s  {hz:.1f}/s depth {deep:.2f}  {heard}')
    d=np.random.default_rng(12);x=[np.zeros(int(2.9*OUT),np.float32) for _ in (0,1)];used={}
    for s,k,a,*_ in judged:
        if used.get(k,0)>=2 or s>1.2: continue
        used[k]=used.get(k,0)+1
        at=.02+abs(d.normal(0,.13));metres=d.uniform(2.5,11);l,r=sides(d.uniform(-.95,.95));b=far(even(up(a)),metres)/math.sqrt(metres)
        # Nobody laughs to the very end together. Some stop after a second, and
        # each of them fades over the breath that is left.
        n=min(len(b),int(2.7*OUT)-int(at*OUT));o=int(at*OUT);stops=len(b)/OUT*d.uniform(.45,1.05);sec=np.arange(n)/OUT
        fade=np.clip((stops-sec)/d.uniform(.3,.7)+1,0,1)**1.5*np.minimum(1,np.arange(n)[::-1]/(OUT*.22))*(1-.32*np.clip((sec+at-1)/1.2,0,1))
        x[0][o:o+n]+=b[:n]*fade*l;x[1][o:o+n]+=b[:n]*fade*r
    print(f'laugh of {sum(used.values())} from {len(used)} people');write('laugh',x)

def surprise(voice,until,ear):
    parts=speak_all(voice,'oh',ready()[:17],['[surprise-oh]','ওহ্!'],.75,until)+speak_all(voice,'ah',ready()[:17:3],['[surprise-ah]','আরে!'],.8,until)
    d=np.random.default_rng(5);x=[np.zeros(int(3.4*OUT),np.float32) for _ in (0,1)]
    for i,(k,a) in enumerate(parts):
        a=edges(a);at=abs(d.normal(.05,.09))+(.55+d.uniform(0,.5) if i>=len(parts)-6 else 0)
        metres=d.uniform(2.5,12);l,r=sides(d.uniform(-.95,.95));b=far(even(up(a)),metres)/math.sqrt(metres)*(.55 if i>=len(parts)-6 else 1);o=int(at*OUT)
        n=min(len(b),len(x[0])-o);x[0][o:o+n]+=b[:n]*l;x[1][o:o+n]+=b[:n]*r
    # Then they say something to the person next to them.
    m=murmuring(2.6,people=9,seed=88)
    for c in (0,1): x[c][int(.75*OUT):int(.75*OUT)+len(m[c])]+=m[c][:len(x[c])-int(.75*OUT)]*np.minimum(1,np.arange(len(m[c]))/OUT/.8)*.5
    print(f'surprise of {len(parts)}');write('surprise',x)

def murmuring(seconds,people=20,seed=3):
    """Pieces of half a second to a second and a half out of many lines, each
    voice in another place of the room. No sentence survives this."""
    d=np.random.default_rng(seed);by={}
    for f in sorted(STORE.glob('*.wav')):
        who=f.stem.split('-')[-1];by.setdefault(who if not who.isdigit() else f.stem.rsplit('-',1)[0],[]).append(f)
    names=[k for k,v in by.items() if len(v)>=3];n=int(seconds*OUT);x=[np.zeros(n+OUT,np.float32) for _ in (0,1)];cache={}
    for p in range(people):
        files=by[names[p%len(names)]];metres=d.uniform(2.2,13);l,r=sides(-1+2*(p+.5)/people+d.uniform(-.06,.06));t=d.uniform(-.6,.8);level=d.uniform(.7,1.1)/math.sqrt(metres)
        while t<seconds:
            for _ in range(d.integers(2,6)):
                f=files[d.integers(len(files))]
                if f not in cache: cache[f]=far(even(up(edges(read(f)[0]))),6)
                a=cache[f];size=int(d.uniform(.42,1.15)*OUT)
                if len(a)<=size+OUT//10: continue
                at=d.integers(len(a)-size);b=a[at:at+size].copy();ramp=int(.05*OUT)
                b[:ramp]*=np.linspace(0,1,ramp);b[-ramp:]*=np.linspace(1,0,ramp);o=int(max(0,t)*OUT)
                m=min(size,len(x[0])-o)
                if m>0: x[0][o:o+m]+=b[:m]*l*level;x[1][o:o+m]+=b[:m]*r*level
                t+=size/OUT-.05
                if t>=seconds: break
            t+=d.uniform(.15,1.5)
    return [c[:n] for c in x]
def murmur(voice,until,ear):
    x=murmuring(21.2,people=22);write('murmur',x)
    mono=(x[0]+x[1])*.5;heard=[]
    for s in range(0,18,6): a=mono[s*OUT:(s+6)*OUT];heard.append(ear().write(ear().features([a],OUT),[40])[0])
    print('murmur, what Whisper makes of it:',' | '.join(heard))

def trace(a,rate=RATE):
    """What a voice does every hundredth of a second, without its own colour."""
    import librosa
    m=librosa.feature.mfcc(y=a,sr=rate,n_mfcc=14,hop_length=rate//100,n_fft=1024,fmin=100,fmax=8000)
    m=(m-m.mean(1,keepdims=True))/(m.std(1,keepdims=True)+1e-6);m[0]*=1.6;return m
def path(a,b):
    """For every hundredth of a second of a the one of b where the same sound is."""
    import librosa
    x,y=trace(a),trace(b)
    _,p=librosa.sequence.dtw(x,y,metric='euclidean',step_sizes_sigma=np.array([[1,1],[1,2],[2,1]]),weights_add=np.zeros(3),weights_mul=np.array([1,1.4,1.4]))
    return np.interp(np.arange(x.shape[1]),p[::-1,0],p[::-1,1]),y.shape[1]
def warp(a,at,rate=RATE):
    """a, played so that moment n of the result is moment at[n] of a."""
    size=int(rate*.032)//2*2;hop=size//2;seek=int(rate*.006);win=np.hanning(size+1)[:-1].astype(np.float32);n=len(at)
    pad=size*2+seek;x=np.pad(a,(pad,pad));out=np.zeros(n+2*size,np.float32);was=None
    for o in range(0,n+hop,hop):
        i=int(np.clip(at[min(o,n-1)],0,len(a)))+pad-hop
        if was is not None:
            # A few milliseconds earlier or later, wherever the wave goes on best.
            near=x[i-seek:i+seek+size];fit=np.correlate(near,x[was+hop:was+hop+size],'valid')/np.sqrt(np.convolve(near**2,np.ones(size,np.float32),'valid')+1e-6)
            i+=int(np.argmax(fit))-seek
        out[o:o+size]+=x[i:i+size]*win;was=i
    return out[hop:hop+n]
def follow(a,lead,grip,rate=RATE):
    """People who chant keep the beat of the others, syllable by syllable. With
    a grip of 1 this voice says everything exactly when the first one does."""
    hop=rate//100;at,m=path(a,lead);n=len(at);k=9;want=grip*at+(1-grip)*np.arange(n)*(m-1)/max(1,n-1)
    want=np.pad(want,k//2,'reflect',reflect_type='odd');want=np.convolve(want,np.ones(k)/k,'valid')
    want=want[0]+np.concatenate([[0],np.cumsum(np.clip(np.diff(want),.45,2.4))])
    return warp(a,np.interp(np.arange(int(want[-1]*hop)),want*hop,np.arange(n)*hop),rate)
def together(parts,d,grip=.9,spread=.02,front=(1.2,),echo=.4):
    """People in a street, each a little early or late and at another distance.
    The first voice sets the beat, `front` says who walks next to the listener."""
    voices=[parts[0]]+[follow(a,parts[0],grip) for a in parts[1:]];x=np.zeros(int((max(map(len,voices))/RATE+.4)*OUT),np.float32)
    for i,a in enumerate(voices):
        at=.05+float(np.clip(d.normal(0,spread),-.05,.09));metres=front[i] if i<len(front) else d.uniform(2,6);hz=measure(a)['hz']
        # Further back somebody with nearly the same voice says it, too.
        behind=shape(a,hz*(1.06 if i%2 else .95),1.03 if i%2 else .97) if hz and echo else None
        for b,far_,level,late in ((a,metres,1,0),(behind,metres+5,echo,.02+d.uniform(0,.02))):
            if b is None: continue
            b=far(even(up(b)),far_)*level/math.sqrt(far_);o=int((at+late)*OUT);n=min(len(b),len(x)-o);x[o:o+n]+=b[:n]
    return x*(.7/float(np.abs(x).max()))

def answers(voice,until,ear):
    """Every answer from ten people who start almost together. They are not
    copies: each says the words in their own voice. The clearest one sets the
    beat, because ten people who each keep their own are only noise."""
    book=json.loads(BOOK.read_text('utf8')) if BOOK.exists() else {};people=ready();left=0
    choir=[k for k in ['nabila','arif','mitu','sohel','tithi','fahim','shapla','tushar','labonno','tuhin','rimi','tanvir'] if k in people]
    known=PARTS/'heard.json';sure=json.loads(known.read_text('utf8')) if known.exists() else {}
    for s in scripts():
        if s['kind']!='march': continue
        for l in s['lines']:
            if l['who']!='crowd': continue
            text=l.get('say') or l['bn'];seconds=max(1.35,count(text)/2.5)
            turn=seed_of(l['id'])%len(choir);ten=[choir[(turn+i)%len(choir)] for i in range(10)]
            parts=speak_all(voice,l['id'],ten,[text],seconds,until,shaped=shout)
            if len(parts)<8: left+=1;continue
            name=lambda k:f'{l["id"]}|{text}|{k}'
            # Mixed already, from these very voices.
            of=seed_of(text,*(f'{k} {len(a)} {float(np.abs(a).sum()):.1f}' for k,a in parts))
            if not o.again and sure.get('mix|'+l['id'])==of and (CROWD/f'{l["id"]}.wav').exists(): continue
            new=[(k,a) for k,a in parts if name(k) not in sure]
            if new: sure.update({name(k):round(own,3) for (k,_),(own,*_) in zip(new,ear().hear([a for _,a in new],[text]*len(new),write=False))});save_json(known,sure)
            good=sorted(((sure[name(k)],k,edges(a)) for k,a in parts),key=lambda g:-g[0]);keep=[g for g in good if g[0]>-1.0]
            if len(keep)<8: keep=good[:8]
            # Who stands where, and which of the three clearest voices leads, is
            # drawn nine times. The street gets the one that is best understood.
            ways=[together([keep[t%3][2]]+[g[2] for g in keep if g is not keep[t%3]],np.random.default_rng(seed_of(l['id'],t))) for t in range(9)]
            heard=[(own,min(error(text,h) for h in loops(wrote)),wrote) for own,_,wrote in ear().hear(ways,[text]*9,OUT)]
            t=min(range(9),key=lambda t:heard[t][1]-.6*heard[t][0]);x=ways[t];own,err,wrote=heard[t]
            sf.write(CROWD/f'{l["id"]}.wav',x,OUT,subtype='PCM_24');sure['mix|'+l['id']]=of;save_json(known,sure)
            book[l['id']]={'text':text,'take':f'{len(keep)} voices, {zlib.crc32(x.tobytes())%10**6}','own':round(own,2),'seconds':round(len(x)/OUT,2)}
            print(f'  {l["id"]:26} {len(keep)} voices behind {keep[t%3][1]:8} {len(x)/OUT:.2f} s own {own:.2f} err {err:.2f}  {text}  {wrote[:40]}',flush=True)
    save_json(BOOK,{k:book[k] for k in sorted(book)})
    print(f'{left} answers still to speak')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('names',nargs='+');p.add_argument('--minutes',type=float,default=4);p.add_argument('--again',action='store_true',help='mix the answers anew, too');o=p.parse_args()
    CROWD.mkdir(parents=True,exist_ok=True);until=time.time()+o.minutes*60;tools={}
    def voice(): return tools.setdefault('voice',None) or tools.update(voice=Voice()) or tools['voice']
    def ear():
        if 'ear' not in tools:
            v=tools.pop('voice',None)
            if v: mx=v.mx;v=None;let_go(mx)
            tools['ear']=Ear()
        return tools['ear']
    t0=time.time()
    for n in o.names: globals()[n](voice,until,ear)
    print(f'{time.time()-t0:.0f} s')
