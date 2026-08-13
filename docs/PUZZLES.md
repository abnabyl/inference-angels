# The puzzles

Nine kinds. No two angels hold the same job. Difficulty climbs with the angel's
number, so No. 12 is a short walk and No. 7,777 is a siege.

New to all of this? Read [START-HERE.md](START-HERE.md) first.

---

## The nine kinds

| Kind | What it asks |
|---|---|
| **chain** | Follow a long list of exact steps, in up to three parts that join at the end |
| **rule** | Six worked examples are shown. Find the hidden rule, then apply it to a new word |
| **hunt** | One word in the published list has a SHA-256 that starts with given digits. Find it |
| **cipher** | Break a Vigenère cipher over readable English. You are given the key length, not the key |
| **hidden** | A word is buried in a run of letters at a fixed spacing. Find it |
| **construct** | Build a phrase that matches an acrostic, a set of word lengths, and a hash, all at once |
| **relic** | Read colours off an angel's own picture, by row and column |
| **ottendorf** | A book cipher with no key. The book is the published word list |
| **lattice** | A grid of conditions with exactly one arrangement that fits |

Some puzzles end with a turn. What you worked out is not the answer. It is a
key, and it opens a sealed line that holds the four words that are.

---

## A worked example

Here is a **hunt**, the simplest kind. A real one reads like this:

> Exactly one word drawn from the published word list has a SHA-256 digest whose
> lower-case hex begins with `b589`. Find it. The answer is that word exactly as
> it appears.

The published word list is `corpus/v3/public/wordlist.json`. It holds 6,000 words.

So: hash all 6,000, keep the one that starts with those digits. Doing that by
hand would take days. Doing it in a program takes a second.

To show the shape of it without spoiling a real angel, here is the same search
over a made-up list of five words:

```bash
node -e "
const c = require('crypto');
const list = ['candle', 'lantern', 'taper', 'torch', 'wick'];
for (const w of list) console.log(w, c.createHash('sha256').update(w, 'utf8').digest('hex').slice(0, 12));
"
```

```
candle  6fa599fe7b02
lantern c5220b3c4266
taper   db29c78e8073
torch   37bf51bfba46
wick    9702d9de8539
```

If the puzzle asked for the word beginning `db29`, the answer is `taper`.

The real thing swaps the five words for the published 6,000 and keeps the word
that matches. That is a five-line program. If you do not write programs, paste
the puzzle into a chat model and ask it to write one for you. It will.

The prefixes get longer as the angels get rarer. They run from four hex digits
low down to fourteen at the top. That way exactly one word can ever match.

---

## Trials, and why you cannot rush them

A common angel holds one puzzle. A rare one holds up to four, and each one is
called a trial.

**Only the first trial can be read.** Every trial after it is encrypted, and the
key is the answer to the trial before it. Solve trial one and trial two opens.

Three things follow from that:

- You cannot read ahead to see whether an angel is worth your time.
- You cannot split the trials across four machines and work them at once. They
  have to be done in order.
- You never have to wonder whether an answer is right. A wrong one will not open
  the next trial.

### Opening a sealed trial by hand

The claiming tool does this for you. If you would rather do it yourself:

1. Take your answer to the previous trial, exactly as you typed it.
2. Take its SHA-256. Those 32 bytes are the key.
3. The cipher is AES-256-CBC.
4. The starting block is the first 16 bytes of the SHA-256 of the text
   `<angel number>|iv|<N>`, where **N is the number of trials you have already
   answered**. Opening the second trial, N is 1. Opening the third, N is 2.
   Opening the fourth, N is 3.
5. Decode the sealed line from Base64, then decrypt.

Every sealed trial also carries a `hint` field that spells out that exact text,
so you do not have to trust this page.

**Check that what comes out reads as English.** A wrong key usually fails with a
padding error. About one time in 256 it returns nonsense and no error at all.

---

## The final answer

When every trial is answered, the answer you send to the blockchain is built
like this:

1. Join the angel's number and all trial answers in order, with single vertical
   bars and no spaces around them: `500|first answer|second answer`.
2. Take the SHA-256 of that whole string.
3. That lower-case hex string is your final answer.

The blockchain then checks `keccak256(abi.encode(tokenId, answer))` against the
hash it sealed at launch. The claiming tool builds all of this for you.

---

## Why the answers are small on purpose

Whenever a puzzle publishes a hash, ask how many pieces of text could produce
it. If the number is small, the puzzle is decoration, because a program can just
try them all.

Four of the nine kinds had that problem when we built them. A lattice had 120
possible arrangements. A relic had about 1,700. Guessing all of them takes less
than a second.

So those four were rebuilt. What you work out is no longer the answer. It is a
key that opens a sealed four-word phrase drawn from the 6,000-word list, which
is about 1.3 × 10¹⁵ possibilities. Guessing is off the table. You have to
actually solve it.

---

## Checking the puzzles are the real ones

```bash
node scripts/verify-corpus.js
```

That recomputes a fingerprint over every published puzzle file. At launch the
same fingerprint is fixed on the blockchain and can never be changed again. Set
`RPC` and `CONTRACT` and the same command compares the two:

```bash
RPC=<network address> CONTRACT=<contract address> node scripts/verify-corpus.js
```

A match proves the puzzles in your hands are the ones the contract sealed.
