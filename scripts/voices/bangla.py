"""Compare what was written with what a recogniser heard, by sound.

Whisper spells Bangla by ear: ভাল for ভালো, শিট for সিট, নটা for নয়টা. Both
sides are folded to the sounds of Dhaka speech first, so only a word that
really came out differently counts as an error.
"""
import re,unicodedata

UNITS='শূন্য এক দুই তিন চার পাঁচ ছয় সাত আট নয় দশ এগারো বারো তেরো চৌদ্দ পনেরো ষোলো সতেরো আঠারো উনিশ বিশ একুশ বাইশ তেইশ চব্বিশ পঁচিশ ছাব্বিশ সাতাশ আটাশ ঊনত্রিশ ত্রিশ একত্রিশ বত্রিশ তেত্রিশ চৌত্রিশ পঁয়ত্রিশ ছত্রিশ সাঁইত্রিশ আটত্রিশ ঊনচল্লিশ চল্লিশ একচল্লিশ বিয়াল্লিশ তেতাল্লিশ চুয়াল্লিশ পঁয়তাল্লিশ ছেচল্লিশ সাতচল্লিশ আটচল্লিশ ঊনপঞ্চাশ পঞ্চাশ একান্ন বাহান্ন তিপ্পান্ন চুয়ান্ন পঞ্চান্ন ছাপ্পান্ন সাতান্ন আটান্ন ঊনষাট ষাট একষট্টি বাষট্টি তেষট্টি চৌষট্টি পঁয়ষট্টি ছেষট্টি সাতষট্টি আটষট্টি ঊনসত্তর সত্তর একাত্তর বাহাত্তর তিয়াত্তর চুয়াত্তর পঁচাত্তর ছিয়াত্তর সাতাত্তর আটাত্তর ঊনআশি আশি একাশি বিরাশি তিরাশি চুরাশি পঁচাশি ছিয়াশি সাতাশি আটাশি ঊননব্বই নব্বই একানব্বই বিরানব্বই তিরানব্বই চুরানব্বই পঁচানব্বই ছিয়ানব্বই সাতানব্বই আটানব্বই নিরানব্বই'.split()
def words(n):
    if n<100: return UNITS[n]
    if n<1000: return (UNITS[n//100]+'শো '+(UNITS[n%100] if n%100 else '')).strip()
    if n<100000: return (words(n//1000)+' হাজার '+(words(n%1000) if n%1000 else '')).strip()
    return ' '.join(UNITS[int(d)] for d in str(n))
def spell(text):
    text=text.translate(str.maketrans('০১২৩৪৫৬৭৮৯','0123456789')).replace(',','，') if re.search('[০-৯0-9]',text) else text
    text=re.sub(r'(?<=\d)，(?=\d{2,3}\b)','',text).replace('，',',')
    return re.sub(r'\d+',lambda m:' '+words(int(m.group()))+' ',text)

VOWELS={'ঈ':'ই','ী':'ি','ঊ':'উ','ূ':'ু','ঋ':'রি','ৃ':'রি','ঐ':'ওই','ৈ':'োই','ঔ':'ওউ','ৌ':'োউ','আ':'া','ই':'ি','উ':'ু','এ':'ে','ও':'ো','অ':'ো'}
SAME={'ণ':'ন','ঞ':'ন','ষ':'শ','স':'শ','ছ':'শ','য':'জ','ৎ':'ত','ঙ':'ং','ঃ':'','ঁ':'','ৗ':'','ঽ':''}
LATIN={'tsc':'টিএসসি','library':'লাইব্রেরি','ok':'ওকে','okay':'ওকে','sorry':'সরি','thank you':'থ্যাংক ইউ','hello':'হ্যালো'}
def fold(text):
    text=unicodedata.normalize('NFC',spell(text.lower()))
    for k,v in LATIN.items(): text=text.replace(k,v)
    # NFC keeps the dot of ড় ঢ় য় as a letter of its own.
    text=text.replace('\u09a1\u09bc','র').replace('\u09a2\u09bc','র').replace('\u09af\u09bc','\u09df')
    text=text.replace('ক্ষ','কখ').replace('জ্ঞ','গগ').replace('হ্ব','ওভ').replace('হ্য','জজ')
    text=re.sub('[\u200b-\u200f\u0964\u0965]','',text)
    text=re.sub('্[যব](?![ভব])','্',text)            # silent য-ফলা and ব-ফলা
    text=text.replace('\u09df','')                     # a glide between vowels
    text=''.join(VOWELS.get(c,SAME.get(c,c)) for c in text).replace('্','')
    text=re.sub(r'[^\u0980-\u09ffa-z ]','',text).replace('ো','')   # ভালো and ভাল are one word
    return text
NEAR=[set(p) for p in ('কখ','গঘ','চশ','জঝ','টঠ','ডঢ','তথ','দধ','পফ','বভ','তট','দড','ো','িে','ু ','নং','রল')]
def cost(a,b):
    if a==b: return 0
    return .45 if any(a in s and b in s for s in NEAR) else 1
def distance(a,b):
    row=[i*1. for i in range(len(b)+1)]
    for i,x in enumerate(a,1):
        last,row[0]=row[0],i*1.
        for j,y in enumerate(b,1):
            last,row[j]=row[j],min(row[j]+(.5 if x in 'োিু' else 1),row[j-1]+(.5 if y in 'োিু' else 1),last+cost(x,y))
    return row[-1]
def error(script,heard):
    """Share of the sounds that differ, 0 to 1 and above."""
    a,b=fold(script).replace(' ',''),fold(heard).replace(' ','')
    a,b=re.sub(r'(.)\1',r'\1',a),re.sub(r'(.)\1',r'\1',b)
    return distance(a,b)/max(1,len(a))
def missed(script,heard):
    """For each word how much of it is nowhere in the transcript, 0 to 1. Word
    borders do not matter, Whisper sets its own."""
    b=fold(heard).replace(' ','');b=re.sub(r'(.)\1',r'\1',b);out=[]
    for word in script.split():
        a=re.sub(r'(.)\1',r'\1',fold(word).replace(' ',''))
        if not a: continue
        row=[0.]*(len(b)+1)                            # it may begin anywhere
        for i,x in enumerate(a,1):
            last,row[0]=row[0],i*1.
            for j,y in enumerate(b,1):
                last,row[j]=row[j],min(row[j]+(.5 if x in 'োিু' else 1),row[j-1]+(.5 if y in 'োিু' else 1),last+cost(x,y))
        out.append((word.strip('।?!,…‘’'),min(row)/len(a)))
    return out
def count(text): return len(re.findall(r'[\u0980-\u09ffA-Za-z0-9]+',text))

def loops(heard):
    """After a very short line Whisper likes to write it again and again, or it
    hangs in the last syllable. What it wrote, and what is left without the
    repetitions, if there are any."""
    heard=re.sub(r'(\S{2,6}?)\1{4,}\S*',r'\1',heard.replace('\ufffd',''));w=heard.split();bare=[x.strip(',।?! ') for x in w];n=len(w)
    again=lambda k:all(bare[i]==bare[i%k] or i==n-1 and bare[i%k].startswith(bare[i]) for i in range(k,n))
    return [' '.join(w)]+[' '.join(w[:k]) for k in range(1,n) if again(k)]

if __name__=='__main__':
    for a,b in [('ভালো আছেন?','ভাল আছেন'),('রাত নয়টার পরে সিট পাই না।','রাত ৯টার পরে শীট পাই না'),('ব্যাপারটা এত সহজ না।','বেপারটা এতো সহজ না'),('জলাভূমি ভরাট হয়ে গেছে।','জলাভূমি ভোরাট হয়ে গেছে'),('ঝড়ের রাতে','ঝরের রাতে'),('এই পথটা','ওই রাতটা')]:
        print(round(error(a,b),2),fold(a),'|',fold(b),[(w,round(x,2)) for w,x in missed(a,b)])
