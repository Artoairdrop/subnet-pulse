# Subnet Pulse — Bittensor Subnet Health & Anomaly Monitor

Track 2 (Tools and Infrastructure) entry for the 2026 Bittensor Global Hackathon.

Subnet teams and validators today eyeball explorers to spot trouble: a subnet
losing validators, stake concentrating in one validator, a thin miner set that
is easy to game, or emissions spiking far from the network median. Subnet Pulse
turns a subnet snapshot into a ranked health report with plain-language flags.

## What it does
- **Load live snapshot**: one click fetches real Finney subnet data (144 subnets
  verified 26 Dec 2026) from the public keyless Taoswap API
  (`https://api.taoswap.org/v2/subnets/`, CORS-open, read-only) and maps it to
  the snapshot schema: active miners, emission %, tempo, top-10 holder share,
  Nakamoto coefficient. Source + fetch timestamp shown in UI.
- Or load a snapshot as JSON/CSV paste, a JSON URL (adapter), or the labelled sample.
- Offline/CLI: `node scripts/export-snapshot.mjs snapshot.json` (zero deps).
- Health score (0-100) and grade per subnet, worst first.
- Flags: inactive subnet, fragile validator count, thin miner set, top-validator
  stake concentration (>=33% warn, >=50% critical), emission >=4x median, zero
  emission while active.
- One-click Markdown report export for team chat / governance posts.

## Run
Open `index.html` in a browser (no build step), or serve the folder statically.
Tests: `npm test` (Node, no dependencies).

## Honest scope
Live data comes from the Taoswap public API (third-party indexer of Finney),
fetched read-only in your browser; if it is down, paste/URL/sample paths still
work. The list endpoint has no per-subnet validator count, so live rows show
Nakamoto coefficient + top-10 share instead of inventing one. The bundled
sample data is illustrative and clearly labelled. No keys, no wallet, no
transactions. Tests include a trimmed real Taoswap response fixture.

## Snapshot shape
`[{netuid, name, validators, miners, emission, tempo, active, topValidatorShare}]`
(CSV with the same column names also works.)
