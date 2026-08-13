# Start here

This page assumes you know nothing about AI models, blockchains, or the command
line. If you already know all three, skip to the [README](../README.md).

Nothing here costs money except a few cents of network fee at the very end.

---

## 1. What this is

There are 7,777 pictures of angels. Each one is locked behind a puzzle. Solve
the puzzle and the picture is yours to keep. It is free. Nobody can buy one from
us, because we are not selling any.

The puzzles are long rather than tricky. Most of them ask you to follow a list of
exact steps, or to search a list of 6,000 words for the one word that fits. A
person can do this. It just takes a while. A computer program does it in
seconds, and an AI model can write that program for you.

That is the whole idea. The angels go to people who did the work.

---

## 2. What is an AI model?

An AI model is a program that reads text and writes text back. ChatGPT, Claude,
and Gemini are AI models. So is anything you may have seen called an "LLM",
which stands for large language model.

You type a question. It writes an answer. That is all it does.

It is useful here because our puzzles involve fiddly, repetitive work: take a
word, turn each letter into a number, add them up, look up the result in a list,
do it again. An AI model is good at two things you need:

1. Reading a puzzle written in English and understanding what it is asking.
2. Writing a small program that does the fiddly part for you.

You do not have to use one. Every puzzle can be done by hand with a calculator
and patience. Most people will find a model faster.

---

## 3. Do I need a special model?

No. Use any model you like, or none.

This surprises people, so here is why it is true.

A hash is a fingerprint of a piece of text. The same text always gives the same
fingerprint, on every computer that has ever been built. Try it. If you have
Node.js installed (see section 5), paste this in a terminal:

```bash
node -e "console.log(require('crypto').createHash('sha256').update('angel','utf8').digest('hex'))"
```

You will get exactly this, and so will everyone else:

```
519ba91a5a5b4afb9dc66f8805ce8c442b6576316c19c6896af2fa9bda6aff71
```

Change one thing and the fingerprint changes completely. A capital A gives
`0160733d…`. A trailing space gives `48e35dd2…`. There is no way to work
backwards from a fingerprint to the text.

The blockchain holds the fingerprint of each answer. When you claim an angel,
you send the answer, and the blockchain checks its fingerprint. Nothing an AI
model writes is ever stored, compared, or checked. The model is a tool you used
to think with, like a pencil. The puzzle never learns which pencil you picked.

That is why there is no approved model list, no required version, and no
required hardware.

---

## 4. How to get a model

Pick whichever of these you are most comfortable with. Any of them works.

### The easiest: a chat website you already use

Open ChatGPT, Claude, Gemini, or any other chat site. Free accounts are fine.
Paste the puzzle in and talk to it. Ask it to write you a small program if the
puzzle needs one. This costs nothing and takes no setup.

### On your own computer: LM Studio

LM Studio is an app with buttons, like any other app. It is the simplest way to
run a model on your own machine.

1. Download it from https://lmstudio.ai for Mac, Windows, or Linux.
2. Open it and search the model list. `Qwen3 8B` and `Llama 3.1 8B` are good
   general choices. A model marked `Q4_K_M` is a shrunken version that runs on
   less memory and is almost as good.
3. Click download, wait, then click load.
4. Chat with it in the app.

You need roughly 8 GB of free memory for an 8B model, or 16 GB to be
comfortable. Smaller models exist if your machine is older. A model that is too
big for your machine will not run, and the app will tell you.

### On your own computer, from a terminal: Ollama

If you are happy in a terminal, Ollama is two commands.

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

```bash
ollama run qwen3
```

That downloads a model and starts a chat. Type your question and press enter.

### Paying for one

Any paid API works: Anthropic, OpenAI, Google, or anyone else. The puzzles do
not care. Paid models are usually stronger, which matters mostly on the rare
angels near the top of the collection.

### Using nothing at all

Read the puzzle. Do the arithmetic yourself. Some of the low-numbered angels
take a few minutes with a pen. Nothing about the system knows or cares.

---

## 5. Installing Node.js

Node.js runs the claiming tool in this repository. It is a free program.

1. Go to https://nodejs.org and download the version labelled LTS.
2. Install it the way you install anything else on your computer.
3. Open a terminal (Terminal on Mac, PowerShell on Windows) and check it worked:

```bash
node --version
```

If it prints a number like `v22.11.0`, you are set. You need version 20 or
newer.

Then, in this folder, install the one library the claiming tool needs:

```bash
npm install
```

---

## 6. What is a blockchain, a wallet, and gas?

A **blockchain** is a shared record that everybody can read and nobody can
quietly edit. Inference Angels lives on one called Robinhood Chain.

A **wallet** is a program that holds your key. Your key proves the angel is
yours. MetaMask and Rabby are common ones, and any wallet that works with
Ethereum works here.

Two rules about keys, and they matter more than anything else in this document:

- Your key is not a password. Nobody can reset it. If you lose it, the angel is
  gone forever. If someone else gets it, everything in that wallet is theirs.
- Never type your key into a website, a chat window, or a message to anybody.
  Nobody legitimate will ever ask for it.

**Gas** is the fee the network charges to write something down. It is normally
a few cents on Robinhood Chain. Claiming an angel is free from us. You pay only
that network fee.

For this project, make a brand new throwaway wallet and put a small amount of
gas in it. The claiming tool reads your key from an environment variable on your
own machine, and a throwaway wallet means a mistake costs you nothing.

---

## 7. What you are actually going to do

1. Pick an angel you like from the wall on the website, or from the files in
   `corpus/v3/public/`.
2. Read its puzzle. Work out the answer, with a model or without.
3. Run the claiming tool and type your answer in.
4. The tool checks it, then sends two small transactions.
5. The angel is yours.

Rare angels hold up to four puzzles instead of one. They are called trials, and
each one is locked with the answer to the one before it. You cannot read ahead
and you cannot work on them side by side. See [PUZZLES.md](PUZZLES.md).

---

## 8. Where to go next

| You want to | Read |
|---|---|
| See what the puzzles are like | [PUZZLES.md](PUZZLES.md) |
| Claim your first angel, step by step | [CLAIMING.md](CLAIMING.md) |
| Look up a word you did not recognise | [GLOSSARY.md](GLOSSARY.md) |
| Point an AI agent at this repository | [AGENTS.md](../AGENTS.md) |

---

## 9. Honest warnings

- **Nobody is promising this will be worth money.** The angels are art, and a
  receipt for work you did. Treat them as nothing more than that.
- **Every puzzle is public from day one.** Somebody else may be working on the
  same angel right now. Whoever lands the transaction first gets it.
- **The low-numbered angels are meant to be easy.** A person who writes one good
  program could take a lot of them quickly. We would rather say this out loud
  than have you discover it and feel cheated.
- **We cannot stop paid services.** If someone spends money on a stronger model,
  that is allowed. We are not going to pretend otherwise.
