#!/usr/bin/env node
// Inference Angels — reference miner.
//
//   node miner/mine.js status
//   node miner/mine.js show <tokenId>                 read trial 1 without a wallet
//   node miner/mine.js solve <tokenId>                interactive
//   node miner/mine.js solve <tokenId> --answers f    one answer per line, for agents
//   node miner/mine.js check <tokenId> --answers f    work it out, do not spend gas
//
// There is NO model to download and NO setup. Every answer is a fact of
// arithmetic. Bring whatever you like to think with.
//
// Env: RPC_URL (default local anvil), PRIVATE_KEY (throwaway wallet),
//      CONTRACT (or corpus/deploy.json)
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { createHash, createDecipheriv } from "node:crypto";
import { fileURLToPath } from "node:url";
// ethers is loaded ONLY by the commands that touch the chain, so `show` and
// `check` work in a fresh clone with nothing installed. The README promises
// you can read a puzzle with no setup; this is what keeps that true.
let _eth = null;
async function eth() {
  if (_eth) return _eth;
  try { _eth = await import("ethers"); }
  catch { throw new Error("this command needs the ethers library — run: npm install"); }
  return _eth;
}

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));

// corpus/v3/deploy.json ships with this repository and names the live chain.
// Read it. RPC_URL still wins when it is set, for anyone pointing at their own
// node or a local chain.
//
// This used to default straight to local anvil, so the first command a newcomer
// runs, `mine.js status`, talked to a machine that was not there and failed with
// "could not decode result data". Found on launch day, 2026-08-13.
function deployFile() {
  const f = path.join(ROOT, "corpus", "v3", "deploy.json");
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
}
const DEPLOY = deployFile();
const RPC = process.env.RPC_URL || DEPLOY?.rpc || "http://127.0.0.1:8545";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const bandOf = (id) => Math.ceil(id / 101);

const ABI = [
  "function frontier() view returns (uint256)",
  "function totalMinted() view returns (uint256)",
  "function answerHash(uint256) view returns (bytes32)",
  "function ownerOf(uint256) view returns (address)",
  "function commitBlock(bytes32) view returns (uint256)",
  "function commitMinBlocks() view returns (uint256)",
  "function commit(bytes32)",
  "function mint(uint256,bytes,bytes32)",
  "function tokenURI(uint256) view returns (string)",
];

function contractAddress() {
  if (process.env.CONTRACT) return process.env.CONTRACT;
  if (DEPLOY?.contract) return DEPLOY.contract;
  throw new Error("no CONTRACT env and no corpus/v3/deploy.json");
}

function loadPuzzle(tokenId) {
  const band = bandOf(tokenId);
  const f = path.join(ROOT, "corpus", "v3", "public", `band-${String(band).padStart(2, "0")}.json`);
  if (!fs.existsSync(f)) throw new Error(`no puzzle file for band ${band} (${f})`);
  const t = JSON.parse(fs.readFileSync(f, "utf8")).find((x) => x.tokenId === tokenId);
  if (!t) throw new Error(`angel ${tokenId} is not in the band file`);
  return t;
}

// Open a sealed trial with the answer to the one before it.
// A wrong key throws on padding ~255 times in 256; the remaining case returns
// nonsense, so the caller must also check the text reads as English.
function unseal(sealedB64, previousAnswer, tokenId, trialIndex) {
  const key = Buffer.from(sha(previousAnswer), "hex");
  const iv = Buffer.from(sha(`${tokenId}|iv|${trialIndex}`), "hex").subarray(0, 16);
  const d = createDecipheriv("aes-256-cbc", key, iv);
  return Buffer.concat([d.update(Buffer.from(sealedB64, "base64")), d.final()]).toString("utf8");
}
const looksReadable = (s) => /[a-z]{4,}/.test(s) && /\s/.test(s);

const rl = () => readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((res) => { const i = rl(); i.question(q, (a) => { i.close(); res(a); }); });

