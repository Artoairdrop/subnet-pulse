# Subnet Pulse — Bittensor Subnet Health & Anomaly Monitor

Track 2 (Tools and Infrastructure) entry for the 2026 Bittensor Global Hackathon.

Subnet teams and validators today eyeball explorers to spot trouble: a subnet
losing validators, stake concentrating in one validator, a thin miner set that
is easy to game, or emissions spiking far from the network median. Subnet Pulse
turns a subnet snapshot into a ranked health report with plain-language flags.

## What it does
- Load a snapshot as JSON/CSV paste, a JSON URL (adapter), or the labelled sample.
- Health score (0-100) and grade per subnet, worst first.
- Flags: inactive subnet, fragile validator count, thin miner set, top-validator
  stake concentration (>=33% warn, >=50% critical), emission >=4x median, zero
  emission while active.
- One-click Markdown report export for team chat / governance posts.

## Run
Open `index.html` in a browser (no build step), or serve the folder statically.
Tests: `npm test` (Node, no dependencies).

## Honest scope
Analysis runs locally on a snapshot you provide. The URL adapter can fetch any
JSON endpoint that returns the documented shape, so a Taostats/subtensor indexer
export can be plugged in without code changes. The bundled sample data is
illustrative and clearly labelled — it is not live chain data. No keys, no
wallet, no transactions.

## Snapshot shape
`[{netuid, name, validators, miners, emission, tempo, active, topValidatorShare}]`
(CSV with the same column names also works.)
