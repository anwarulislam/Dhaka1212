"""Speak every line of the scripts in the voice of its character, listen to the
result with Whisper and a ruler, and try again where it is not good enough.

  "$PY" scripts/voices/speak.py library-hours recital --minutes 4
A name is a script, a character or one line. A run stops by itself after the
given minutes and says what is left, so it fits into one turn of the shared
Mac. Takes are kept in .sound/living/takes, the best one becomes the master
.sound/living/<line>.wav, and art/voices/takes.json remembers how it scored.
"""
import argparse,hashlib,shutil,time
from studio import *

TAKES=STORE/'takes';BOOK=ART/'takes.json';JUDGED=TAKES/'judged.json'
TRIES=5
def text_of(l): return l.get('say') or l['bn']
def stamp(l,c):
    """Changes with the words, the voice or the way of speaking."""
    raw=[text_of(l),l.get('mood'),l.get('pace'),c['tags'],c['seed'],c['hz'],c['size'],c['clip'],l.get('take')]
    return hashlib.sha1(json.dumps(raw,ensure_ascii=False).encode()).hexdigest()[:10]
def reference(l):
    """The clip and the words of it. Verse and shouting have clips of their own."""
    who=l['who'];slow=STORE/'reference'/f'{who}-{l.get("mood")}.wav'
    if l.get('mood')=='call': shout(who)
    if l.get('mood') and slow.exists(): return slow,slow.with_suffix('.txt').read_text('utf8')
    return STORE/'reference'/f'{who}.wav',None

def seed_of(l,n): return 1000+n*37+len(l['id'])+1009*(l.get('take') or 0)+round(100*(l.get('pace') or 0))
def seconds_for(voice,l,c,seed):
    ref,words=reference(l);s=voice.length(text_of(l),ref,words or c['clip'])
    n=count(text_of(l));pace=l.get('pace') or (1 if words else {'recite':.8}.get(l.get('mood'),1))
    s=max(s,n/3.4)/pace                                  # nobody has to gabble
    # A second try gets a little more or less time as well as another seed.
    return max(.8,s*(1,1.08,.94,1.15,1)[seed%5])

def faults(l,m,usual):
    """Reasons to try again, each with its weight."""
    n=count(text_of(l));out=[];t=text_of(l);slow=l.get('mood')=='recite'
    # The mean only finds a line that is unclear as a whole, `weak` finds the
    # wrong word. Whisper guesses less well without a sentence around it.
    sure=-.48 if n>4 else -.6 if n>2 else -.75
    if m['own']<sure: out.append(('words',min(3,2.4*(sure-m['own'])+.4)))
    if m['weak']: out.append(('weak '+' '.join(m['weak']),.8*len(m['weak'])))
    pace=n/max(.2,m['seconds']-.6*max(0,m['pause']-.3))
    if n>3 and pace>(3 if slow else 3.7): out.append((f'fast {pace:.1f}',pace-(2.8 if slow else 3.4)))
    # Long words take longer, so a line of them is slow only by its letters.
    if n>3 and pace<(1.0 if slow else 1.65) and len(t)*pace/n<9.5: out.append((f'slow {pace:.1f}',1.2*((1.2 if slow else 1.9)-pace)))
    stops=sum(t.count(x) for x in '।?!,…')
    if m['pause']>(1.5 if slow else 1.05 if stops>1 else .7): out.append((f'pause {m["pause"]}',m['pause']-.5))
    # Speech that is still loud at the very end was cut off by the clock.
    if m['end']>-13: out.append((f'cut {m["end"]}',.5+.1*(m['end']+13)))
    if m['clipped']>40: out.append(('clipped',.5))         # two milliseconds, fewer nobody hears
    if m['floor']>-22 and m['seconds']>1.5: out.append((f'noise {m["floor"]}',.05*(m['floor']+22)+.2))
    if n>4 and usual:
        d=abs(12*math.log2(m['hz']/usual)) if m['hz'] else 9
        # A student who is suddenly four tones higher is somebody else.
        if d>3.4: out.append((f'pitch {m["hz"]}',.2+.22*(d-3)))
        if m['sway']<1.3: out.append(('flat',.4))
    return out

