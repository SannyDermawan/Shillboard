import crypto from "node:crypto";
import bs58 from "bs58";
import { describe, expect, it } from "vitest";
import { address, buildMemoTx, compactU16, generateKeypair, MEMO_PROGRAM } from "../lib/solana";
import { merkle, proofFor, verifyProof, leafString } from "../../src/lib/merkle";

describe("devnet memo transaction", () => {
  it("encodes compact-u16 like the Solana runtime", () => {
    expect(compactU16(0)).toEqual([0]);
    expect(compactU16(127)).toEqual([0x7f]);
    expect(compactU16(128)).toEqual([0x80, 0x01]);
    expect(compactU16(16384)).toEqual([0x80, 0x80, 0x01]);
  });
  it("builds a correctly signed memo transaction", () => {
    const kp = generateKeypair();
    expect(bs58.decode(address(kp))).toHaveLength(32);
    const bh = bs58.encode(crypto.randomBytes(32));
    const { tx, signature } = buildMemoTx(kp, bh, "shillboard:v1 root=abc");
    expect(tx[0]).toBe(1);
    const sig = tx.slice(1, 65);
    const msg = tx.slice(65);
    expect(bs58.encode(sig)).toBe(signature);
    const spki = Buffer.concat([Buffer.from("302a300506032b6570032100", "hex"), Buffer.from(kp.publicKey)]);
    const pub = crypto.createPublicKey({ key: spki, format: "der", type: "spki" });
    expect(crypto.verify(null, Buffer.from(msg), pub, Buffer.from(sig))).toBe(true);
    expect(bs58.encode(msg.slice(4 + 32, 4 + 64))).toBe(MEMO_PROGRAM);
    expect(new TextDecoder().decode(msg.slice(-22))).toBe("shillboard:v1 root=abc");
  });
});

describe("merkle snapshot", () => {
  const leaves = ["a", "b", "c", "d", "e"].map((c, i) => ({ channel: c, grade: "B", score: 60 + i, scoredCalls: 20 + i, medianR24h: i, pctPositive7d: 50, pctDead: 10 }));
  it("every leaf proves against the root, a changed leaf does not", async () => {
    const { root, levels } = await merkle(leaves);
    for (let i = 0; i < leaves.length; i++) expect(await verifyProof(leafString(leaves[i]), proofFor(levels, i), root)).toBe(true);
    const forged = { ...leaves[2], grade: "A" };
    expect(await verifyProof(leafString(forged), proofFor(levels, 2), root)).toBe(false);
  });
  it("is independent of input order", async () => {
    expect((await merkle(leaves)).root).toBe((await merkle([...leaves].reverse())).root);
  });
});
