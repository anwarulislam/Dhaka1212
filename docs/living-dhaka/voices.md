# Voices of the living city

What people say in the TSC hall, at the ফুচকা van, at the tea stall, on the
student march, in the campus election and in the districts: who says it, how the
sound was made, what was checked, what was not. The words are in [`art/voices`](../../art/voices/README.md), with a guide
for recording a line with a real person.

## Licence: placeholders only

Every voice here was made on this Mac by OmniVoice. Its code is Apache 2.0, but
**the model weights are CC BY-NC**, because of the data it was trained on (model
card, section “License”, read 27 December 2026). So all speech, the laughter, the
murmur and the answers of the march are placeholders for a **non-commercial
build**. A build that is sold, carries advertising or belongs to a paid product
needs recordings of real speakers first.

- No real person was used as a reference, and nobody is imitated. A voice starts
  from a few words (“female, young adult, moderate pitch”) and a number. The clip
  the model makes from that is moved to its own pitch and head size, and becomes
  the reference for that character’s other lines.
- No stored voice, project or server of the voice program was opened, and no
  recording from the owner’s folders was used.
- Applause, chairs, the microphone taps, sleeves and the dying sound system are
  computed in `scripts/voices/foley.mjs`. They are ours, no licence attached.
- All texts, the poems included, were written for this game. All characters are
  fictional. No real party, slogan or chant is quoted.

<!-- numbers, written by scripts/voices/report.mjs -->
## What there is to hear

| Programme | Kind | Length | Who speaks | Words a second |
| --- | --- | --- | --- | --- |
| রাতভর লাইব্রেরি?<br>A library open all night? | debate | 2:54 | Nabila, Arif, Mitu, Sohel | 2.8 |
| বৃষ্টির পানি যায় কোথায়?<br>Where does the rain go? | lecture | 2:57 | Rehana, Tushar, Shapla | 2.5 |
| আবৃত্তির মহড়া<br>Recital rehearsal | rehearsal | 2:37 | Mansur, Tithi, Fahim | 2.4 |
| সিটটা কার?<br>Whose bed is it? | forum | 2:57 | Rakib, Nasima, Rupa | 2.5 |
| ছবির পরে কথা<br>After the film | film | 2:35 | Orpa, Dipto, Nusrat | 2.6 |
| তিন কবি, এক মাইক<br>Three poets, one microphone | poetry | 2:51 | Emon, Meghla, Touhid, Jui | 2.2 |
| ঘাস ছিল আলাদা<br>The grass was separate | drama | 2:36 | Shiuli, Tutul, Joya, Roni | 2.7 |
| খালি হলে<br>The empty hall | night | 2:36 | Kashem bhai, Ila | 2.5 |
| মঞ্চ গোছানো হচ্ছে<br>Setting the stage | changeover | 0:46 | Labonno, Kashem bhai, Tuhin | 2.7 |
| একটা চাবি পাওয়া গেছে<br>Found: one bunch of keys | changeover | 0:41 | Labonno, Kashem bhai, Tuhin | 2.8 |
| ফ্যানের সুইচ কোনটা?<br>Which switch is the fan? | changeover | 0:45 | Kashem bhai, Tuhin, Labonno | 2.7 |
| স্বাগতম<br>Welcome | welcome | 0:16 | Labonno | 2.4 |

7 talks of 19:27 together, 3 changeovers between them. A public day of the hall takes 22 minutes of play. 41 voices with a name, 21 women and 20 men.

| Outside | Lines | Sound |
| --- | --- | --- |
| ফুচকা van, the seller | 20 | 1:07 |
| In the queue, two students | 23 | 0:55 |
| Tea stall, the tea seller | 10 | 0:32 |
| Friends at the tea stall: Where is the umbrella?, conversation | 16 | 0:40 |
| Friends at the tea stall: The play tonight, conversation | 19 | 0:39 |
| Friends at the tea stall: The results are out, conversation | 19 | 0:37 |
| Hall door, usher, and a neighbour who moves over | 14 | 0:42 |
| A friend, nudges towards the hall, the canteen and the election | 9 | 0:28 |
| March: Beds by the rules | 6 calls and answers, one speech of 11 lines | 0:16 and 0:47 |
| March: A fair plate | 6 calls and answers, one speech of 11 lines | 0:17 and 0:51 |
| March: A last bus home | 6 calls and answers, one speech of 10 lines | 0:16 and 0:46 |

Mono MP3, 64 kbit/s, 44.1 kHz. Programmes 11.2 MB, short lines 2.7 MB, march 1.5 MB.

The election brings 248 lines of its own (`art/voices/lines/election.json`). All are spoken, by 27 more voices, 11 women and 16 men: 13:50 in `public/audio/election/`, 6.4 MB.

| In the city | Lines | Spoken | Voices | Sound | Size |
| --- | --- | --- | --- | --- | --- |
| `arrivals` | 68 | 68 | 25 | 2:09 | 1.0 MB |
| `bijoy` | 67 | 67 | 13 | 4:33 | 2.1 MB |
| `campus-south` | 53 | 53 | 19 | 2:07 | 1.0 MB |
| `campus-west` | 152 | 152 | 42 | 5:30 | 2.6 MB |
| `civic` | 21 | 21 | 3 | 1:50 | 0.8 MB |
| `gulshan-banani` | 156 | 156 | 37 | 6:00 | 2.8 MB |
| `old-lanes` | 129 | 129 | 26 | 6:16 | 2.9 MB |
| `uttara-nikunja` | 152 | 152 | 37 | 6:03 | 2.8 MB |
| together | 798 | 798 | 63 | 34:27 | 15.9 MB |

53 of these voices are borrowed from the hall, the stalls and the election, 10 were made for the districts.
<!-- end of numbers -->

## The districts

The people of the old lanes, Uttara and Nikunja, Gulshan and Banani, the airport,
the campus outside the hall, the July memorial museum, the Parliament and Bijoy
Sarani are passers-by with two or three sentences each. They did not get 160 new
voices. `scripts/voices/lines.mjs` lists every one of them with a voice from the
cast that fits their sex, age and temper. Two people of one place never have
voices that sound alike, by the measure of `audition.py`, and nobody borrows the
voice of Parul, a host or a candidate.

Ten voices were made for them, `city-…` in `cast.json`: three boys and a girl,
two men over seventy, a cook, a neighbour, the loudspeaker of the airport and
the presenter of the planetarium. OmniVoice is worst at children. The boys sound
young rather than ten years old, and the girl was the hardest to understand.

