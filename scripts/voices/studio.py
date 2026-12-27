"""Shared tools of the voice studio: the scripts, the voice, the ears, the ruler.

Everything runs offline on one Mac, with the Python of the local OmniVoice
install. Nothing here reads the voices, projects or server of that app. The
only voices are the ones this model designs from a few words and a seed.
  PY="$HOME/Library/Application Support/VoiceStudio/runtime/project/.venv/bin/python"
"""
import glob,json,math,os,re,subprocess,sys
os.environ['HF_HUB_OFFLINE']='1';os.environ['TRANSFORMERS_OFFLINE']='1'
from pathlib import Path
import numpy as np,soundfile as sf
sys.path.insert(0,str(Path(__file__).resolve().parent))
from bangla import count,error,loops,missed

ROOT=Path(__file__).resolve().parents[2]
ART=ROOT/'art/voices'
STORE=ROOT/'.sound/living'                            # ignored by git, masters live here
RATE=24000
HUB=os.path.expanduser('~/.cache/huggingface/hub/')
def snapshot(name): return Path(glob.glob(HUB+name+'/snapshots/*')[0])

def scripts():
    out=subprocess.run(['node',str(ROOT/'scripts/voices/script.mjs'),'--json'],capture_output=True,text=True,check=True)
    return json.loads(out.stdout)
def cast(): return json.loads((ART/'cast.json').read_text('utf8'))
def lean(mx):
    """MLX keeps freed memory of every length it ever saw. On a shared Mac
    with 16 GB that ends in swapping, so it may keep very little."""
    mx.set_cache_limit(192<<20);return mx
def let_go(mx):
    import gc
    gc.collect();mx.clear_cache()
def save_json(file,data): file.write_text(json.dumps(data,ensure_ascii=False,indent=1)+'\n','utf8')

class Voice:
    """OmniVoice in MLX. A voice is designed from tags or continued from a clip
    that this same model designed earlier."""
    def __init__(self):
        import mlx.core as mx
        from mlx_audio.tts.models.omnivoice import Model,OmniVoiceConfig
        from mlx_audio.tts.models.omnivoice.duration import RuleDurationEstimator
        snap=snapshot('models--k2-fsa--OmniVoice');lean(mx)
        model=Model(OmniVoiceConfig.from_dict(json.loads((snap/'config.json').read_text())))
        weights=model.sanitize(dict(mx.load(str(snap/'model.safetensors'))))
        model.load_weights([(k,v.astype(mx.float16)) for k,v in weights.items()])
        mx.eval(model.parameters());model.eval();Model.post_load_hook(model,snap)
        self.mx,self.model,self.guess,self.clips=mx,model,RuleDurationEstimator(),{}
    def clip(self,file):
        """Codes of a reference clip, edges and long pauses removed."""
        from mlx_audio.tts.models.omnivoice.utils import create_voice_clone_prompt
        key=str(file),os.path.getmtime(file)
        if key not in self.clips: self.clips[key]=create_voice_clone_prompt(str(file),tokenizer=self.model.audio_tokenizer,ref_text='.')
        return self.clips[key]
    def length(self,text,ref,ref_text):
        """Seconds this voice would need for a text, from the pace of its clip."""
        return self.guess.estimate_duration(text,ref_text,self.clip(ref).shape[0])/25
    def say(self,text,seconds,seed,tags='None',ref=None,ref_text=None,steps=32):
        self.mx.random.seed(seed)
        out=next(self.model.generate(text=text,language='bn',instruct=tags or 'None',num_steps=steps,duration_s=seconds,
            ref_tokens=self.clip(ref) if ref else None,ref_text=ref_text))
        return np.array(out.audio).reshape(-1).astype(np.float32)

def by_ear(text):
    """One i, one u, one n, ড় as র, য as জ, ক্ষ as খ, the last letter of a word
    without breath (চোখ sounds like চোক from everybody), and the little ই and ও
    at the end of a word as part of its last sound: বাতাসই, আমারও."""
    text=re.sub('(?<!\u09cd)\u09af(?!\u09bc)','জ',re.sub('\u09a1\u09bc|\u09dc','র',text)).translate(str.maketrans('ীূণষ','িুনশ')).replace('ক্শ','খ').replace('ঃখ','ক্খ').replace('ন্ধ্যা','ন্ধা')
    text=re.sub('িই(?= |$)','ি',re.sub('(?<=[\u0980-\u09ff]{2}[ক-হ])ই(?= |$)','ি',re.sub('(?<=[\u0980-\u09ff]{2}[ক-হ])ও(?= |$)','ো',text)))
    return re.sub('(?<!্)[খঘছঝঠঢথধফভ](?= |$)',lambda m:dict(zip('খঘছঝঠঢথধফভ','কগচজটডতদপব'))[m[0]],text)