VERSE='অন্ধকার নামে ধীরে। নদীর ওপর, নৌকার ওপর, আমাদের না-বলা কথার ওপর।'
def verse(names,people,seeds=4):
    """A slow clip of the same voice reading a line of verse. Lines marked
    mood=recite continue from it, so they keep its pauses and its calm."""
    voice=Voice();made=[]
    for w in names:
        for seed in range(seeds):
            f=TAKES/f'{w}-recite.{seed}.wav';made.append((w,f));c=people[w]
            sf.write(f,voice.say(VERSE,count(VERSE)/(1.62,1.75,1.5,1.85)[seed%4],400+seed*53,ref=STORE/'reference'/f'{w}.wav',ref_text=c['clip']),RATE,subtype='PCM_16')
    mx=voice.mx;voice=None;let_go(mx);ear=Ear();best={}
    for (w,f),(own,words,_) in zip(made,ear.hear([read(f)[0] for _,f in made],[VERSE]*len(made),write=False)):
        a,rate=read(f);m=measure(a,rate);face=people[w]['face']
        off=abs(12*math.log2(m['hz']/face['hz'])) if m['hz'] else 9
        # Clear words first, then pauses you can hear, movement in the voice, and the same person.
        bad=2.5*max(0,-own-.12)+.8*sum(x<WEAK for _,x in words)+abs(m['pause']-.6)*.8+.12*max(0,4-m['sway'])+.3*max(0,off-2)
        print(f'  {w} {f.stem.split(".")[-1]} {bad:.2f} own {own:.2f} {m["seconds"]} s pause {m["pause"]} hz {m["hz"]} of {face["hz"]} sway {m["sway"]}')
        if w not in best or bad<best[w][0]: best[w]=(bad,f)
    for w,(_,f) in best.items():
        out=STORE/'reference'/f'{w}-recite.wav';shutil.copyfile(f,out);out.with_suffix('.txt').write_text(VERSE,'utf8')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('names',nargs='+');p.add_argument('--minutes',type=float,default=4)
    p.add_argument('--again',action='store_true',help='one more take even for good lines');p.add_argument('--steps',type=int,default=32)
    p.add_argument('--verse',action='store_true',help='make the slow reference for these characters')
    o=p.parse_args();people=cast();plays=scripts();TAKES.mkdir(parents=True,exist_ok=True)
    if o.verse: verse(o.names,people);sys.exit()
    book=json.loads(BOOK.read_text('utf8')) if BOOK.exists() else {}
    judged=json.loads(JUDGED.read_text('utf8')) if JUDGED.exists() else {}
    lines=[l for s in plays for l in s['lines'] if o.names==['all'] or s['id'] in o.names or l['who'] in o.names or l['id'] in o.names or s.get('kind') in o.names]
    lines=[l for l in lines if people.get(l['who'],{}).get('seed')]
    # First things first: the scripts in the order they were asked for.
    turn={n:i for i,n in enumerate(o.names)};of={l['id']:s['id'] for s in plays for l in s['lines']};lines.sort(key=lambda l:turn.get(of[l['id']],len(turn)))
    t0=time.time();left=lambda:o.minutes*60-(time.time()-t0)
    def takes(l): return sorted(TAKES.glob(f'{l["id"]}.{stamp(l,people[l["who"]])}.*.wav'),key=lambda f:int(f.stem.split('.')[-1]))
    whose={l['id']:(l['who'],l.get('mood')) for s in plays for l in s['lines']};clip_hz={}
    def usual(l):
        """The pitch this character mostly speaks at in this mood, from all takes
        so far, or of the clip the lines continue from."""
        key=l['who'],l.get('mood');hz=[m['hz'] for n,m in judged.items() if whose.get(n.split('.')[0])==key and m['hz']]
        if len(hz)>5: return float(np.median(hz))
        if not l.get('mood'): return (people[l['who']].get('face') or {}).get('hz')
        if key not in clip_hz: clip_hz[key]=measure(*read(reference(l)[0]))['hz']
        return clip_hz[key]
    def score(l,f):
        m=judged[f.name];bad=faults(l,m,usual(l))
        return round(sum(x for _,x in bad)+.3*max(0,-m['own']-.1),2),[w for w,_ in bad]
    def best(l):
        known=[(*score(l,f),f) for f in takes(l) if f.name in judged]
        return min(known,key=lambda k:k[0]) if known else None
    def stuck(l):
        """The same word in three takes: another seed will not help."""
        bad=[set(judged[f.name]['weak']) for f in takes(l) if f.name in judged]
        return len(bad)>2 and set.intersection(*bad)
    def wants(l):
        b=best(l);n=len(takes(l))
        return n==0 or (b and b[0]>.35 and n<TRIES and not stuck(l))
    if o.again: todo=lines
    else: todo=[l for l in lines if wants(l)]
    # A round is speaking for a while, then listening to all of it.
    voice=Voice() if todo else None;fresh=[]
    for l in todo:
        if left()<20+3*len(fresh): break                   # time to listen to all of it
        c=people[l['who']];ref,words=reference(l);n=len(takes(l));seed=n
        a=voice.say(text_of(l),seconds_for(voice,l,c,seed),seed_of(l,seed),ref=ref,ref_text=words or c['clip'],steps=o.steps)
        f=TAKES/f'{l["id"]}.{stamp(l,c)}.{seed}.wav';sf.write(f,a,RATE,subtype='PCM_16');fresh.append(l)
    if voice:
        mx=voice.mx;voice=None;let_go(mx);print(f'spoke {len(fresh)} of {len(todo)} in {time.time()-t0:.0f} s',flush=True)
    silent=[(l,f) for l in lines for f in takes(l) if f.name not in judged]
    ear=Ear() if silent else None
    # Words spelled out for the voice look odd to the ear, so both count.
    for (l,f),(own,words,_) in zip(silent,ear.hear([read(f)[0] for _,f in silent],[[text_of(l),l['bn']] for l,_ in silent],write=False) if ear else []):
        m={**measure(*read(f)),'own':round(own,2),'weak':[w for w,x in words if x<WEAK]};m.pop('timbre',None)
        judged[f.name]=m
    save_json(JUDGED,judged)
    good=0;doubt=[]
    for l in lines:
        b=best(l)
        if not b: continue
        x,why,f=b;m=judged[f.name];shutil.copyfile(f,STORE/(l['id']+'.wav'))
        book[l['id']]={'text':text_of(l),'take':f.name.split('.',1)[1][:-4],'tries':len(takes(l)),'own':m['own'],'seconds':m['seconds'],'hz':m['hz'],**({'doubt':why} if x>.35 else {})}
        good+=x<=.35
        if x>.35: doubt.append((l,m,x,why))
    known={l['id'] for s in plays for l in s['lines']}
    save_json(BOOK,{k:book[k] for k in sorted(book) if k in known})
    for l,m,x,why in doubt: print(f'  {l["id"]:32} {x:.2f} tries {len(takes(l))} own {m["own"]} {"; ".join(why)}  {l["bn"]}')
    rest=[l for l in lines if wants(l)]
    print(f'{good} of {len(lines)} good, {len(doubt)} doubtful, {len(rest)} still to speak, {time.time()-t0:.0f} s')