Each part has one voice at a time, as before. A line that is being spoken lets
the next one wait, so a slow speaker is never cut off by an answer. In the open
street a voice fades more slowly with the distance than in the hall, because
beside the road at the airport the quieter half of a talk was lost in the traffic.

What stays a caption: the date over the dome of the planetarium, because it is
put together while the game runs. The rest is recorded in all its variants: ten
cities for the loudspeaker of the airport, which leaves the minute of the landing
to the board, and the forty-odd sentences that the sky of a year can ask for.

## How a line is made and checked

1. `speak.py` speaks it in the voice of its character, 32 steps, fixed seeds.
2. Whisper large-v3 listens, offline. It is asked how likely exactly these words
   are, given the sound, and at which word it would much rather have heard
   something else. That finds a swallowed or twisted word that an average hides.
3. A ruler measures pace, the longest pause, noise in the pauses, a cut end,
   clipping, and how far the pitch has drifted from the character.
4. If anything is off, it is spoken again with another seed and slightly more or
   less time, up to five times. The best take stays, and a line that is still
   not good keeps its doubt in `art/voices/takes.json`.
5. `build.mjs` cuts rumble below 75 Hz and the faint breath many takes begin
   with, brings each line to the same loudness, catches peaks, lays the lines out
   with the pauses from the script, and writes the times of that edit into the
   data. So a caption changes when the voice does, not when somebody guessed it
   would.
6. `review.py` cuts every line back out of the finished MP3 files by the times in
   the data and lets Whisper write down what it hears without knowing the text.
   That is the last word about a line, `art/voices/review.json`.

The laughter, the murmur and the answers of the march are many of these voices at
once. Each is made alone (20 steps, which measured no worse than 32) and then
mixed at its own distance. In an answer nine people follow one clear voice
syllable by syllable, a few hundredths of a second early or late. In the first
version everybody kept their own beat, 55 ms apart on average, and Whisper could
write down 5 of the 18 answers. In the files that ship it is 16 now. `crowd.py`
draws nine ways to stand in the street and keeps the one that is understood best,
so the same ears chose and judged. A listener may find it less clear.

Seeds follow from `cast.json` and the number of the take, so the same commands
make the same sound again. Three reference clips and two lines made a second time
were the same to the last bit.

**How good are these ears?** `review.py --calibrate` keeps the sound of 70 lines
and puts one wrong word into the text of each: 94 % are noticed. With a single
wrong consonant (ত for থ, র for ল) it is 68 %. The real text sets off the alarm
at 0.5 % of its words. So a wrong word hardly slips through, and about one wrong
sound in three does. A second alarm, for words that are missing in the
transcript, goes off at another 1.7 % of the real words.

What this cannot tell: whether a sentence *sounds* like a student at TSC. A
machine that reads Bangla well still gets the melody of a question, a name or a
joke wrong, and Whisper accepts an accent that a listener would smile at.
**Nobody who speaks Bangla has listened to any of this.** That is the most
important open point, before any more lines are made.

<!-- doubts, written by scripts/voices/report.mjs -->
## Lines Whisper could not confirm

1562 lines were cut back out of the finished files and transcribed. 1396 passed. The mean difference between script and transcript, by sound, is 0.06 (0 is the same, 1 is nothing in common). For these 166 the ears doubt a word. Some are Whisper’s own trouble with everyday spellings, some may be slurred. A listener should start here.

