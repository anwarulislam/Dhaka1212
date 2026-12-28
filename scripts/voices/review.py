"""Listen to what ships. Cuts every line out of the finished MP3 files by the
times in the data, so a wrong cut, a wrong time or a bad take all show up, and
lets Whisper write down what it hears without knowing the script.

  "$PY" scripts/voices/review.py                 everything not reviewed yet
  "$PY" scripts/voices/review.py library-hours --again
  "$PY" scripts/voices/review.py --calibrate     how good are these ears?
The result is art/voices/review.json, and a list of the lines to doubt.
"""
import argparse,random,time
from studio import *

BOOK=ART/'review.json';OUT=44100
GONE=.4                                              # so much of a word is nowhere in the transcript
def data():
    code="Promise.all(['programmes','lines'].map(f=>import(process.cwd()+'/src/tsc-'+f+'.js'))).then(([p,l])=>process.stdout.write(JSON.stringify({p:p.programmes,l:{...l}})))"
    return json.loads(subprocess.run(['node','-e',code],capture_output=True,text=True,check=True,cwd=ROOT).stdout)
def sound(file):
    raw=subprocess.run(['ffmpeg','-v','error','-i',str(file),'-f','f32le','-ac','1','-ar',str(OUT),'pipe:1'],capture_output=True,check=True).stdout
    return np.frombuffer(raw,np.float32)
def shipped(guests=True):
    """Every spoken line with a function that returns its sound."""
    book=json.loads((ART/'takes.json').read_text('utf8'));d=data();sets=scripts();says={l['id']:l.get('say') for s in sets for l in s['lines']};order={s['id']:[l['id'] for l in s['lines']] for s in sets}
    tsc=ROOT/'public/audio/tsc';march=ROOT/'public/audio/march';tapes={}
    def tape(files):
        key=tuple(files)
        if key not in tapes: tapes.clear();tapes[key]=np.concatenate([sound(f) for f in files])
        return tapes[key]
    def part(files,a,b): return lambda:tape(files)[int(max(0,a-.12)*OUT):int((b+.18)*OUT)]
    for p in d['p']:
        if p.get('silent'): continue
        files=[tsc/(c['id']+'.mp3') for c in p['clips']]
        for name,l in zip(order[p['id']],p['lines']): yield p['id'],name,l,says.get(name),part(files,l['at'],l['to'])
    def flat(v):
        if isinstance(v,dict) and 'bn' in v and 'id' in v and 'lines' not in v and 'calls' not in v: yield v
        elif isinstance(v,(list,dict)):
            for x in (v.values() if isinstance(v,dict) else v): yield from flat(x)
    for name in ('stall','queue','tea','adda','usher','door','scoot','nudge'):
        for l in {l['id']:l for l in flat(d['l'].get(name,[]))}.values():
            if not l.get('silent'): yield name,l['id'],l,says.get(l['id']),part([tsc/(l['id']+'.mp3')],0,l['seconds'])
    for m in d['l'].get('march',[]):
        for c in m['calls']:
            for l in (c['call'],c['answer']):
                if not l.get('silent'): yield 'march',l['id'],l,None,part([march/(l['id']+'.mp3')],0,l['seconds'])
        a=m.get('address')
        for i,l in enumerate(a['lines'] if a else []): yield 'march',f'march-{m["id"]}-say-{i+1}',l,None,part([march/(a['id']+'.mp3')],l['at'],l['to'])
    # Lines of other parts of the game, one file each. Their length is the file's.
    for s in sets if guests else []:
        for l in s['lines'] if s['kind']=='guest' else []:
            file=ROOT/s['folder']/(l['label']+'.mp3')
            # A long line was spoken in pieces, the builder noted where they lie.
            if file.exists(): yield s['id'],l['id'],l,l.get('say'),part([file],*book.get(l['id'],{}).get('at',(0,99)))

