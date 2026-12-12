/**
 * Writes the leaderboard Merkle root (data/public/snapshot.json) to Solana DEVNET as a Memo,
 * then records the signature in snapshot.json and snapshots.json (history).
 * Env: SOLANA_KEYPAIR (64-byte JSON array) or SOLANA_KEYPAIR_PATH; SOLANA_RPC_URL (devnet).
 */
import fs from "node:fs";
import path from "node:path";
import type { Snapshot } from "../src/lib/public-types";
import { address, buildMemoTx, generateKeypair, keypairFromJson, Rpc } from "./lib/solana";
import { DATA, log, readJson, writeJson } from "./lib/util";

/**
 * Key source: SOLANA_KEYPAIR (JSON) or the file at SOLANA_KEYPAIR_PATH. With SOLANA_GENERATE_IF_MISSING=1 a
 * throwaway devnet key is created at that path (CI keeps it in the Actions cache, never in git or logs).
 */
function loadKey(): string {
  if (process.env.SOLANA_KEYPAIR) return process.env.SOLANA_KEYPAIR;
  const p = process.env.SOLANA_KEYPAIR_PATH;
  if (!p) return "";
  if (!fs.existsSync(p) && process.env.SOLANA_GENERATE_IF_MISSING === "1") {
    fs.mkdirSync(path.dirname(p), { recursive: true, mode: 0o700 });
    fs.writeFileSync(p, JSON.stringify(Array.from(generateKeypair().secretKey)), { mode: 0o600 });
    log("generated a new devnet signer");
  }
  return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : "";
}

async function main() {
  const json = loadKey();
  if (!json) {
    log("no devnet keypair configured; skipping snapshot publish");
    return;
  }
  const kp = keypairFromJson(json);
  const signer = address(kp);
  const rpc = new Rpc(process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com");
  const signerFile = path.join(DATA, "public", "signer.json");
  const writeSigner = (balance: number, note: string) =>
    writeJson(signerFile, { cluster: "devnet", address: signer, balanceSol: balance / 1e9, checkedAt: new Date().toISOString(), note }, true);
  const file = path.join(DATA, "public", "snapshot.json");
  const snap = readJson<Snapshot | null>(file, null);
  if (!snap) throw new Error("no snapshot.json; run the pipeline first");
  let bal = await rpc.balance(signer);
  writeSigner(bal, "ok");
  if (snap.memo) {
    log(`root ${snap.root.slice(0, 12)}… already published in ${snap.memo.signature}`);
    return;
  }
  log(`signer ${signer} balance ${bal / 1e9} SOL (devnet)`);
  if (bal < 10_000) {
    try {
      const s = await rpc.airdrop(signer, 1_000_000_000);
      await rpc.confirm(s);
      bal = await rpc.balance(signer);
      log(`airdrop ok, balance ${bal / 1e9} SOL`);
      writeSigner(bal, "ok");
    } catch (e) {
      log(`airdrop failed (${(e as Error).message}); fund ${signer} at https://faucet.solana.com (devnet)`);
      writeSigner(bal, "needs devnet SOL");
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