| Line | Script | In doubt | Whisper wrote |
| --- | --- | --- | --- |
| `library-hours-19-mitu` | আমার প্রস্তাব অন্য। লাইব্রেরি এগারোটা পর্যন্ত থাকুক, লোক বাড়িয়ে, পালা করে। | লোক | আমার প্রস্তা বন্নো, লাইব্রেরি এগারোটা পোড্যন্ত থাকুক, লোগ্ বাডিয়ে পালা করে। |
| `library-hours-33-nabila` | লাইব্রেরি কত রাত পর্যন্ত, সে তর্ক চলুক। কিন্তু শেষ বাস আর হলের পড়ার ঘর? | ঘর | লাইব্রেরি কতো রাত পরজন্ত সে তরকো চলুক, কিন্তু শেষ্বাশ আর হলের পরার ঘার? |
| `city-water-17-rehana` | পান্থপথের নিচেও একটা খাল ছিল। ওই রাস্তায় হাঁটা মানে একটা খালের ওপর দিয়ে হাঁটা। | ওই | পান্থপথের নিচে ও একটা খাল ছিলো, ওই রাস্তায় হাটা, মানে একটা খালের উপর দিয় হাটা। |
| `city-water-26-rehana` | মানে, শহরের ভেতরে একটা বড় স্পঞ্জ। এমন জায়গা আমাদের আরও দরকার। | বড় | মানে, সহরের ভিতুরে একটা বডো স্পন্জ। এমন জায়গা আমাদের আরো দর্কার। |
| `recital-21-fahim` | তোমরা যারা বলো শহর ঘুমিয়ে গেছে, তোমরা তার মুখ দেখেছ, চোখ দেখোনি। | চোখ | তম্রা জারা বলো সহর ঘুমিয় গাছে, তম্রা তার মুক দেখেছো, চোক দেখনি। |
| `recital-33-mansur` | শেষ সারি কান পাতবে। ওটাই তো চাই। | পাতবে | সেস সারি কান পাদে, ওটাইতো চাই। |
| `seat-forum-11-rakib` | গণরুম তো কাগজে উঠে গেছে, ম্যাডাম। রূপাদেরটার নাম এখন বড় রুম। | বড় | গনোরুম তো কাগজে উঠে গাছে মেডাম, রুপাদেটা নাম এখন বডো রুম। |
| `seat-forum-19-rupa` | সিটের জন্য কার কাছে যাব? একেকজন একেক আপুর নাম বলে। | একেকজন | সিটের জন্য কার কাছে জাবো? একেক জন একেক আপর নাম বলে। |
| `seat-forum-28-nasima` | উঠে যাবে, খুব তাড়াতাড়ি। | খুব | উঠে জাবে খোপ তারা তাডি। |
| `seat-forum-30-nasima` | রবিবার। রবিবার বিকাল পাঁচটা। সবাই শুনেছেন, আমি আর পালাতে পারব না। | না | রোবিবার রোবিবার বিকল পাছটা সবাই সুনেছেন আমি আর পালাতে পারো না। |
| `short-film-13-nusrat` | নতুন লিফটে বোতাম নিজে নিজে জ্বলে। তাও চাচা হাত বাড়ায়, অভ্যাসে। | বাড়ায় | নতুন লিফ্টে বোতাম নিজে নিজে জলে, তাও চাচা হাদ বডায় অব্ভাশে। |
| `short-film-23-orpa` | কারণ ওইটা আসল। শুটিংয়ের মধ্যে সত্যি সত্যি কারেন্ট গেছে। আমরা চারজন ভিতরে। | গেছে | কারণ ওইটা আস্ট, শুটিংগের মধ্যে সত্তি সত্তি কারেন্ট কে ছে। আমরা চার জন ভিতোরে। |
| `short-film-31-nusrat` | নামার সময় আজকে আমি সিঁড়ি দিয়া নামব। | নামার | নানার সময় আজকে আমি শীরি দিয়া নামবু। |
| `drama-01-shiuli` | সবাই জায়গায় যান। তৃতীয় দৃশ্য। বাড়িওয়ালা আসছে ভূতের কাছে ভাড়া চাইতে। | বাড়িওয়ালা | সবাই জাই গাই জান, তৃতিয় দ্রিশ্য, বাডি উলা আস্ছে ভুতের কাছে ভারা চাইকে। |
| `drama-04-joya` | আপু, আমি কি সাদা চাদরটা পরব? নাকি চাদর ছাড়াই ভূত? | পরব | আপু, আমি কি সাদা চাদোর্টা পার্বো, না কি চাদোর ছারাই ভুতো? |
| `drama-06-shiuli` | রনি, এইবার ঢোকো। | ঢোকো | রনী এই বার ধোকো। |
| `drama-07-roni` | এই যে, কে আছ ভিতরে? আমি এই বাড়ির মালিক! | আছ | এই যে কে আজ ভিতরে আমি এই বাড়ির মালিক। |
| `drama-10-joya` | আমি ভূত। একশ বছর ধরে এই ঘরে আছি। | বছর | আমি ভুত। এক্ষো বচ্ছন ধরে এই ঘরে আছি। |
| `drama-14-tutul` | গ্যাস বিল আলাদা। | আলাদা | গেস বিলালাদা |
| `drama-30-shiuli` | এই তো! এইটা স্ক্রিপ্টেও নাই। এখন ওইভাবে বলো। | এইটা | এইতো, এটা স্কৃপ্টে ও নাই, এখন ওই ভাবে বলো। |
| `drama-35-tutul` | আপু, এই লাইন তো স্ক্রিপ্টে নাই! | স্ক্রিপ্টে | আপনে এই লাইন তো script এ নাই। |
| `drama-37-joya` | আপু, ভূত কিন্তু রসিদও চাইতে পারে। একশ বছরে একটাও দেয় নাই। | বছরে | আপু ভুদ কিন্তু রোষিদ চাইতে পারে, এক্ষো বছ্ছরে একটা দায় নাই। |
| `night-01-kashem` | হ্যালো, হ্যালো। এক, দুই। মাইক টেস্টিং। এক, দুই, তিন। | হ্যালো | হলো হলো, এক দুই মাইক টেস্টিং, এক দুই তীন। |
| `night-14-kashem` | বাচ্চাটাও কোলে ছিল। একটু পানি খাওয়াইলাম, তারপর বোতল দিলাম। | একটু | বাচ্চাতা ও কোলে ছিলো, এক্টু পানি খা঵াইলাম, তার পর বতল দিলাম। |
| `night-25-ila` | তাহলে আজকের তারিখে কী লিখব? | লিখব | তাহলে আজকে তারিখে কি নিখব? |
| `change-keys-08-labonno` | কয় কাপ? | the line as a whole | কোই কাপ |
| `change-switch-07-labonno` | মা, আমি মঞ্চে। হ্যাঁ, মাইকে। হ্যাঁ, খাইছি। রাখি। | হ্যাঁ | মা আমি মন্ছে হে মাইকে, হে খাইছি রাখি। |
| `stall-rain-1` | বৃষ্টি নামছে, ছাতার নিচে আসেন। ভিজলে ফুচকা আর ফুচকা থাকে না। | নামছে | বৃষ্টি নম্ছে ছাতার নিচে আসেন, ভিজলে পুছকা আর পুছকা থাকে না। |
| `queue-order-3` | মামা, আমারটায় পেঁয়াজ দিয়েন না। | না | মামা, আমটে পেয়াজ দিয়ন্ন। |
| `queue-eat-3` | কথা পরে। আগে মুখেরটা শেষ করেন। | আগে | কথা পরে, আংগে মুখেরতা শেষ্ট করিন। |
| `queue-hot-2` | আপনার মুখ তো লাল হয়ে গেছে! পানি না, একটু টক খান, কমবে। | হয়ে | আপনার মুক তো লাল হোয় গেছে, পানি না এক্টু টকখান কমে। |
| `tea-call-1` | রং চা, দুধ চা, আদা চা! বসেন, বেঞ্চ খালি আছে। | রং | রাং চা, দুচ চা, আদা চা বসেন, বেঞ্চ খালি আছে। |
| `adda-umbrella-02` | কোনটা? ওই হলুদটা? | ওই | কন্টা, হলুট্টা, |
| `adda-drama-10` | তিন মাস। তোদের বলি নাই, কারণ তোরা আসবি, সামনে বসবি, আর হাসবি। | মাস | তাদের বলি নাই, কারন তোরা আজ্বি, সামনে বশোবি আর হাজ্বি। |
| `adda-drama-17` | আচ্ছা, যাব। দূরে বসব। গাছ দূর থেকেই ভালো দেখায়। | দূরে | আছ্ছা জাবো, দুরে বশমো, গাজ দুর্থেকেই ভালো দেখাই। |
| `adda-drama-19` | তুললে পাতা দিয়ে মুখ ঢাকব। | ঢাকব | তুল্লে পাতা দিয়ে মুক ধাগবো। |
| `adda-results-18` | চায়ের দাম কে দিবে? | চায়ের | চায় দম কে দিবে? |
| `adda-results-19` | যে পাস করছে। মানে, তিনজনই। | মানে | জে পাস করছে তিন জনি, |
| `friend-hall-2` | হলে একটু ঢুকি? দশ মিনিট বসব, খারাপ লাগলে বের হয়ে আসব। | দশ | হলে ক্টু ধুকি, দাস মিনিট বোসম, খারাপ লাগলে বের হোয়ে আসুম। |
| `friend-hall-3` | বোর্ডটা দেখো তো, এরপর কী আছে। | বোর্ডটা | বোট্টে দেখো তো এর পড কিযাছে? |
| `march-seats-answer-2` | একটাও না, একটাও না! | না | এক্টোনা, এক্টোনা, |
| `march-seats-say-5` | দুই, সিট দেবে হল প্রশাসন, নিয়ম মেনে। কোনো বড় ভাই না, কোনো বড় আপুও না। | বড় | দুই সিট দেবে হলো প্রশাশন নিযম্মেনে, কোনো বডো ভাই না, কোনো বডো আপো না। |
| `march-seats-say-8` | আর পাস করে চলে গেছে, এমন মানুষের নামে সিট থাকবে না। | থাকবে | আর পাশ করে চলে গাছে, এমন মানুষের নামে সিট ঠাগে না। |
| `march-canteen-answer-1` | খুঁজে দেখো, খুঁজে দেখো! | the line as a whole | কুঝে দাকু, কুঝে দাকু, |
| `march-canteen-answer-2` | ছোট হয়েছে, ছোট হয়েছে! | ছোট | ছোর্ত হয়েছে, ছোর্ত হয়েছে, |
| `march-canteen-answer-6` | সবার হক, সবার হক! | হক | সবায় মুনক, সবায় হ্লক। |
| `march-buses-say-2` | ল্যাব শেষ হয় রাতে। টিউশনি শেষ হয় রাতে। কিন্তু বাস শেষ হয় সন্ধ্যায়। | ল্যাব | লেপ শেশ হয় রাতে, টিউশনি শেশ হয় রাতে, কিন্তু বাস শেশ হয় সন্ধাই। |
| `march-buses-say-8` | বাস দেবে পরিবহন অফিস, বাতি দেবে প্রকৌশল দপ্তর। চিঠি দুই জায়গাতেই যাচ্ছে। | প্রকৌশল | বাস দেবে পরিবহন অফিস, বাতি দেবে প্রকোশল দপ্তোর, ছিঠি দুই জাইগাতে ইজাচ্ছে। |
| `arrivals-arr-mother-son` | আর কেঁদো না, মা। এই তো আমি। | তো | আর কেদো নামা এইটো আমি। |
| `arrivals-arr-friends-go` | এখন সোজা টং দোকানে। | টং | এখন সোজাতাঁ দোকানে, |
| `arrivals-arr-fog-1` | কুয়াশা না কাটলে নামতে পারবে না। | না, কুয়াশা | ক্যোসনা কাটলি নমতে পারবিনা। |
| `arrivals-arr-fog-2` | সেই ভোর থেকে দাঁড়িয়ে আছি। | ভোর | সেই ভোড থেকে নারি আছি। |
| `arrivals-arr-eid-1` | তিন বছর পর একসঙ্গে ঈদ। | ঈদ | তিন বছোর পর একসংগে ইদ। |
| `arrivals-arr-marshal-2` | একটু দাঁড়ান, লোক পার হোক। | হোক | এক্টু দাডান লোক পার হো। |
| `bijoy-novo-hello` | আসুন। টিকিট বাইরের কাউন্টারে, হলের দরজাতেও পাবেন। | দরজাতেও | আসুন, টিকিট বাইরের কাউন্টারে হলের দর্যাতে ও পাবেন। |
| `bijoy-novo-class-3` | উত্তর দিকে, স্যার! | স্যার | উত্তর দিকে সেন। |
| `bijoy-novo-sky-north` | উত্তরে তাকান। এটি ধ্রুবতারা। খুব উজ্জ্বল নয়, তবু পথ দেখায়। | উত্তরে | এটি ধ্রুবতারা খুব উজ্যল নয়, তোবু পথ দেখায়। |
| `bijoy-novo-sky-pole` | ধ্রুবতারা প্রায় নড়ে না। ঢাকায় সে ২৩.৮ ডিগ্রি উঁচুতে, ঠিক ঢাকার অক্ষাংশের সমান। | ঢাকায় | ধুবতারা প্রায় নডেনা, ধাকাইশে তেইশ দসমিক আট ডিগ্রি উচুতে, থিক ধাকার অখাংশের সমান। |
| `campus-south-south-steps2-1` | আব্বু প্রথমবার ঢাকায় এসে আমাকে এখানেই এনেছিল। | এখানেই | আব্ব প্রথম্বার ধাকা এশে, আমাকে এখানে এনে ছিলো। |
| `campus-south-south-ground2-2` | আনিস। বইয়ে পড়া আর সামনে এসে দেখা এক না। | আর, এক | আনিষ বয়ে পড়ার সামনে এসে দখাযকনা। |
| `campus-south-south-circle1-3` | হুবহু লিখলেও স্যার বুঝবেন না। | না | হুবহু লিকলে ও সের বুঝবেন্ন। |
| `campus-south-south-circle3-1` | চা খেতে কোথায় যাবি? | চা | জা খেতে কোথায় জাবি? |
| `campus-south-south-bench2-1` | বাস কয়টায়? | কয়টায় | বাস্কোইতেয় ? |
| `campus-south-south-gowns1-2` | চার বছর পর একদিনের জন্য, একটু বাঁকা থাকুক। | থাকুক | চার বছোর পর এক দিনের জন্য একটু বাকা থাকু। |
| `campus-south-south-bargain3-1` | রং উঠবে না তো? | রং | রাং উটেবে নাত। |
| `campus-south-south-green1-1` | বারান্দায় রোদ কম আসে, কোনটা বাঁচবে? | রোদ | বারান্দেয় রোথ কম আশি, কোন্তা বাজবি? |
| `campus-west-west-lesson1-3` | আমির ওপর। | ওপর | আমির বাল, |
| `campus-west-west-notice3-2` | ছাতা এতদিনে অন্য কারো হয়ে গেছে। | কারো | ছাতা যত দিনে অন্ন কার হয়ে গাছে। |
| `campus-west-west-bottola4-1` | নাটকের রিহার্সালে আসবি আজ? | রিহার্সালে | নাটকে রিহার্সনে আজবি আজ। |
| `campus-west-west-corridor2-1` | তিন তলার ওই রুমে ফ্যান একটাও ঘোরে না। | তিন | তল্য় এই রুমে ফেন একটাও ঘরে না। |
| `campus-west-west-corridor2-2` | জানালার পাশের সিট ধর। আমি তাই করি। | সিট | জানালার পাসে সিধ্ধর, আমি তাই করি। |
| `campus-west-west-counter1-3` | পারবেন, খালি ব্যাগটা না। | ব্যাগটা | পারবেন খালি ব্যক্তনা, |
| `campus-west-west-line1-1` | কয়টা থেকে দাঁড়ায়ে আছ? | থেকে | কইটা ফিকে নারায় আছো? |
| `campus-west-west-night1-2` | চারটা। আর চা দুই কাপ। | কাপ | চার টা, আর ছা দুই খাব। |
| `campus-west-west-rain1-1` | ছাতা আনছিস? | ছাতা | ছাপতা হানছিস? |
| `campus-west-west-masks1-1` | চোখটা আরেকটু বড় কর, দূর থেকে দেখা যাবে না। | বড়, কর | চোকটা আরেক্টু বডোকার দুর থেকে দেখা জাবে না। |
| `campus-west-west-garden1-2` | দেয়াল কম, তাই গরমও কম। | গরমও | দেযাল কম তাই গরু মুকম। |
| `campus-west-west-tea1-3` | অর্ধেক। | the line as a whole | আর থিক, |
| `campus-west-west-table1-2` | বানাব। ক্যামেরা, টাকা আর গল্প ছাড়া সবই আছে। | ক্যামেরা, টাকা, আর, গল্প, ছাড়া, সবই, আছে | বানব বানব বানব বানব বানব |
| `campus-west-west-table2-1` | একটা চা খেয়েই উঠব। | খেয়েই | একটা চাখেয় উঠবো। |
| `campus-west-west-adda1-1` | আচ্ছা, ঢাকা শহরের সবচেয়ে ভালো জায়গা কোনটা? | ভালো | আছ্ছা, ধাকা সহরের সব্ছী ভানো জায়গা কুন্তা? |
| `campus-west-west-adda5-1` | কাপটা কার হাতে সবচেয়ে বেশি সময় ছিল? সে বিল দিবে। | সবচেয়ে | কাপটা কার হাতে সবচে বেশি সময় ছিলো, সে বিন দিবে। |
| `campus-west-west-greet-adda2` | চা লাগবে? মামাকে বললেই দিবে। | লাগবে | চালাকবে মামাকে বল্লেই দিবে। |
| `civic-museum-call` | মেঝের কাচের নিচে ভাঙা ইট। আসল জাদুঘরেও ভাঙচুরের চিহ্ন এভাবে রাখা হয়েছে। | চিহ্ন | মেঝের কাছের নিছে ভাঁাইট। আসল যাদুঘরে ও ভাংচুরের চিন্ন এ ভাবে রাখা হোয়েছে। |
| `civic-museum-office` | সাদা মডেলটি মানচিত্রের মাপ ধরে বানানো। দেয়ালে বাড়িটির তারিখগুলো। | বাড়িটির, তারিখগুলো | সাদা মডেলটি মান্ছিত্রের মাপ ধরে বানানো, দেযালে বাডিটি তারিক গুলো। |
| `civic-museum-fifth` | দেয়ালের দাগগুলো ক্রমে ঘন হয়। কোনো মুখ নেই, শুধু মানুষের ঢলের আভাস। | দেয়ালের | দিযালে দাগ্গুলো করমে ঘন হয়, কোনো মুক নেই সুধু মানুষের ধলের আভাশ। |
| `civic-parliament-plaza-p1` | দক্ষিণ প্লাজা লাল ইটের, আয়তন ২ লাখ ২৩ হাজার বর্গফুট। | ইটের | দোখিন প্লাজা লালিটের আযতন দুই লাক তেশ হাজার বর্গ ফুট। |
| `election-q-night-4` | ঠিক ধরেছেন। গেটের কথাটা আমার তালিকায় ছিল না। এখন লিখে নিলাম। | ঠিক, ধরেছেন, গেটের, কথাটা, আমার, তালিকায়, না | এখন লিখে নিলাম। |
| `election-q-bus-2` | টিএসসি থেকে দুইটা বাস, সাড়ে নয়টা আর সাড়ে দশটায়। বাস আছে, চালক আছে। বদলাবে শুধু সময়সূচি। | টিএসসি, সময়সূচি | টিএস্ছে থেকে দুইটা বাশ, সারে নয়টা আর সারে দস্টায়। বাশ আছে, চালোক আছে। বদলাবে সুদু সময় শুচি। |
| `election-q-dal-2` | ডাল নিয়ে আমি একদম সিরিয়াস। দামের বোর্ড থাকবে, পরিমাণ লেখা থাকবে, সপ্তাহে দুই দিন ডিম। | বোর্ড | ডাল নিয় আমি একদম সিরিযাস। দামের বোট থাকে পরিমান লেখা থাকে সপ্তাহে দুই দিন ডিম। |
| `election-q-lift-1` | আমি হুইলচেয়ারে চলি। ক্লাস দোতলায়, লিফট নষ্ট তিন মাস ধরে। কে দেখবে এটা? | হুইলচেয়ারে | আমি হুইলাচেরে চলি। কলাস দোতলায়, লিফ্ট নাস্ট তিন মাজ ধরে। কে দেখে এটা? |
| `election-q-room-1` | আমি প্রথম বর্ষের। এক রুমে একুশ জন থাকি। কবে একটা খাট পাব, কেউ বলতে পারেন? | কেউ | আমি প্রথম বার্ষের, এক রুমে একুষ জন থাকি, কবে একটা খাট পাবো, কেউ বলতে পারেন? |
| `election-q-room-3` | একুশ জনের রুম মানে একুশ জনেরই ঘুম নষ্ট। খাট কোনো দয়া না, এটা প্রাপ্য। | প্রাপ্য, দয়া | একুষ জনের রুম, মানে একুষ জনের ইগুম নস্ট। খাট কোনো দযা না, এটা প্রাপ্পু। |
| `election-q-dogs-3` | টিকা দেওয়ার দিন আমাকে ডাকবেন। দৌড়াতে পারি, ধরতেও পারি। | দেওয়ার | টিকা দে঵াদ দিন আমাকে ডাগবেন, দোরাতে পারি, ধর্তে উপারি। |
| `election-q-paper-3` | আমি কম ছাপিয়েছি। আধা পাতায়, দুই পিঠে। | কম | আমি কন্ছা পিয়েছি, আধা পাতায় দুই পিঠে। |
| `election-q-lose-2` | প্র্যাকটিসে যাব। না, সত্যি বলছি: যে জিতবে, মাঠের কাগজপত্র তাকে গুছিয়ে দেব। | না | প্রাক্টিসে জাবো, না সত্তি বলছি, জে জিদে মাঠের কাগাজপত্রতাকে গুছিয় দেবো। |
| `election-q-lose-3` | একই কাজ করব। বাসের দাবিটা আমার চেয়ে বড়। | বাসের, বড় | একওই কাচ করো। বাসের দাবিটা আমার ছে বডো। |
| `election-q-class-3` | আর যে স্যাররা রাত জেগে খাতা দেখেন, তাঁদের কথাও লেখা থাকবে। | স্যাররা | আর জে সের্রা রাত জিগি খাতা দেখিন, তাদের কথাও লেখা থাগে। |
| `election-t-tithi2-2` | না, বাসা থেকে আসি। তাই আজ রাতে আপনাদের হলে যাব, দেখে আসব। | দেখে | না বাসাথেকে আশি, তাই আজ রাতে আপনাদের হুলে জাবো দেখে আশুব। |
| `election-t-wasif1-1` | আমি ওয়াসিফ। গত বছর একটা কথা দিয়ে রাখতে পারিনি, সেটা দিয়েই শুরু করি। | বছর | আমি ঵াসিফ গতো বছোর একটা কথা দিয় রাক্তে পারিনি, সেটা দিয়েই শুরু করি। |
| `election-t-ratul2-2` | দেন। তাই দামের বোর্ডটা আমি চাই সবচেয়ে বড় অক্ষরে। | সবচেয়ে | দেন, তাই দামের বোড্টা আমি চাই সবচে বড় অখরে। |
| `election-t-ratul2-3` | অক্ষর বড় হলে আমার জন্যও ভালো, চশমা লাগে না। | বড় | অক্ষ্র বডো হলে আমার জন্য ভালো চস্যুমা লাগে না। |
| `election-t-kashfia1-2` | আপা, আমি শুধু পাস করতে চাই। | করতে | আপা আমি সুধু পাস কোত্ত চাই। |
| `election-t-toukir2-3` | তাহলে র‍্যাকেটটা বের করি। | র‍্যাকেটটা | তাহলে রাকেটা বের করি। |
| `election-l-umeching` | রাতের বাসের সময়সূচি। পেছনে স্বাক্ষরের জায়গা আছে। | স্বাক্ষরের | রাতের বাসে সময় শুছি, পেছনে শাক্ষডের জাইগা আছে। |
| `election-l-ratul` | ভালো ডাল, লেখা দাম। কাগজটা ফেলবেন না, পেছনে রান্নার রেসিপি। | কাগজটা | ভালো ডাল লেখা দাম, কাগস্টা ফেলের না, পেছনে রান্নার রেসিপি। |
| `election-n-tithi` | সব কাগজ তিন কপি করে এনেছি। | কাগজ | সব তাগচ তিন কপি করে এনেছি। |
| `election-n-umeching` | “উমেচিং”, চ-এ হ্রস্ব ই-কার। হ্যাঁ, ঠিক আছে। | এ, হ্রস্ব | উমেচিং চয়ে রস্রিকার। হ্যাং, ঠিক আছে। |
| `election-p-queue2-2` | সুতা দিয়ে বাঁধা কলম আছে। চুরি যাওয়ার ভয়ে। | ভয়ে | শুতা দিয়ে বাংধা কলোম আছে, চুডি জাওয়ার ভয়। |
| `election-c-read-2` | দুই নম্বর, এক দাগ। পাঁচ নম্বর, এক দাগ। | দাগ | দুই নম্বর এক দাল, পাঁচ নম্বর এক দাল, |
| `election-c-watch2-1` | এক দাগে একশো ভোট, না? | না | এক দাগে একশো ভোটো ন? |
| `election-w-wasif-1` | বেশি কথা বলব না। তালিকাটা এইমাত্র অফিসের দেয়ালে টাঙিয়ে এসেছি। যান, দেখে নেন। | না | বেশি কথা বলোনা, তালিকাটা এই মাত্র অফিষের দ্যালে টাঙিয় এসেছি জান, দেখেনেন। |
| `election-w-umeching-1` | ধন্যবাদ। প্রথম বাস আজ রাত সাড়ে নয়টায়, টিএসসি থেকে। কাগজটা এখন লিখিত। | টিএসসি | ধন্নো বাদ। প্রথম বাস আজ রাছারে নয়টাই TSC থেকি, কাগচ্টা এখন লিখিতো। |
| `election-w-umeching-2` | খালি যেন না যায়, সেটা আপনাদের দায়িত্ব। | দায়িত্ব | খালি জন্ন নাজায়, সেটা আপনাদে দাইত্ত। |
| `election-w-kashfia-1` | ছয় হাজার নয়, একটা ভোট দিয়েই হিসাব শুরু হয়। আজ থেকে প্রিন্ট দুই টাকা। | ছয়, হাজার, ভোট, হিসাব, শুরু, হয় | আজতেকে প্রিন্ট দুই টাকা |
| `election-w-toukir-2` | আর হ্যাঁ, কাল সকালের মিটিংয়ে আমি সবার আগে থাকব। | হ্যাঁ | আর হেন, কাল সকলের মিটিংগে আমি সবার আগে থাকবো। |
| `election-a-sports-1` | সন্ধ্যায় বাতি জ্বললে জায়গাটা অন্য রকম লাগে। আমিও খেলেছি। | জ্বললে | সন্ধায় বাতি জল্লে জাইগাটা অন্ন রকম লাগে। আমি ও খেলে ছি। |
| `election-o-umeching-1` | কাল বাস দশ মিনিট দেরি করেছে। চালকের সঙ্গে কথা হয়েছে, আজ ঠিক সময়ে ছাড়বে। | সময়ে | কাল্ বাস দস মিনিক দেরি করেছে, চালোকের সংগে কথা হোয়েছে, আজ ঠিক সময় ছারেবে। |
| `election-g-court-1` | একুশ–উনিশ! আর এক পয়েন্ট বলেছিলে! | একুশ–উনিশ | একো সুনিশ, আর এক পোইন্ট বলে ছিলে। |
| `election-m-exam-1` | কাল মিডটার্ম, আর আমি এখনো স্লাইড খুলিনি। | মিডটার্ম | কাল মিট্টম, আর আমি এখন সলাইড খুলে নি। |
| `election-m-job-3` | বলি, চা খাচ্ছি। মিথ্যা তো না। | খাচ্ছি | বলি চাখাচ্ছি, মিঠ্থাতো না? |
| `election-m-play-1` | শুক্রবার আমাদের নাটক। আসবি তো? | আসবি | শুক্রবার আমাদের নাটক, আজ্বিতো? |
| `gulshan-banani-gb-nine-1` | মহাখালী থেকে এইটুকু আসতে এক ঘণ্টা। | এইটুকু | মহাখালি থেকে 8 প্বাস্তে এক ঘন্টা। |
| `gulshan-banani-gb-diet-2` | গত রবিবারও “কাল” ছিল। | ছিল | গতো রবী বারো কাল ছিন |
| `gulshan-banani-gb-smoke-1` | মামা, ধোঁয়া সব আমার দিকে কেন? | ধোঁয়া, সব | মামা, ধোযাশা বামার দিকে কেনো? |
| `gulshan-banani-gb-mosque-2` | ফোন দাও। | ফোন | সন্দাও |
| `gulshan-banani-gb-study-1` | তোমার না কাল পরীক্ষা? | না | তুমান্ন কাল পরিক্খা। |
| `gulshan-banani-gb-wider-3` | দুইটার জন্যই লোকে দায়ী। | দায়ী | দুইটার জন্যই লকে দাই। |
| `gulshan-banani-gb-ma1` | এই যে, এদিকে! এদিকে! | যে | এইজ্রে এদিকে, এদিকে, এদিকে, এদিকে, এদিকে, এদ |
| `gulshan-banani-gb-ma2` | আজ টিফিন শেষ করেছ? | আজ | আত টিফিন শেষ করেছো? |
| `gulshan-banani-gb-pot-ask1` | হালিম না খিচুড়ি? | না | হালিম্ন কিচুরি |
| `gulshan-banani-gb-boot-ask1` | হাই! চাট না বার্গার? | হাই, চাট, না | সুত্রান্ন বর্গ্র ? |
| `gulshan-banani-gb-sweet-ask1` | মটকা চা না কুলফি? | না | মট্কা চানা কুল্ফি, |
| `gulshan-banani-gb-sweet-wait1` | মাটির কাপ একটু গরম করে নিই। | কাপ | মাতীর খাব একটু গরম করেনি। |
| `gulshan-banani-gb-win-ask1` | হ্যালো, কী নেবেন? | হ্যালো | হলো, কিনেবেন? |
| `gulshan-banani-gb-win-poor1` | একটু কম পড়ছে, পরে আসেন। | the line as a whole | একটু কম পরছে পরে আসেন। এক্টু কম পরছে পরে আসেন। এক্ |
| `gulshan-banani-gb-cafe-ask1` | হ্যালো! কফি, না ঠান্ডা কিছু? | হ্যালো | হেলো, কফি না ঠাণ্ডা কিছু? |
| `gulshan-banani-gb-tea-ask1` | রং চা না দুধ চা? | চা | রঙ্চানা দুছা, |
| `old-lanes-lane-bakarkhani-4` | তাইলে দোষ বাকরখানির না। | বাকরখানির | তাইলে দোষ বাকর খানিন না। |
| `old-lanes-lane-roof-3` | বড় চাচা কয়, গাছ কাটলে দেয়াল পইড়া যাইব। | বড় | বডো চাচা কয় গাছ খাটলে দেযাল পরীরা জাইবো। |
| `old-lanes-lane-sugar-2` | কমই তো। তিন চামচের জায়গায় আড়াই। | কমই | কমিতো তিন ছাম্ছের জাইগায় আরাই। |
| `old-lanes-lane-boxes-1` | ভিতরে যা-ই থাকুক, বাক্সটা সুন্দর হইতে হইব। | হইব | ভিতরে জাই থাকুক, বাক্ষটা সুন্দর হয়েতে হয়ো। |
| `old-lanes-lane-shakha-1` | নতুন বউয়ের শাঁখা আলাদা তাকে। হাতটা দেন, মাপ দেখি। | বউয়ের | নতুন বোয়ের শাখা আলাদা তাকে, হাত্টা দেন, মাপ দেখি। |
| `old-lanes-lane-smell-1` | ধূপ আর শাঁখের গুঁড়া। চোখ বান্ধা থাকলেও কমু, এইটা শাঁখারী বাজার। | চোখ | ধুপ আর শাখের গুরা, চোগ বাংধা থাকলে ও কোমু, এটা শাখারি বাজার। |
| `old-lanes-lane-smell-2` | এই ঘষাঘষির আওয়াজটা শাঁখের। প্রথম দিন মাথা ধরে, পরে না শুনলে ধরে। | আওয়াজটা | এই ঘাশাগোশীর আ঵াচ্ছা শাখের, প্রতম দিন মাথা ধরে, পরে না সুন্লে ধরে। |
| `uttara-nikunja-un-gourd-2` | নখ দিয়ে দেখেন। না হলে টাকা ফেরত। | ফেরত | নক দিয়ে দেখিন, না হলে টাকা ফেরো। |
| `uttara-nikunja-un-doctor-3` | সব কথা কি আর ডাক্তারকে বলা যায়? | বলা | সব কথাকি আ ডাক্তার কে বনা যাই। |
| `uttara-nikunja-un-bag-3` | ব্যাগটাও তো ক্লাস ফোরে উঠেছে। ভারী হয়ে গেছে। | হয়ে | বেক্টাও তো কলাস ফরে উঠে ছে, ভারি হোয় গাছে। |
| `uttara-nikunja-un-forty-2` | এখন স্টেশনে নামাই, চল্লিশ মিনিটে মতিঝিল। আমাদের দশ মিনিটটাই বেশি আরামের। | মতিঝিল, আমাদের, দশ | এখন স্টেশনে নামাই চল্লিষ মিনিটে মতি জিলো। আমাদে দাস মিনিটাই বেশি আরামের। |
| `uttara-nikunja-un-iftar-1` | আজান দিতে আর কয় মিনিট? | আজান | আজাম দিতে আর কঈ মিনিট, |
| `uttara-nikunja-un-hilsa-1` | ইলিশ কত? | ইলিশ | ইনিষ কোতু, |
| `uttara-nikunja-un-pieces-2` | মাথা আস্তই থাকবে। আমারটা গরম হয়ে গেছে। | হয়ে | মাথা আস্তায় থাগবে, আমারটা গরম হোয় গেছে। |
| `uttara-nikunja-un-let-go-1` | সকাল থেকে কয়টা ধরলেন? | ধরলেন | সকাল থেকে কঈটা ধর্মেন? |
| `uttara-nikunja-un-outside-2` | লেকের ওপারেই হাইওয়ে। চোখ বন্ধ করিস না। | হাইওয়ে | লেকের উপারে হাই঵ে, চোক বন্ধ করিশ না। |
| `uttara-nikunja-un-bachelor-1` | টু-লেট দেখে ফোন দিলাম। প্রথম প্রশ্ন, ব্যাচেলর? | লেট | টুলেট দেখে ফন দিলাম। প্রথম প্রশ্ন বাচেলোর। |
| `uttara-nikunja-un-bachelor-2` | বলিসনি, এমবিএ পাস, ভদ্র ছেলে? | এমবিএ | বোলিশ নি, MBA পাস ভদ্র ছে নে? |
| `uttara-nikunja-un-trucks-1` | মামা, হাইওয়ের আওয়াজে ঘুম হয়? | হাইওয়ের | মমা, হাই঵ের আওয়াজি ঘুম হয়? |
| `uttara-nikunja-un-trucks-2` | রাত বারোটার পর ট্রাক ছাড়ে। তখন গ্লাসগুলোও গল্প করে। | গ্লাসগুলোও | রাদ বারোটার পর ট্রাক ছাডে, তখন গলাজ গুলো গল্প করে। |
| `uttara-nikunja-un-two-2` | বলবি, নিকুঞ্জ দুই। একে লেক, দুইয়ে লোক। | লেক | বল্বি, নিকুঞ্ছ দুই, একেলে দুই লক। |
| `uttara-nikunja-un-cold-2` | হাত গরম করতেও দশ টাকা। | হাত | হাদ ঘরম কোত্তে ও দস টাকা, |
| `uttara-nikunja-un-van-s1` | এই সবজি! পটল, ঢেঁড়স, বেগুন, কাঁচা মরিচ! টাটকা সবজি! | ঢেঁড়স | এই সব্জি পটল ধেনস বেগুন কাচা মরিচ তাটকা সব্জি। |
| `uttara-nikunja-un-feed-1` | একমুঠ করে দেন। বেশি দিলে ওরা অলস হয়ে যায়। | অলস, হয়ে | একমূট করে দেন, বেশি দিলে ওরা অন্স হয় জাই। |
| `uttara-nikunja-un-feed-3` | মুড়ি শেষ। কাল আবার আনব। | শেষ, আবার | মুরিষের কালাবার আনপ, |
| `uttara-nikunja-un-tea-2` | এই নেন, ধোঁয়া ওঠা চা। | ধোঁয়া | ইনেনো ধুযা উঠাচা। |
| `uttara-nikunja-un-car-4` | রেড! মামা, ওনার চা আমার হিসাবে। | আমার | রেড মমা উনার চামার হিষবে, |
| `uttara-nikunja-un-car-6` | কাছাকাছি ছিল। চোখ বন্ধ করলে ভালো দেখায়। | চোখ | কাছাগাছে ছিলো, চোগ বন্ধ করলে ভালো দেখাই। |
<!-- end of doubts -->