NEAR=dict(zip('কখগঘচছজঝটঠডঢতথদধপফবভরলনমশস','খকঘগছচঝজঠটঢডথতধদফপভবলরমনসশ'))
def calibrate(ear,known,size=70):
    """How far can these ears be trusted? The sound stays, the text gets one
    wrong word, or one wrong consonant. Prints how often that is noticed, and
    how often the ears complain about the real text."""
    d=random.Random(1212);right=[];other=[];near=[];means=[];lost=[[],[],[]]
    lines=[k for k in known if count(k[2]['bn'])>3];pool=[w for _,_,l,_,_ in lines for w in l['bn'].strip('।?!').split() if len(w)>3]
    some=d.sample(lines,min(size,len(lines)));clips=[cut() for *_,cut in some];texts=[l['bn'] for _,_,l,_,_ in some];swap=[];bend=[]
    for text in texts:
        w=text.split();i=d.choice([i for i in range(len(w)) if len(w[i])>3] or [0]);was=w[i];k=count(' '.join(w[:i+1]))-1
        w[i]=next(o for o in iter(lambda:d.choice(pool),None) if o[:2]!=was[:2]);swap.append((k,w[i],' '.join(w)))
        spots=[j for j,c in enumerate(was) if c in NEAR and was[j+1:j+2]!='্' and was[j-1:j]!='্']
        j=d.choice(spots or [0]);w[i]=was[:j]+NEAR.get(was[j],was[j])+was[j+1:] if spots else was;bend.append((k,w[i] if spots else None,' '.join(w)))
    real=ear.hear(clips,texts,OUT)
    for (_,name,*_),text,(own,words,heard) in zip(some,texts,real): right+=[(x,w,name) for w,x in words];lost[0]+=[(x,w,name) for w,x in missed(text,heard)]
    for (k,word,_),(own,words,_),(first,_,heard) in zip(swap,ear.hear(clips,[t for *_,t in swap],OUT,write=False),real):
        other.append(words[min(k,len(words)-1)][1]);means.append(first-own);lost[1].append(missed(word,heard)[0][1])
    for (k,word,_),(own,words,_),(*_,heard) in zip(bend,ear.hear(clips,[t for *_,t in bend],OUT,write=False),real):
        if word: near.append(words[min(k,len(words)-1)][1]);lost[2].append(missed(word,heard)[0][1])
    n=len(right);print(f'{size} lines, {n} words. The mean of a line falls by {np.mean(means):.2f} with one wrong word.')
    for line in (-1,-1.5,-2,-2.5,-3,-4,-5,-6):
        print(f'  below {line:4}: wrong word {np.mean([x<line for x in other]):.0%}, wrong consonant {np.mean([x<line for x in near]):.0%}, real text {np.mean([x<line for x,_,_ in right]):.1%} of the words')
    for line in (.1,.2,.3,.4,.5,.6,.7):
        print(f'  missing {line}: wrong word {np.mean([x>line for x in lost[1]]):.0%}, wrong consonant {np.mean([x>line for x in lost[2]]):.0%}, real text {np.mean([x>line for x,_,_ in lost[0]]):.1%} of the words')
    for x,w,name in sorted(right)[:24]: print(f'  {x:6.2f} {w}  {name}')
    for x,w,name in sorted(lost[0])[::-1][:24]: print(f'  {x:6.2f} {w}  {name}')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('names',nargs='*');p.add_argument('--again',action='store_true');p.add_argument('--calibrate',action='store_true');p.add_argument('--minutes',type=float,default=4)
    o=p.parse_args();t0=time.time();book=json.loads(BOOK.read_text('utf8')) if BOOK.exists() else {};takes=json.loads((ART/'takes.json').read_text('utf8'))
    known=list(shipped())
    if o.calibrate: calibrate(Ear(),list(shipped(guests=False)));sys.exit()
    def stamp(name,l): return takes.get(name,{}).get('take','')+'|'+l['bn']
    todo=[k for k in known if (not o.names or k[0] in o.names or k[1] in o.names) and (o.again or book.get(k[1],{}).get('of')!=stamp(k[1],k[2]))]
    ear=Ear() if todo else None;done=0
    while done<len(todo) and time.time()-t0<o.minutes*60:
        part=todo[done:done+24];done+=len(part)
        for (_,name,l,say,_),(own,words,heard) in zip(part,ear.hear([k[4]() for k in part],[[k[2]['bn'],k[3] or k[2]['bn']] for k in part],OUT)):
            # Figures are compared as they are spoken.
            text=say if say and re.search('[০-৯]',l['bn']) else l['bn'];heard=min(loops(heard),key=lambda h:error(text,h))
            book[name]={'of':stamp(name,l),'bn':l['bn'],'heard':heard,'own':round(own,2),'err':round(error(text,heard),2),
                'weak':[w for w,x in words if x<WEAK],'gone':[w for w,x in missed(text,heard) if x>GONE]}
    save_json(BOOK,{k:book[k] for k in [n for _,n,*_ in known] if k in book})
    shown=[(n,book[n]) for part,n,*_ in known if n in book and (not o.names or part in o.names or n in o.names)]
    bad=[(n,b) for n,b in shown if b['weak'] or b.get('gone') or b['err']>.34]
    for n,b in bad: print(f'  {n:30} own {b["own"]:.2f} err {b["err"]:.2f} {" ".join(b["weak"])} / {" ".join(b.get("gone",[]))}\n     {b["bn"]}\n     {b["heard"]}')
    print(f'reviewed {done}, {len(todo)-done} left. {len(shown)} lines, {len(bad)} to doubt, mean own {np.mean([b["own"] for _,b in shown] or [0]):.2f}, mean err {np.mean([b["err"] for _,b in shown] or [0]):.2f}, {time.time()-t0:.0f} s')
