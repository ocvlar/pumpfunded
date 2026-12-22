// Encrypted data files for the archive page. AES-GCM, key from the password by PBKDF2-SHA256.
// Files live in data/enc/<name>.txt as base64(iv | ciphertext of the gzipped text). The page decrypts them with the same password.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { gzipSync, gunzipSync } from "node:zlib";

const DIR = "data/enc", META = `${DIR}/meta.json`;
const te = new TextEncoder(), td = new TextDecoder();
const b64 = (u8) => Buffer.from(u8).toString("base64");
const unb64 = (s) => new Uint8Array(Buffer.from(s, "base64"));

async function derive(pw, salt, iter) {
  const base = await crypto.subtle.importKey("raw", te.encode(pw), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey({ name: "PBKDF2", hash: "SHA-256", salt, iterations: iter }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}
async function seal(key, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, gzipSync(te.encode(text), { level: 9 })));
  const out = new Uint8Array(12 + ct.length); out.set(iv); out.set(ct, 12);
  return b64(out);
}
async function unseal(key, s) {
  const u = unb64(s.trim());
  return td.decode(gunzipSync(new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: u.slice(0, 12) }, key, u.slice(12)))));
}

// create: make a new salt (first setup only). Throws on a wrong password.
export async function openVault(pw, { create = false } = {}) {
  if (!pw) throw new Error("ARCHIVE_PW is not set");
  let meta;
  if (existsSync(META)) meta = JSON.parse(readFileSync(META, "utf8"));
  else if (create) meta = { v: 1, iter: 600000, salt: b64(crypto.getRandomValues(new Uint8Array(16))) };
  else throw new Error(`${META} is missing`);
  const key = await derive(pw, unb64(meta.salt), meta.iter);
  if (meta.check) {
    if ((await unseal(key, meta.check).catch(() => "")) !== "pumpfunded") throw new Error("wrong ARCHIVE_PW");
  } else {
    meta.check = await seal(key, "pumpfunded");
    mkdirSync(DIR, { recursive: true }); writeFileSync(META, JSON.stringify(meta) + "\n");
  }
  const path = (name) => `${DIR}/${name}.txt`;
  return {
    has: (name) => existsSync(path(name)),
    read: async (name) => unseal(key, readFileSync(path(name), "utf8")),
    write: async (name, text) => { mkdirSync(DIR, { recursive: true }); writeFileSync(path(name), (await seal(key, text)) + "\n"); },
  };
}
