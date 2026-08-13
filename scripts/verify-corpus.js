#!/usr/bin/env node
// Check the published puzzles for yourself.
//
//   node scripts/verify-corpus.js
//   RPC=<url> CONTRACT=<addr> node scripts/verify-corpus.js   also check the chain
//
// It recomputes a fingerprint over every published band file. At deploy the
// same fingerprint is fixed on-chain, so a match proves the puzzles you hold
// are the ones the contract sealed. No answers are needed and none are shown.
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PUB = path.join(ROOT, "corpus", "v3", "public");
const SEED = path.join(ROOT, "corpus", "v3", "seeding");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const { keccak256, toUtf8Bytes } = await import("ethers");
const keccakFile = (p) => keccak256(fs.readFileSync(p));
const keccakStr = (s) => keccak256(toUtf8Bytes(s));

if (!fs.existsSync(PUB)) { console.error(`no published corpus at ${PUB}`); process.exit(1); }

const bands = fs.readdirSync(PUB).filter((f) => /^band-\d\d\.json$/.test(f)).sort();
let angels = 0, trials = 0, sealed = 0;
const kinds = {};
const perBand = [];

for (const f of bands) {
  const raw = fs.readFileSync(path.join(PUB, f), "utf8");
  const arr = JSON.parse(raw);
  for (const p of arr) {
    angels++;
    if (!Array.isArray(p.trials) || !p.trials.length) { console.error(`angel ${p.tokenId} has no trials`); process.exit(1); }
    p.trials.forEach((t, i) => {
      trials++;
      kinds[t.kind] = (kinds[t.kind] || 0) + 1;
      if (i === 0 && !t.statement) { console.error(`angel ${p.tokenId} trial 1 is not readable`); process.exit(1); }
      if (i > 0) { if (!t.sealed) { console.error(`angel ${p.tokenId} trial ${i + 1} is not sealed`); process.exit(1); } sealed++; }
    });
  }
  perBand.push([f, keccakFile(path.join(PUB, f))]);
}
// Must match scripts/deploy.js exactly: the manifest maps band file -> keccak
// of its bytes, and the corpus hash is the keccak of that manifest as written.
const manifest = { bands: Object.fromEntries(perBand) };
const corpusHash = keccakStr(JSON.stringify(manifest, null, 1));

// the seeding files must line up one for one, and hold no answers
let hashes = 0;
for (const f of fs.readdirSync(SEED).filter((x) => x.endsWith("-hashes.json"))) {
  for (const h of JSON.parse(fs.readFileSync(path.join(SEED, f), "utf8"))) {
    if (!/^0x[0-9a-f]{64}$/.test(h.answerHash)) { console.error(`bad hash for ${h.tokenId}`); process.exit(1); }
    hashes++;
  }
}

console.log(`  bands            ${bands.length}`);
console.log(`  angels           ${angels}`);
console.log(`  trials           ${trials}   (${sealed} sealed)`);
console.log(`  answer hashes    ${hashes}`);
console.log(`  kinds            ${Object.entries(kinds).map(([k, v]) => `${k} ${v}`).join(" · ")}`);
console.log(`\n  corpus fingerprint  ${corpusHash}`);

if (angels !== hashes) { console.error(`\n  MISMATCH: ${angels} angels but ${hashes} hashes`); process.exit(1); }

if (process.env.RPC && process.env.CONTRACT) {
  const { Contract, JsonRpcProvider } = await import("ethers");
  const c = new Contract(process.env.CONTRACT, ["function corpusHash() view returns (bytes32)"], new JsonRpcProvider(process.env.RPC));
  const onchain = await c.corpusHash();
  console.log(`  on-chain            ${onchain}`);
  console.log(onchain.toLowerCase() === corpusHash.toLowerCase()
    ? "\n  ✓ the published puzzles are the ones the contract sealed.\n"
    : "\n  ✗ MISMATCH — these are not the sealed puzzles.\n");
  if (onchain.toLowerCase() !== corpusHash.toLowerCase()) process.exit(1);
} else {
  console.log(`\n  set RPC and CONTRACT to also check this against the chain.\n`);
}
