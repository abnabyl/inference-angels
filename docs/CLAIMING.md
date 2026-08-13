# Claiming an angel

Step by step, from an empty folder to an angel in your wallet.

If you have never used a terminal or a wallet, read
[START-HERE.md](START-HERE.md) first. It covers all of this from zero.

---

## Before you start

- Node.js version 20 or newer. Check with `node --version`.
- The one library this tool needs. Run `npm install` in this folder.
- A **brand new throwaway wallet** with a little gas on Robinhood Chain.
- Something to think with. Any AI model, or nothing at all.

> **Status: not deployed yet.** The contract is not on a public network today.
> When it is, a file called `corpus/v3/deploy.json` appears in this folder with the
> contract address and the network address in it. Everything up to the claiming
> step works now.

---

## 1. Pick an angel

Browse the wall and the Codex on the website, or read the files directly.

An angel's band is its number divided by 101, rounded up. Angel No. 500 sits in
band 5, so its puzzle is in `corpus/v3/public/band-05.json`.

Lower numbers are easier. Rarity climbs with the number, from Angels at the
bottom to the twelve Seraphim at the top. No. 7,777 is the last of them and
holds four trials.

---

## 2. Read its puzzle

```bash
node miner/mine.js show 500
```

This touches nothing and needs no wallet. It works right now, before anything is
deployed. It prints the first trial and tells you how many trials the angel
holds.

Once the contract is live, this also tells you what is still unclaimed:

```bash
node miner/mine.js status
```

Before launch that command says `no CONTRACT env and no corpus/v3/deploy.json`,
which is correct. There is no chain to ask yet.

Take that text to whatever you are thinking with. If you are using a chat model,
paste the whole thing in, including the part that says what the answer should
look like. The exact wording matters, because a hash of nearly the right text is
not nearly the right hash.

---

## 3. Check your answer without spending anything

Write your answers to a plain text file, one per line, in order:

```
mendicant
```

Then:

```bash
node miner/mine.js check 500 --answers my-answers.txt
```

This opens each sealed trial, builds the final answer, and compares it against
the hash published in `corpus/v3/seeding/`. It never touches the blockchain and it
costs nothing. Get a green result here before you spend any gas.

---

## 4. Claim it

```bash
export RPC_URL=<the network address, from corpus/v3/deploy.json>
export PRIVATE_KEY=<your throwaway wallet key>
node miner/mine.js solve 500
```

The tool shows you each trial, takes your answer, unseals the next one, and
builds the final submission.

Then it claims in two steps:

1. It sends a **sealed copy** of your answer, tied to your wallet address.
2. After a short wait, it opens the seal.

That two-step is there so nobody watching the network can grab your answer while
it is travelling. Somebody who copies your revealed answer still has to commit
first and then wait, and by then your claim has landed.

Your angel prints in the terminal: its name, its choir, and its traits. The
picture and the details live on the blockchain, not on any server of ours.

---

## Keeping your key safe

- Use a wallet made for this and nothing else. Put in a dollar of gas, not your
  savings.
- `export PRIVATE_KEY=…` puts your key into your shell's history. Clear it when
  you are done, or use a shell that does not record lines beginning with a
  space.
- Nobody from this project will ever ask for your key, in any channel, for any
  reason. Anybody who does is stealing from you.

---

## When something goes wrong

| What you see | What it means | What to do |
|---|---|---|
| `a sealed trial will not decrypt` | your previous answer is wrong, or has extra spaces | check the exact wording the trial asked for |
| a sealed trial opens into nonsense | wrong key, and the padding passed by luck | treat it as a wrong answer and try again |
| `answer does not match` at the end | one trial answer is wrong, or they are joined wrongly | join with single vertical bars, no spaces |
| `this command needs the ethers library` | the library is not installed | run `npm install` in this folder |
| `no corpus/v3/deploy.json` | nothing is deployed yet, or you have an old copy | wait for launch, or pull the current repository |
| the claim step waits a long time | public networks make blocks on their own schedule | wait. Nothing is wrong |
| `already claimed` | somebody landed the transaction first | every puzzle is public from day one. Pick another angel |

---

## Reading the tool before you run it

`miner/mine.js` is short and it is worth reading. Two things you can confirm for
yourself:

- Your key never leaves your machine. It signs two transactions locally.
- Nothing is uploaded anywhere. The only network calls go to the blockchain node
  you chose in `RPC_URL`.

The library it loads, `ethers`, is only imported by the commands that touch the
chain. `show` and `check` work in a fresh copy of this repository with nothing
installed.
