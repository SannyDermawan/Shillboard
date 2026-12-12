/**
 * Minimal Solana devnet client for one job: write a Memo with the leaderboard's Merkle root.
 * Hand-built legacy transaction (one signer, Memo program), signed with node:crypto ed25519.
 * No mainnet: the RPC URL must contain "devnet".
 */
import crypto from "node:crypto";
import bs58 from "bs58";

export const MEMO_PROGRAM = "MemoSq4gqABAXKb96qnH8TysNcWxMyWCqXgDLGmfcHr";

export interface Keypair {
  publicKey: Uint8Array; // 32 bytes
  secretKey: Uint8Array; // 64 bytes: seed || public key (Solana CLI format)
}

export function keypairFromJson(json: string): Keypair {
  const arr = Uint8Array.from(JSON.parse(json) as number[]);
  if (arr.length !== 64) throw new Error("keypair must be a 64-byte JSON array");
  return { secretKey: arr, publicKey: arr.slice(32) };
}

export function generateKeypair(): Keypair {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ed25519");
  const seed = privateKey.export({ format: "der", type: "pkcs8" }).subarray(-32);
  const pub = publicKey.export({ format: "der", type: "spki" }).subarray(-32);
  const secretKey = new Uint8Array(64);
  secretKey.set(seed);
  secretKey.set(pub, 32);
  return { secretKey, publicKey: new Uint8Array(pub) };
}

export const address = (kp: Keypair) => bs58.encode(kp.publicKey);

function sign(kp: Keypair, msg: Uint8Array): Uint8Array {
  const pkcs8 = Buffer.concat([Buffer.from("302e020100300506032b657004220420", "hex"), Buffer.from(kp.secretKey.slice(0, 32))]);
  const key = crypto.createPrivateKey({ key: pkcs8, format: "der", type: "pkcs8" });
  return new Uint8Array(crypto.sign(null, Buffer.from(msg), key));
}

export function compactU16(n: number): number[] {
  const out: number[] = [];
  let v = n;
  for (;;) {
    let b = v & 0x7f;
    v >>= 7;
    if (v) b |= 0x80;
    out.push(b);
    if (!v) return out;
  }
}

/** Serialized, signed legacy transaction with a single Memo instruction. */
export function buildMemoTx(kp: Keypair, recentBlockhash: string, memo: string): { tx: Uint8Array; signature: string } {
  const data = new TextEncoder().encode(memo);
  const msg = Uint8Array.from([
    1, 0, 1, // header: 1 signer, 0 readonly signed, 1 readonly unsigned (memo program)
    ...compactU16(2),
    ...kp.publicKey,
    ...bs58.decode(MEMO_PROGRAM),
    ...bs58.decode(recentBlockhash),
    ...compactU16(1), // one instruction
    1, // program id index
    ...compactU16(0), // no accounts
    ...compactU16(data.length),
    ...data,
  ]);
  const sig = sign(kp, msg);
  return { tx: Uint8Array.from([...compactU16(1), ...sig, ...msg]), signature: bs58.encode(sig) };
}

export class Rpc {
  constructor(public url: string) {
    if (!/devnet/.test(url)) throw new Error("Shillboard only writes to Solana devnet");
  }
  async call<T>(method: string, params: unknown[] = []): Promise<T> {
    const res = await fetch(this.url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    });
    const body = (await res.json()) as { result?: T; error?: { message: string } };
    if (body.error) throw new Error(`${method}: ${body.error.message}`);
    return body.result as T;
  }
  balance = async (addr: string) => (await this.call<{ value: number }>("getBalance", [addr, { commitment: "confirmed" }])).value;
  blockhash = async () => (await this.call<{ value: { blockhash: string } }>("getLatestBlockhash", [{ commitment: "confirmed" }])).value.blockhash;
  airdrop = (addr: string, lamports: number) => this.call<string>("requestAirdrop", [addr, lamports]);
  send = (tx: Uint8Array) => this.call<string>("sendTransaction", [Buffer.from(tx).toString("base64"), { encoding: "base64", preflightCommitment: "confirmed" }]);
  async confirm(sig: string, timeoutMs = 60_000): Promise<number | null> {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const r = await this.call<{ value: ({ slot: number; confirmationStatus: string; err: unknown } | null)[] }>("getSignatureStatuses", [[sig], { searchTransactionHistory: true }]);
      const st = r.value[0];
      if (st?.err) throw new Error(`transaction failed: ${JSON.stringify(st.err)}`);
      if (st && (st.confirmationStatus === "confirmed" || st.confirmationStatus === "finalized")) return st.slot;
      await new Promise((r) => setTimeout(r, 2000));
    }
    return null;
  }
}
