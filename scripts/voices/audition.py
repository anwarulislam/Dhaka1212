"""Let the model design a voice for each character and keep the best one.

  "$PY" scripts/voices/audition.py nabila arif --seeds 2
A candidate is a clip made from a few tags and a seed, moved to the pitch and
the size of head in the cast list. It then has to say one line of its script.
The kept clip is the reference for all other lines of that character. No
recording of a real person is used anywhere.
"""
import argparse,time
from studio import *

FOLDER=STORE/'audition'
REFS=STORE/'reference'
def together(who,plays):
    """Everybody who is ever heard next to this character."""
    return {w for s in plays if any(l['who']==who for l in s['lines']) for w in (l['who'] for l in s['lines'])}-{who}
def probe(who,plays,c):
    """A middling line of this character, or words of the clip without a script."""
    mine=[l.get('say') or l['bn'] for s in plays for l in s['lines'] if l['who']==who and l.get('mood')!='recite']
    mine=[t for t in mine if t not in c['clip'] and count(t)>5] or [c['clip']]
    return sorted(mine,key=lambda t:abs(count(t)-11))[0]
def fault(c,m,e):
    """Low is good. What would make a listener turn away from this voice."""
    out=3*max(0,-e['own']-.14)+.35*len(e['weak'])
    out+=.5*max(0,m['pause']-.55)+max(0,m['floor']+26)*.04+(.6 if m['clipped']>3 else 0)
    out+=max(0,abs(12*math.log2(m['hz']/c['hz']))-1.5)*.2+.3*max(0,1.8-m['sway'])
    return round(out,2)

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('who',nargs='+');p.add_argument('--seeds',type=int,default=2);p.add_argument('--first',type=int,default=1)
    p.add_argument('--keep',type=int,help='keep this seed whatever the numbers say')
    o=p.parse_args();people=cast();plays=scripts();FOLDER.mkdir(parents=True,exist_ok=True);REFS.mkdir(exist_ok=True)
    who=[w for w in (people if o.who==['all'] else o.who) if o.who!=['all'] or not people[w]['seed']]
    t=time.time();tools=[];made=[]
    def voice():
        if not tools: tools.append(Voice())
        return tools[0]
    for w in who:
        c=people[w];test=probe(w,plays,c)
        for seed in ([o.keep] if o.keep else range(o.first,o.first+o.seeds)):
            f=FOLDER/f'{w}-{seed}.wav';g=FOLDER/f'{w}-{seed}-says.wav';made.append((w,seed,f,g,test))
            # A run that was interrupted goes on where it stopped.
            of=json.dumps([c['clip'],c['pace'],c['tags'],c['hz'],c['size'],test],ensure_ascii=False);note=f.with_suffix('.of')
            if note.exists() and note.read_text('utf8')==of and g.exists(): continue
            raw=voice().say(c['clip'],count(c['clip'])/c['pace']+.25,seed*101+sum(map(ord,w)),c['tags'])
            # A man comes out lower than his clip, a woman does not.
            sf.write(f,shape(raw,c['hz']*(1 if c['female'] else 1.1),c['size']),RATE,subtype='PCM_16')
            sf.write(g,voice().say(test,voice().length(test,f,c['clip']),seed,ref=f,ref_text=c['clip']),RATE,subtype='PCM_16')
            note.write_text(of,'utf8')
    print('made %d in %.0f s'%(len(made),time.time()-t),flush=True)
    if tools: mx=tools.pop().mx;let_go(mx)
    # Every candidate says its clip and a line, and all of it is heard at once.
    ear=Ear();each=[(x,t) for w,_,f,g,test in made for x,t in ((f,people[w]['clip']),(g,test))]
    said=dict(zip((x for x,_ in each),ear.hear([read(x)[0] for x,_ in each],[t for _,t in each],write=False)))
    for w in who:
        c=people[w];rows=[]
        for _,seed,f,g,test in (m for m in made if m[0]==w):
            both=[]
            for file in (f,g):
                own,words,_=said[file]
                both.append({**measure(*read(file)),'own':round(own,2),'weak':[x for x,q in words if q<WEAK]})
            m0,m1=both;near=min(((apart(m1,people[x]['face']),x) for x in together(w,plays) if people.get(x,{}).get('face')),default=None)
            rows.append((round(fault(c,m0,m0)+1.5*fault(c,m1,m1)+(max(0,1.1-near[0]) if near else 0),2),seed,m0,m1,near))
        rows.sort(key=lambda r:r[0]);best=rows[0]
        for total,seed,m0,m1,near in rows:
            print(('* ' if seed==best[1] else '  ')+f'{w}-{seed}'.ljust(11),f'fault {total:4.2f} | clip own {m0["own"]:.2f} hz {m0["hz"]} floor {m0["floor"]} | says own {m1["own"]:.2f} hz {m1["hz"]} (want {c["hz"]}) sway {m1["sway"]} pause {m1["pause"]} floor {m1["floor"]}',
                ' '.join(m0['weak']+['/']+m1['weak']),near or '',flush=True)
        m=best[3];c['seed']=best[1];c['face']={'hz':m['hz'],'timbre':m['timbre']}
        a,rate=read(FOLDER/f'{w}-{best[1]}.wav');sf.write(REFS/f'{w}.wav',a,rate,subtype='PCM_16')
        now=cast();now[w]=c;save_json(ART/'cast.json',now)
    print('all in %.0f s'%(time.time()-t))
