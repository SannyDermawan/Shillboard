/**
 * Writes the leaderboard Merkle root (data/public/snapshot.json) to Solana DEVNET as a Memo,
 * then records the signature in snapshot.json and snapshots.json (history).
 * Env: SOLANA_KEYPAIR (64-byte JSON array) or SOLANA_KEYPAIR_PATH; SOLANA_RPC_URL (devnet).
 */
import fs from "node:fs";
import path from "node:path";
import type { Snapshot } from "../src/lib/public-types";
import { address, buildMemoTx, keypairFromJson, Rpc } from "./lib/solana";
import { DATA, log, readJson, writeJson } from "./lib/util";

async function main() {
  const json = process.env.SOLANA_KEYPAIR || (process.env.SOLANA_KEYPAIR_PATH && fs.existsSync(process.env.SOLANA_KEYPAIR_PATH) ? fs.readFileSync(process.env.SOLANA_KEYPAIR_PATH, "utf8") : "");
  if (!json) {
    log("no devnet keypair configured; skipping snapshot publish");
    return;
  }
  const kp = keypairFromJson(json);
  const signer = address(kp);
  const rpc = new Rpc(process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com");
  const file = path.join(DATA, "public", "snapshot.json");
  const snap = readJson<Snapshot | null>(file, null);
  if (!snap) throw new Error("no snapshot.json; run the pipeline first");
  if (snap.memo) {
    log(`root ${snap.root.slice(0, 12)}… already published in ${snap.memo.signature}`);
    return;
  }
  let bal = await rpc.balance(signer);
  log(`signer ${signer} balance ${bal / 1e9} SOL (devnet)`);
  if (bal < 10_000) {
    try {
      const s = await rpc.airdrop(signer, 1_000_000_000);
      await rpc.confirm(s);
      bal = await rpc.balance(signer);
      log(`airdrop ok, balance ${bal / 1e9} SOL`);
    } catch (e) {
      log(`airdrop failed (${(e as Error).message}); fund ${signer} at https://faucet.solana.com (devnet)`);
      return;
    }
  }
  const memo = `shillboard:v1 root=${snap.root} at=${snap.generatedAt} callers=${snap.leaves.length}`;
  const { tx, signature } = buildMemoTx(kp, await rpc.blockhash(), memo);
  await rpc.send(tx);
  const slot = await rpc.confirm(signature);
  snap.memo = { cluster: "devnet", signature, slot, publishedAt: new Date().toISOString(), signer };
  writeJson(file, snap, true);
  const histFile = path.join(DATA, "public", "snapshots.json");
  const hist = readJson<Snapshot[]>(histFile, []);
  hist.unshift({ ...snap, leaves: [] });
  writeJson(histFile, hist.slice(0, 200), true);
  log(`memo published: https://explorer.solana.com/tx/${signature}?cluster=devnet`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
