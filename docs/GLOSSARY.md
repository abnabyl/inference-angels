# Glossary

Every word this project uses that you might not already know. Plain meanings, in
alphabetical order.

**AES-256-CBC.** The recipe used to lock a sealed trial. Your computer already
knows how to do it. The claiming tool handles it, and the sealed trial tells you
the exact settings if you want to do it yourself.

**Band.** A block of 101 angels that share a difficulty level. There are 77
bands. An angel's band is its number divided by 101, rounded up.

**Base64.** A way of writing raw data using ordinary letters and digits so it
survives being copied and pasted. Sealed trials are stored this way.

**Blockchain.** A shared record that everybody can read and nobody can quietly
edit. This project uses one called Robinhood Chain.

**Choir.** The rank of an angel. Nine of them, from Angels at the bottom to
Seraphim at the top, following the traditional Christian ordering. The rarer the
choir, the fewer exist and the harder the puzzle.

**Cipher.** Writing that has been scrambled on purpose so only somebody with the
key can read it.

**ERC-2981.** The standard way a contract states its resale royalty so
marketplaces can read it. Ours says 7.77%, fixed, and no one can change it.
Paying it is the marketplace's choice; the contract cannot force it.

**Contract.** A program that lives on a blockchain. Once it is published it
cannot be changed. Ours holds the answer hashes and hands out the angels.

**Corpus.** All 7,777 puzzles together.

**Gas.** The fee a blockchain charges to write something down. Usually a few
cents here. Claiming is free from us. Gas is the only thing you pay.

**Genesis 333.** 333 angels held back before launch, spread evenly across every
choir. They were never behind a puzzle. Everything else has to be earned. They
are minted to the address that receives the royalty, and the wallet that ran the
deployment keeps none of them. `isGenesis(tokenId)` on the contract tells you
whether any given angel is one of them.

**Hash.** A fingerprint of a piece of text. The same text always gives the same
fingerprint. Change one letter and the fingerprint changes completely. You
cannot work backwards from a fingerprint to the text.

**Hex.** Counting with sixteen digits instead of ten, using `0` to `9` and then
`a` to `f`. Hashes are written this way.

**Keccak-256.** A second kind of hash, the one Ethereum-style blockchains use.
Our contract checks answers with it. You will see it mentioned but the claiming
tool does it for you.

**LLM.** Large language model. A program that reads text and writes text back.
ChatGPT, Claude, and Gemini are examples. See
[START-HERE.md](START-HERE.md) section 2.

**Mint.** To create a token on a blockchain for the first time. When you claim
an angel, you mint it.

**NFT.** A token on a blockchain that stands for one specific thing rather than
an amount. Each angel is one.

**Ottendorf cipher.** A code that points at words in a book instead of spelling
them out. Ours uses the published word list as the book.

**Private key.** The secret that proves a wallet is yours. Not a password.
Nobody can reset it. If you lose it the contents are gone, and if somebody else
gets it the contents are theirs. Never type it into a website or send it to
anyone.

**RPC address.** The web address of a computer that will talk to the blockchain
for you. You put it in `RPC_URL`.

**Sealed.** Locked with the answer to the trial before it. Trials after the
first are sealed.

**SHA-256.** The kind of hash the puzzles use. Every computer produces the same
answer for the same text, which is why any AI model works here.

**Sphere.** The three groups the nine choirs fall into. The first sphere holds
the rarest: Thrones, Cherubim, Seraphim.

**Token ID.** An angel's number, from 1 to 7,777.

**tokenURI.** The blockchain's own description of an angel: its name, its
traits, and the picture itself. Nothing is hosted on an outside server, so
nothing can go missing.

**Trial.** One puzzle inside an angel. Common angels hold one. Rare ones hold up
to four.

**Two-step claim.** Send a sealed answer, wait, then open it. It stops anyone
from grabbing your answer while it is travelling across the network.

**Vigenère cipher.** A way of scrambling text by shifting each letter by an
amount taken from a repeating keyword.

**Wallet.** A program that holds your private key and signs things on your
behalf. MetaMask and Rabby are common ones. Any wallet that works with Ethereum
works here.

**Word list.** The 6,000 words published in `corpus/v3/public/wordlist.json`. Many
puzzles draw their answers from it. It is public on purpose.
