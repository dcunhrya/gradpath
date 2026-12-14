import { createHmac, timingSafeEqual, randomBytes } from "node:crypto";
import { get, put, BlobPreconditionFailedError } from "@vercel/blob";

const site = "https://dcunhrya.github.io/gradpath/";
const owner = 109922126;
const pathname = "progress/" + owner + ".json";

function sign(message) {
  return createHmac("sha256", process.env.SESSION_SECRET)
    .update(message)
    .digest("base64url");
}

function authorized(header) {
  const match = /^Bearer (\d{13}\.\w{32})\.([\w-]{43})$/.exec(header || "");
  return (
    match &&
    Number(match[1].split(".")[0]) > Date.now() &&
    timingSafeEqual(Buffer.from(match[2]), Buffer.from(sign(match[1])))
  );
}

async function exchange(body, res) {
  const { code, verifier } = body || {};
  if (!/^[a-zA-Z0-9_-]{8,128}$/.test(code) || !/^[\w-]{43}$/.test(verifier))
    return res.status(400).end();
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: process.env.GH_CLIENT_ID,
      client_secret: process.env.GH_CLIENT_SECRET,
      redirect_uri: site,
      code,
      code_verifier: verifier,
    }),
  });
  const { access_token } = await response.json();
  if (!access_token) return res.status(401).end();
  const user = await fetch("https://api.github.com/user", {
    headers: {
      Authorization: "Bearer " + access_token,
      "User-Agent": "Gradpath",
    },
  });
  if (!user.ok) return res.status(401).end();
  const { id, login } = await user.json();
  if (id !== owner) return res.status(403).end();
  const expires = Date.now() + 30 * 86400000;
  const message = expires + "." + randomBytes(16).toString("hex");
  return res.json({ login, id, expires, token: message + "." + sign(message) });
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Access-Control-Allow-Origin", new URL(site).origin);
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Max-Age", "3600");
  if (req.method === "OPTIONS") return res.status(204).end();
  try {
    if (req.method === "POST") return await exchange(req.body, res);
    if (!authorized(req.headers.authorization)) return res.status(401).end();
    if (req.method === "GET") {
      const stored = await get(pathname, {
        access: "private",
        useCache: false,
      });
      if (!stored) return res.json({ data: {}, version: null });
      const data = await new Response(stored.stream).json();
      return res.json({ data, version: stored.blob.etag });
    }
    if (req.method !== "PUT") return res.status(405).end();
    const { data, version } = req.body || {};
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      !(
        version === null ||
        (typeof version === "string" &&
          version.length > 0 &&
          version.length < 256)
      )
    )
      return res.status(400).end();
    const content = JSON.stringify(data);
    if (Buffer.byteLength(content) > 2000000) return res.status(413).end();
    const saved = await put(pathname, content, {
      access: "private",
      addRandomSuffix: false,
      contentType: "application/json",
      allowOverwrite: version !== null,
      ifMatch: version ?? undefined,
    });
    return res.json({ version: saved.etag });
  } catch (error) {
    if (
      error instanceof BlobPreconditionFailedError ||
      error.message?.includes("already exists")
    )
      return res.status(409).end();
    return res.status(503).end();
  }
}
