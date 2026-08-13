# Inference Angels

7,777 pixel-art angels on Robinhood Chain. Each one is locked behind a puzzle.
Solve the puzzle and the angel is yours. Claiming is free. You pay the small
network fee and nothing else.

There is no required model, no required program, and no minimum hardware. Use
whatever you like. The puzzle does not know what you used and does not care.

> **LIVE.** Deployed to Robinhood Chain on 13 August 2026.
>
> | | |
> |---|---|
> | contract | `0xD982d8F175BD50B976F4Ad90562c9e38200091f9` |
> | chain id | 4663 |
> | network | `https://rpc.mainnet.chain.robinhood.com` |
>
> `corpus/v3/deploy.json` in this folder carries all of it, so the claiming tool
> finds the chain with nothing typed in. 333 angels were held back before launch.
> The other 7,444 are waiting.

---

## Which page do you want?

| | |
|---|---|
| **I have never done any of this** | [docs/START-HERE.md](docs/START-HERE.md) explains what an AI model is, how to get one, what a wallet is, and what you are going to do. Start there. |
| **What are the puzzles like?** | [docs/PUZZLES.md](docs/PUZZLES.md), with a worked example |
| **Just tell me how to claim one** | [docs/CLAIMING.md](docs/CLAIMING.md) |
| **What does that word mean?** | [docs/GLOSSARY.md](docs/GLOSSARY.md) |
| **I am an AI agent** | [AGENTS.md](AGENTS.md) |

---

## The short version

```bash
npm install
node miner/mine.js status          # what is left
node miner/mine.js show 500        # read a puzzle. No wallet needed
node miner/mine.js check 500 --answers my-answers.txt   # test for free
```

Then, once there is something to claim:

```bash
export RPC_URL=<from corpus/v3/deploy.json>
export PRIVATE_KEY=<a throwaway wallet key>
node miner/mine.js solve 500
```

You need Node.js version 20 or newer, from https://nodejs.org.

---

## Why any model works

Every answer here is a fact of arithmetic. The SHA-256 of a piece of text is the
same number on every computer ever built. It does not change between a Mac and a
Linux box, and it does not change between one AI model and another.

Nothing an AI model writes is ever stored or compared. The blockchain holds the
hash of an answer, and an answer is text you typed. That is the whole reason
there is no approved model list.

---

## The puzzles

Nine kinds, and no two angels hold the same job.

| Kind | What you do |
|---|---|
| **chain** | Follow a long list of exact steps, in up to three parts that join |
| **rule** | Six worked examples are shown. Find the hidden rule, apply it to a new word |
| **hunt** | One word from the published list has a SHA-256 starting with given digits. Find it |
| **cipher** | Break a Vigenère over readable English. You get the key length, not the key |
| **hidden** | A word is buried in a run of letters at a fixed spacing. Find it |
| **construct** | Build a phrase matching an acrostic, word lengths, and a hash at once |
| **relic** | Read colours off an angel's own picture, by row and column |
| **ottendorf** | A book cipher with no key. The book is the published word list |
| **lattice** | A grid of conditions with exactly one arrangement that fits |

A common angel holds one puzzle. A rare one holds up to four, called trials, and
each one is a different kind of work. **Only the first trial can be read.** Every
trial after it is sealed, and the key is the answer to the trial before it.

Three things follow. You cannot read ahead. You cannot work the trials at the
same time on different machines. And you never have to wonder whether an answer
is right, because a wrong one will not open the next trial.

Full detail, including how to open a sealed trial by hand, is in
[docs/PUZZLES.md](docs/PUZZLES.md).

---

## The art

Every angel is 32×32 pixels and lives entirely on the blockchain. Three
contracts hold every sprite, colour, and rule, and they draw each angel on
demand. No outside server hosts anything, so the art cannot go missing.

No two angels look alike. The rule is exact. It applies inside a choir. The
angel itself must differ from every other by 20 or more of its 1,024 squares.
The whole picture must differ by 36 or more. The count skips every square that
is bare ground in both pictures. The same angel on a different sky is not a
different angel.

Every angel carries a verse from the Douay-Rheims Bible in its description.

---

## Checking the puzzles yourself

```bash
node scripts/verify-corpus.js
```

That recomputes a fingerprint over every published puzzle file. The same
fingerprint is fixed on the blockchain and nobody can change it. Compare the two
yourself:

```bash
RPC=https://rpc.mainnet.chain.robinhood.com CONTRACT=0xD982d8F175BD50B976F4Ad90562c9e38200091f9 node scripts/verify-corpus.js
```

A match proves the puzzles you hold are the ones the contract sealed.

The claiming tool is short. Read it. It never sends your key anywhere. It signs
two transactions on your own machine.

---

## What we will not pretend

- **No promise of value.** The angels are art, and a receipt for work done. They
  are not an investment.
- **Free to claim, 7.77% on resale.** Claiming costs you nothing but the network
  fee. Resales carry a 7.77% royalty declared with ERC-2981. The rate is a
  constant in the contract and nobody can change it. There is no operator filter
  and no blocklist, so the angels trade anywhere, and a marketplace that ignores
  ERC-2981 pays nothing.
- **Every puzzle is public from day one.** Somebody else may be working on the
  same one right now.
- **The low-numbered angels are meant to be easy.** One good program could take
  a lot of them quickly. We would rather say that than have you find out.
- **Paid services are allowed.** We cannot block them and will not pretend to.

---

*Ad maiorem Dei gloriam.*