function banner(t) {
  const n = t.trials.length;
  console.log(`\n${"═".repeat(64)}`);
  console.log(`  ANGEL No. ${t.tokenId}   band ${t.band}   ${n} trial${n > 1 ? "s" : ""}`);
  console.log(`  ${t.trials.map((x) => x.kind).join("  →  ")}`);
  console.log(`${"═".repeat(64)}`);
}

// Walk the trials, collecting answers. Returns null if the miner gives up.
async function walk(t, supplied) {
  const answers = [];
  for (let i = 0; i < t.trials.length; i++) {
    const tr = t.trials[i];
    let text;
    if (i === 0) text = tr.statement;
    else {
      try { text = unseal(tr.sealed, answers[i - 1], t.tokenId, i); }
      catch { console.log(`\n  trial ${i} answer is wrong — trial ${i + 1} will not open.`); return null; }
      if (!looksReadable(text)) { console.log(`\n  trial ${i + 1} decrypted to nonsense. The key is wrong.`); return null; }
      console.log(`\n  ✓ trial ${i} answered — trial ${i + 1} unsealed`);
    }
    console.log(`\n${"─".repeat(64)}\n  TRIAL ${i + 1} of ${t.trials.length}  ·  ${tr.kind}\n${"─".repeat(64)}\n`);
    console.log(text);
    let a = supplied ? supplied[i] : await ask(`\n  your answer for trial ${i + 1} (or /quit) > `);
    if (a === undefined || a === null) { console.log(`\n  no answer supplied for trial ${i + 1}`); return null; }
    a = String(a).trim();
    if (a === "/quit") return null;
    answers.push(a);
  }
  return answers;
}

const finalAnswer = (tokenId, answers) => sha(`${tokenId}|${answers.join("|")}`);
const onchainHash = async (tokenId, answer) => {
  const { keccak256, AbiCoder, toUtf8Bytes } = await eth();
  return keccak256(AbiCoder.defaultAbiCoder().encode(["uint256", "bytes"], [tokenId, toUtf8Bytes(answer)]));
};

async function cmdShow(tokenId) {
  const t = loadPuzzle(tokenId);
  banner(t);
  console.log(`\n${t.trials[0].statement}\n`);
  if (t.trials.length > 1) console.log(`  ...and ${t.trials.length - 1} more, each sealed by the answer before it.\n`);
}

async function cmdCheck(tokenId, flags) {
  const t = loadPuzzle(tokenId);
  banner(t);
  const supplied = flags.answers
    ? fs.readFileSync(flags.answers, "utf8").split("\n").map((x) => x.trim()).filter(Boolean)
    : null;
  const answers = await walk(t, supplied);
  if (!answers) { console.log("\n  stopped.\n"); return; }
  const ans = finalAnswer(tokenId, answers);
  console.log(`\n  final answer : ${ans}`);
  const oc = await onchainHash(tokenId, ans);
  console.log(`  on-chain form: ${oc}`);
  const seedFile = path.join(ROOT, "corpus", "v3", "seeding", `band-${String(bandOf(tokenId)).padStart(2, "0")}-hashes.json`);
  if (fs.existsSync(seedFile)) {
    const want = JSON.parse(fs.readFileSync(seedFile, "utf8")).find((x) => x.tokenId === tokenId)?.answerHash;
    console.log(want === oc ? "\n  ✓ MATCHES the published hash. This would mint.\n"
                            : "\n  ✗ does not match the published hash.\n");
  }
}