## What is true in the lecture

“Where does the rain go?” is a made-up talk by a made-up teacher, but its facts
have sources. All were read on 27 December 2026.

| In the talk | Source |
| --- | --- |
| Buriganga south, Turag west, Balu east, Tongi Khal north | Banglapedia, “Dhaka” |
| Dholai Khal lies under the road as a covered drain, and once ran to the Buriganga | The Daily Star, 27 July 2016 (news 1260646) |
| Car parts are sold at Dholaikhal | The Daily Star 4040481, Dhaka Tribune 303649 |
| A canal lies under Panthapath | The Business Standard, 24 September 2024 (948961) |
| Every office has its own number of canals | The same report: the district administration counts 50, the city corporations 46. RDRC counted 77 larger ones, The Daily Star, 10 February 2024 (3540936) |
| Four fifths of Dhaka are covered, “by one study’s count” | Bangladesh Institute of Planners, 82 % of the central area: bdnews24, 4 January 2020 |
| Two hundred truckloads of coconut shells, thirty-three mattresses from one canal | The mayor of Dhaka North, Dhaka Tribune, 2 December 2020 (232121) and Dhaka Times, 7 October 2020 (186327) |
| Sluice gates work badly while the rivers are high, pumps have to do it | The Business Standard, 13 July 2024 (898716) |
| The canals are the job of the two city corporations | Handed over by Dhaka WASA on 31 December 2020: The Daily Star, Dhaka Tribune 234758 |
| Hatirjheel was built to hold rainwater, too | Wikipedia, “Hatirjheel”. It does not do so fully, the talk only says what it was built for |

The plate and the sponge are a simplification, not a measurement.

## What the demands refer to

The march is invented. Its three demands are ordinary student matters that have
been in the papers, put into our own words. No real group is named or meant.

- **Beds.** Mass rooms in the halls, officially abolished, and “big rooms” in
  halls for women: Prothom Alo, updated 21 May 2026, Dhaka Tribune, 9 June 2026
  (412092) and 28 July 2026 (416216, a demand for a transparent seat policy).
  The bed that stays in the name of somebody who has left is our invention.
- **Food.** Prices and quality in the canteens of the halls: UNB 163396, The Daily
  Star 2230351, The Financial Express.
- **Buses and lights.** The transport office of Dhaka University exists under that
  name (du.ac.bd). The gates of the women’s halls close at night, Prothom Alo
  op-ed on the 10 p.m. rule. The name of the engineering office could not be
  checked, the page was gone, so the speech says প্রকৌশল দপ্তর in general.
- **Library.** Bags that queue before the library opens: The Daily Star 1223011,
  The Business Standard 1181956. The queues have been shorter since 2024, so the
  debate tells of “before the last exams” as one speaker’s memory.
