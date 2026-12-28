# Voices of the living city

Everything people say in the TSC hall, at the two stalls outside, on the student
march, in the campus election and in the districts of the living city goes
through this folder. The words are ours, the characters are
invented, and the voices are **placeholders made by a computer**. The model
behind them (OmniVoice) may only be used for non-commercial work, so before the
game is sold, every line needs a person at a microphone. This folder is built
so that this can happen one line at a time.

| File | What it is |
| --- | --- |
| `scripts/*.txt` | The words. One file is one programme, or one set of short lines. The only place to change a sentence. |
| `lines/*.json` | Lines of the election and the districts, exported from the game, see the end of this page. |
| `cast.json` | The characters: name, age, what they are like, and how their placeholder voice was made. |
| `takes.json` | What the checking script thought of each line: length, pitch, how sure Whisper was of the words, doubts. |
| `review.json` | What Whisper wrote down when it heard the finished files, line by line. |

Made from it, never edited by hand: `src/tsc-programmes.js`, `src/tsc-lines.js`,
`public/audio/tsc/`, `public/audio/march/`, the MP3 files in
`public/audio/election/`, and the folders of the districts with their
`index.json`.

## Replace one line with a real voice

1. Find the line in `scripts/`. Its name is the script, the label and the
   speaker: line `08 arif` of `library-hours` is `library-hours-08-arif`. In the
   sets of short lines the speaker is left out: `call-1` in `stall` is
   `stall-call-1`.
2. Record it. One file per line, mono or stereo, 44.1 or 48 kHz, in a quiet room,
   about a hand's breadth from the microphone, peaks around −12 dB. Say it to the
   last row, not to the screen. Leave half a second of silence at both ends. No
   music, no effects, no noise removal.
3. Save it as `.sound/living/recorded/<line>.wav` (`.flac`, `.m4a`, `.aiff` and
   `.mp3` work, too). That folder is ignored by git, keep your own copy.
4. Run `node scripts/voices/build.mjs library-hours`. It needs Node and ffmpeg,
   nothing else. The recording goes before the placeholder, gets the same
   loudness as its neighbours, and every line, clap and caption after it moves by
   itself. Lines you did not record are taken from the masters or, if those are
   gone, cut back out of the MP3 that ships.
5. `node scripts/voices/build.mjs --check` prints length, loudness, peak, pace
   and the longest pause. `node --test test/tsc-programmes.test.js` checks the
   data and the files.

If the words change as well, change them in `scripts/` first. The builder writes
into `takes.json` which words a person has read. A line whose words were changed
after it was spoken fails the test, so no caption says ten while the voice says
eight.

One person per character, please. If only some lines of a character are
recorded, the player hears two people under one name. The answers of the march
(`march-seats-answer-1` and so on) want eight people or more around one
microphone, outdoors if possible, who answer somebody calling.

**Permission.** Keep a written yes from every speaker with their name, the date,
and what they agree to: use in this game, on every platform, for as long as it
exists, and whether they want to be named. Record nobody secretly, copy no
broadcast, and ask nobody to imitate a known person.

## The script format

```
# library-hours
kind debate
bn রাতভর লাইব্রেরি?
en A library open all night?
note-bn …            one line for the board, in Bangla
note-en …            the same in English
people nabila lectern, arif left, mitu right, sohel floor

08 arif gap=.7
গিয়ে দেখি, আমার আগে তেতাল্লিশটা ব্যাগ লাইনে দাঁড়িয়ে আছে। মানুষ নয়, ব্যাগ।
Forty-three bags were already standing in line. Not people. Bags.
* laugh .05 2.4
```

- First row: label, speaker, options. `gap=.7` is the pause before the line in
  seconds, without it people breathe for about half a second. `mood=recite` is
  verse, `mood=call` is shouted over a street, `level=-5` is said aside.
- Then the Bangla, at most 92 characters so that it fits two rows, then the
  English. A row `say: …` in between spells a word the way the voice needs it,
  the caption keeps the right spelling.
- `* laugh .05 2.4`: what the room does, how long after the line, for how long.
  `applause`, `laugh`, `murmur` or `hands`. The next speaker starts while the
  last people are still at it.
- Kinds of programmes: `debate lecture rehearsal forum film poetry drama
  changeover welcome night`. Sets: `lines`, `adda`, `march`.
- Places: `lectern stand left right panel1 panel2 panel3 panel4 floor`.

`node scripts/voices/script.mjs` counts words and complains about anything that
would trip up the game.

## Make a placeholder

Only on a Mac with the local OmniVoice and Whisper models. Nothing is downloaded,
nothing is sent anywhere, and no stored voice of that program is read.