# A word below this counts as misheard, see review.py --calibrate.
WEAK=-5
class Ear:
    """Whisper large-v3. It writes down what it hears, and it says how likely
    the intended words are, which is the stricter question of the two."""
    PROMPT=' মঞ্চে আর রাস্তায় মানুষের কথাবার্তা, পরিষ্কার বাংলায়।'
    def __init__(self):
        import mlx.core as mx,mlx.nn as nn
        from mlx.utils import tree_flatten,tree_unflatten
        from mlx_whisper import tokenizer,whisper
        self.mx=lean(mx);folder=snapshot('models--mlx-community--whisper-large-v3-mlx')
        sizes={k:v for k,v in json.loads((folder/'config.json').read_text()).items() if k not in ('model_type','quantization')}
        self.m=whisper.Whisper(whisper.ModelDimensions(**sizes),mx.float16)
        self.m.update(tree_unflatten([(k,v.astype(mx.float16)) for k,v in mx.load(str(folder/'weights.npz')).items()]))
        # Eight bits hear the same (twelve lines, same words, same scores) in
        # half the memory. One layer after the other, never all of it at once.
        nn.quantize(self.m,group_size=64,bits=8)
        for _,v in tree_flatten(self.m.parameters()): mx.eval(v)
        self.tok=tokenizer.get_tokenizer(True,num_languages=self.m.num_languages,language='bn',task='transcribe')
        t=self.tok
        self.head=[*t.sot_sequence,t.no_timestamps]
        self.start=[t.sot_prev,*t.encode(self.PROMPT),*self.head]
        self.mute=np.zeros(self.m.dims.n_vocab,np.float32)
        self.mute[list(t.non_speech_tokens)+[t.sot,t.sot_prev,t.sot_lm,t.no_speech,t.no_timestamps,t.transcribe,t.translate]]=-np.inf
        self.mute[t.timestamp_begin:]=-np.inf
        marks=np.array([-np.inf if (w:=t.decode([i]).strip()) and not count(w) and all(c in '.,?!।…-–—:;\'"‘’“”' for c in w) else 0 for i in range(t.eot)],np.float32)
        self.plain=mx.array(self.mute+np.pad(marks,(0,len(self.mute)-len(marks))));self.mute=mx.array(self.mute)
    def features(self,clips,rate=RATE):
        """Sound of several clips side by side, for as many seconds as the
        longest needs, instead of always 30."""
        import mlx.nn as nn
        from mlx_whisper.audio import log_mel_spectrogram,pad_or_trim
        from scipy.signal import resample_poly
        mx,e=self.mx,self.m.encoder;g=math.gcd(16000,rate)
        clips=[resample_poly(a,16000//g,rate//g).astype(np.float32) for a in clips]
        frames=min(3000,int(math.ceil((max(map(len,clips))/16000+2.5)*50))*2)
        mel=mx.stack([pad_or_trim(log_mel_spectrogram(mx.array(a),n_mels=self.m.dims.n_mels),frames,axis=-2) for a in clips]).astype(mx.float16)
        x=nn.gelu(e.conv2(nn.gelu(e.conv1(mel))))
        x=x+e._positional_embedding[:x.shape[1]]
        for block in e.blocks: x,_,_=block(x)
        x=e.ln_post(x);mx.eval(x)
        return x
    def write(self,feat,limits,hint=True):
        """Greedy transcripts. The Bangla prompt keeps them in Bangla letters."""
        mx=self.mx;n=feat.shape[0];out=[[] for _ in range(n)];busy=[True]*n;feed=[self.start if hint else self.head]*n;kv=None
        while any(busy):
            logits,kv,_=self.m.decoder(mx.array(feed),feat,kv_cache=kv)
            rows=logits[:,-1].astype(mx.float32)+self.mute
            if len(feed[0])>1: rows[:,self.tok.eot]=-1e9
            ids=np.array(mx.argmax(rows,axis=-1))
            for i in range(n):
                if ids[i]==self.tok.eot or len(out[i])>=limits[i]: busy[i]=False
                elif busy[i]: out[i].append(int(ids[i]))
            feed=[[int(k) if on else self.tok.eot] for k,on in zip(ids,busy)]
        return [self.tok.decode(o).strip() for o in out]
    def chances(self,feat,lists):
        """How likely each token of these texts is, and the likeliest one there."""
        mx=self.mx;n=len(self.start)-1;size=max(map(len,lists))+1
        want=mx.array([[*ids,*[self.tok.eot]*(size-len(ids))] for ids in lists])
        logits=self.m.decoder(mx.concatenate([mx.array([self.start]*len(lists)),want],axis=1),feat)[0][:,n:n+size].astype(mx.float32)
        lp=logits-mx.logsumexp(logits,axis=-1,keepdims=True)
        got=mx.take_along_axis(lp,want[...,None],axis=-1).squeeze(-1);top=(lp+self.plain).max(axis=-1);mx.eval(got,top)
        return np.array(got),np.array(top)
    def weigh(self,feat,texts):
        """For each text its mean log-probability, and for each word how much
        rather the ear would have heard something else at its worst place: 0 is
        never, -5 is a hundred times rather."""
        code=lambda t:self.tok.encode(' '+t.strip());full=[code(re.sub('[‘’“”]','',t)) for t in texts]   # nobody hears a quotation mark
        got,_=self.chances(feat,full);own=[float(g[:len(i)].mean()) for g,i in zip(got,full)]
        # Where a comma belongs is taste, and Whisper spells by ear, see by_ear.
        # So the words are asked for without marks, without চন্দ্রবিন্দু, and as
        # they sound. The best one counts.
        plain=[' '.join(re.sub('[।,?!…‘’“”"-]',' ',t).split()) for t in texts];bare=[t.replace('ঁ','') for t in plain];rows=[];seen=[]
        for version in (plain,bare,[by_ear(t) for t in bare]):
            if version in seen: continue
            seen.append(version);lists=[code(t) for t in version];got,top=self.chances(feat,lists);row=[]
            for ids,g,m in zip(lists,got,top):
                i=0;line=[]
                for w,p in zip(*self.tok.split_to_word_tokens(ids)):
                    if count(w): line.append((w.strip(),float((g-m)[i:i+len(p)].min())))
                    i+=len(p)
                row.append(line)
            rows.append(row)
        return [(o,[(w,max(r[i][k][1] for r in rows)) for k,(w,_) in enumerate(rows[0][i])]) for i,o in enumerate(own)]
    def hear(self,clips,texts,rate=RATE,write=True,size=6):
        """Listens to many clips: likelihood, weak words and a transcript of
        each. `texts` may hold several spellings of one line."""
        order=sorted(range(len(clips)),key=lambda i:len(clips[i]));out=[None]*len(clips)
        for k in range(0,len(order),size):
            part=order[k:k+size];feat=self.features([clips[i] for i in part],rate);spell=[t if isinstance(t,(list,tuple)) else [t] for t in (texts[i] for i in part)]
            tries=[self.weigh(feat,[s[min(v,len(s)-1)] for s in spell]) for v in range(max(map(len,spell)))]
            # Whisper needs three to nine tokens for a word of Bangla.
            heard=self.write(feat,[30+count(s[0])*14 for s in spell]) if write else [None]*len(part)
            # Now and then it writes the prompt down, or only the last sentence.
            # Without the prompt it has to listen.
            for j,s in enumerate(spell):
                if write and (heard[j] and heard[j].strip('। ') in self.PROMPT or count(heard[j])<count(s[0])*.5):
                    more=self.write(feat[j:j+1],[30+count(s[0])*14],hint=False)[0]
                    if error(s[0],more)<error(s[0],heard[j]): heard[j]=more
            for j,i in enumerate(part): out[i]=(*max((t[j] for t in tries),key=lambda w:w[0]),heard[j])
            self.mx.clear_cache()
        return out

def pitch(a,rate=RATE):
    """Fundamental frequency per 10 ms, 0 where nobody is voicing."""
    n=int(rate*.046);hop=rate//100
    if len(a)<n+hop: return np.zeros(1)
    frames=np.lib.stride_tricks.sliding_window_view(a,n)[::hop]*np.hanning(n)
    size=2**math.ceil(math.log2(2*n))
    ac=np.fft.irfft(np.abs(np.fft.rfft(frames,size))**2)[:,:n]
    win=np.hanning(n);wa=np.fft.irfft(np.abs(np.fft.rfft(win,size))**2)[:n]
    ac=ac/(ac[:,:1]+1e-9)/(wa/wa[0]+1e-3)
    lo,hi=int(rate/420),int(rate/62)
    part=ac[:,lo:hi]
    # The first strong peak, not the strongest, or men drop an octave.
    top=part.max(1,keepdims=True);peak=(part>=.9*top)&(part>=np.roll(part,1,1))&(part>=np.roll(part,-1,1))
    lag=np.where(peak.any(1),peak.argmax(1),part.argmax(1))+lo
    loud=np.sqrt((frames**2).mean(1));ok=(top[:,0]>.55)&(loud>loud.max()*.09)
    return np.where(ok,rate/lag,0)

def measure(a,rate=RATE):
    """Numbers a listener would complain about, and a rough portrait of the voice."""
    import librosa
    hop=rate//100;n=len(a)//hop
    rms=np.sqrt((a[:n*hop].reshape(n,hop)**2).mean(1))+1e-7;db=20*np.log10(rms)
    level=np.percentile(db,88);on=np.flatnonzero(db>level-27)
    if not len(on): return {'seconds':0}
    first,last=on[0],on[-1]
    gap=run=0;pauses=[]
    for k in range(first,last+1):
        if db[k]<level-27: run+=1
        else:
            if run>=16: pauses.append(run/100)
            run=0
    f=pitch(a,rate);v=f[f>0];mid=float(np.median(v)) if len(v) else 0
    m=librosa.feature.mfcc(y=a[first*hop:(last+1)*hop],sr=rate,n_mfcc=20,hop_length=hop)
    keep=db[first:last+1][:m.shape[1]]>level-18;m=m[1:,:len(keep)][:,keep]
    return {'seconds':round((last-first+1)/100,2),'head':round(first/100,2),'tail':round((n-1-last)/100,2),
        'pause':round(max(pauses,default=0),2),'level':round(float(level),1),'floor':round(float(np.percentile(db,3)-level),1),
        'peak':round(float(np.abs(a).max()),3),'clipped':int((np.abs(a)>.985).sum()),
        'end':round(float(db[-3:].max()-level),1),
        'hz':round(mid),'sway':round(float(np.std(12*np.log2(v/mid))),2) if len(v)>9 else 0,
        'timbre':[round(float(x),1) for x in m.mean(1)]}
def apart(a,b):
    """How different two voices are: colour, then height. Below 1 is one person."""
    t=np.linalg.norm((np.array(a['timbre'])-np.array(b['timbre']))[:14])/26
    return round(float(math.hypot(t,12*math.log2(max(a['hz'],50)/max(b['hz'],50))/3.2)),2)
def shape(a,hz,size,rate=RATE):
    """Move a designed voice to another pitch and make the head `size` times
    bigger. The model alone gives every student nearly the same voice."""
    import pedalboard
    from scipy.signal import resample_poly
    semis=12*math.log2(hz/measure(a,rate)['hz'])
    # Playing slower makes the head bigger and lowers the pitch by itself, so
    # only the rest of the pitch is moved with the head kept as it is.
    b=pedalboard.time_stretch(a[None],rate,stretch_factor=size,pitch_shift_in_semitones=semis+12*math.log2(size),high_quality=True,preserve_formants=True)[0]
    b=resample_poly(b,round(size*1000),1000).astype(np.float32)
    return b*min(1,.9/float(np.abs(b).max()))
def read(file):
    a,rate=sf.read(str(file),dtype='float32',always_2d=True)
    return a.mean(1),rate
def shout(k):
    """The same person calling across a street: a higher pitch, more edge, less
    chest. Used as the clip for the calls and answers of the march."""
    f=STORE/'reference'/f'{k}-call.wav';src=STORE/'reference'/f'{k}.wav'
    if not f.exists() or f.stat().st_mtime<src.stat().st_mtime:
        import pedalboard as pb
        c=cast()[k];a,_=read(src);a=shape(a,measure(a)['hz']*(1.13 if c['female'] else 1.24),.985)
        a=pb.Pedalboard([pb.HighpassFilter(140),pb.PeakFilter(2300,5,.8),pb.LowShelfFilter(260,-3.5),pb.Compressor(-22,3,4,90),pb.Limiter(-2)])(a[None],RATE)[0]
        sf.write(f,a*min(1,.85/float(np.abs(a).max())),RATE,subtype='PCM_16')
    f.with_suffix('.txt').write_text(cast()[k]['clip'],'utf8')
    return f