async function cmdSolve(tokenId, flags) {
  if (!process.env.PRIVATE_KEY) throw new Error("set PRIVATE_KEY to a throwaway wallet");
  const { Contract, JsonRpcProvider, Wallet, keccak256, AbiCoder, toUtf8Bytes, hexlify, randomBytes } = await eth();
  const provider = new JsonRpcProvider(RPC);
  const wallet = new Wallet(process.env.PRIVATE_KEY, provider);
  const ia = new Contract(contractAddress(), ABI, wallet);

  const owner = await ia.ownerOf(tokenId).catch(() => null);
  if (owner) throw new Error(`angel ${tokenId} is already claimed by ${owner}`);

  const t = loadPuzzle(tokenId);
  banner(t);
  const supplied = flags.answers
    ? fs.readFileSync(flags.answers, "utf8").split("\n").map((x) => x.trim()).filter(Boolean)
    : null;
  const t0 = Date.now();
  const answers = await walk(t, supplied);
  if (!answers) { console.log("\n  stopped. Nothing was sent to the chain.\n"); return; }

  const answer = finalAnswer(tokenId, answers);
  const answerBytes = toUtf8Bytes(answer);
  if ((await onchainHash(tokenId, answer)) !== (await ia.answerHash(tokenId)))
    throw new Error("answer does not match the on-chain hash — nothing was spent");
  console.log(`\n  ✓ all ${answers.length} trials answered and verified (${((Date.now() - t0) / 1000).toFixed(1)}s)`);

  const salt = hexlify(randomBytes(32));
  const commitment = keccak256(
    AbiCoder.defaultAbiCoder().encode(["address", "uint256", "bytes32", "bytes"], [wallet.address, tokenId, salt, answerBytes])
  );
  console.log("  sealing your answer on-chain...");
  await (await ia.commit(commitment)).wait();
  const minAge = Number(await ia.commitMinBlocks());
  const cb = Number(await ia.commitBlock(commitment));
  // Wait past the minimum, not exactly to it. Public endpoints sit behind a pool
  // of nodes at slightly different heights: eth_blockNumber can answer from one
  // that is ahead while estimateGas runs on one that is behind, which then sees
  // the commitment as too young and reverts. A few blocks of margin costs
  // seconds and removes the race.
  const MARGIN = 3;
  process.stdout.write(`  waiting ${minAge} blocks (plus ${MARGIN} for safety)... `);
  let stalls = 0;
  for (;;) {
    if ((await provider.getBlockNumber()) >= cb + minAge + MARGIN) break;
    await new Promise((r) => setTimeout(r, 500));
    if (++stalls % 6 === 0) await provider.send("anvil_mine", ["0x1"]).catch(() => {});
  }
  console.log("opening it and claiming...");
  // And if a lagging node still refuses, wait and ask again. The commitment is
  // already on chain and stays good for commitMaxBlocks, so retrying is free.
  const TOO_YOUNG = "0x99b0f4c3";
  let rc;
  for (let attempt = 1; ; attempt++) {
    try {
      rc = await (await ia.mint(tokenId, answerBytes, salt)).wait();
      break;
    } catch (e) {
      const tooYoung = String(e?.data ?? e?.info?.error?.data ?? "").startsWith(TOO_YOUNG);
      if (!tooYoung || attempt >= 10) throw e;
      console.log(`  the node still calls the commitment too young (try ${attempt}). Waiting 5s...`);
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
  console.log(`\n✓✓✓ CLAIMED Angel No. ${tokenId} to ${wallet.address}`);
  console.log(`    tx ${rc.hash}`);
  const meta = JSON.parse(Buffer.from((await ia.tokenURI(tokenId)).split(",")[1], "base64").toString("utf8"));
  console.log(`    "${meta.name}" — ${meta.attributes.map((a) => `${a.trait_type}:${a.value}`).join(" · ")}\n`);
}

async function cmdStatus() {
  const { Contract, JsonRpcProvider } = await eth();
  const provider = new JsonRpcProvider(RPC);
  const ia = new Contract(contractAddress(), ABI, provider);
  console.log(`\n  claimed : ${await ia.totalMinted()} / 7777`);
  console.log(`  frontier: No. ${await ia.frontier()}\n`);
}

const [, , cmd, ...rest] = process.argv;
const flags = {};
const ai = rest.indexOf("--answers");
if (ai >= 0) flags.answers = rest[ai + 1];
try {
  if (cmd === "status") await cmdStatus();
  else if (cmd === "show") await cmdShow(Number(rest[0]));
  else if (cmd === "check") await cmdCheck(Number(rest[0]), flags);
  else if (cmd === "solve") await cmdSolve(Number(rest[0]), flags);
  else console.log("usage: mine.js status | show <id> | check <id> --answers f | solve <id> [--answers f]");
} catch (e) {
  console.error(`error: ${e.message}`);
  process.exit(1);
}