```
PY="$HOME/Library/Application Support/VoiceStudio/runtime/project/.venv/bin/python"
"$PY" scripts/voices/audition.py nabila --seeds 3        # design a voice for a character
"$PY" scripts/voices/speak.py library-hours --minutes 4  # speak, listen, try again
"$PY" scripts/voices/crowd.py laugh surprise murmur      # many voices at once
"$PY" scripts/voices/crowd.py answers                    # the answers of the march
node scripts/voices/foley.mjs                            # applause, chairs, microphone
node scripts/voices/build.mjs                            # clips and data
"$PY" scripts/voices/review.py                           # listen to the finished files
node scripts/voices/report.mjs                           # write the lists in docs/living-dhaka/voices.md
```

Seeds follow from `cast.json` and the number of the take, so the same command
makes the same sound again. An answer of the march is ten voices, about a minute
of work. `crowd.py answers` only makes what is missing, with `--again` it also
mixes the finished ones anew.

## Lines of other parts of the game

These words are not written here but in the modules of the game. A script copies
them into `lines/`, so a sentence is always changed in the game first.

| Name | Words in | Sound in |
| --- | --- | --- |
| `election` | `src/election-lines.js` | `public/audio/election/` |
| `old-lanes` | `src/old-lane-lines.js` | `public/audio/old-lanes/` |
| `uttara-nikunja` | `src/uttara-lines.js` | `public/audio/uttara-nikunja/` |
| `gulshan-banani` | `src/gulshan-lines.js`, names from `src/banani-scenes.js` | `public/audio/gulshan-banani/` |
| `arrivals` | `src/arrivals-lines.js`, cities from `src/arrivals-timetable.js` | `public/audio/arrivals/` |
| `campus-west` | `src/campus-west-lines.js` | `public/audio/campus-west/` |
| `campus-south` | `src/campus-south-lines.js` | `public/audio/campus-south/` |
| `civic` | `src/july-text.js`, `src/sangsad-text.js` | `public/audio/civic/` |
| `bijoy` | `src/novotheatre-lines.js`, `src/novotheatre-sky.js` | `public/audio/bijoy/` |

After a sentence of a district has changed:

```
node scripts/voices/lines.mjs old-lanes                       # copy the words
"$PY" scripts/voices/speak.py old-lanes --minutes 4           # speaks what is new
node scripts/voices/build.mjs old-lanes                       # MP3 files and index.json
"$PY" scripts/voices/review.py old-lanes                      # listen to the result
node scripts/voices/report.mjs
```

A line keeps its id from the game, with the name of the part in front:
`lane-jam-1a` is `old-lanes-lane-jam-1a`, also in `.sound/living/recorded`.
Without the models, record it, or delete its MP3 and run
`node scripts/voices/lines.mjs --index old-lanes`. Then the caption stands alone
until somebody speaks it.

The guide of the Parliament says a lot at once. Anything over 110 characters is
spoken and checked in pieces, `civic-parliament-plaza-p1`, `-p2` and so on,
because Whisper cannot follow a longer text. The builder joins them into one
MP3, and leaves the whole line out while a piece is missing.

`index.json` holds the length of every recording in seconds. The game reads it
when the player first comes near (`src/living-voice.js`), and only what is in it
has a voice. That is why `silent:true` in those modules no longer matters, and
why a line without a recording asks for no file.

**Who speaks.** `scripts/voices/lines.mjs` gives every person of the districts a
voice, their age and a word about their temper. Most borrow one of the voices of
the hall, the stalls and the election, so a stranger in Uttara may sound like
somebody at TSC. Two rules hold, and the test checks both: people who stand in
the same place never sound alike, and nobody borrows from Parul, the hosts of the
hall and the forum, or the candidates. The voices called `city-…` were made for
the districts, because there was no child, nobody over seventy, no loudspeaker
and no presenter of the planetarium. `--check` prints who clashes with whom.

**What stays a caption.** Whatever the game puts together while it runs: the
minute at which a flight landed, the date over the dome of the planetarium. The
variants recorded for both are named `arr-landed-<city>` and `novo-sky-…`.

The election has its own script, `node art/ducsu/lines.mjs`, and its own voices
with the name of the file in front, `election-host`:

```
"$PY" scripts/voices/speak.py election --minutes 4
node scripts/voices/build.mjs election       # one MP3 per line, where the file asks for it
node art/ducsu/lines.mjs --index             # tells the game how long they are
```

How the voices are made and checked, the licence and the list of doubtful lines
are in [`docs/living-dhaka/voices.md`](../../docs/living-dhaka/voices.md).
