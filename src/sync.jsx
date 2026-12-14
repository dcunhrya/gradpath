import React, { useEffect, useState, useRef } from "react";
import { CloudCheck, CloudOff, RefreshCw, LogOut } from "lucide-react";
import { reconcile } from "./merge";

const endpoint = "https://gradpath-sync-dcunhrya.vercel.app/api/progress";
const clientId = "Iv23liCh2IEFF8YT1G0q";
const site = "https://dcunhrya.github.io/gradpath/";
const guestKey = "gradpath.v1";
const sessionKey = "gradpath.session";
const keyFor = (session) => "gradpath.account." + session.id;
const encode = (bytes) =>
  btoa(String.fromCharCode(...bytes))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replaceAll("=", "");
const random = () => encode(crypto.getRandomValues(new Uint8Array(32)));
function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

async function login() {
  const verifier = random(),
    state = random();
  const challenge = encode(
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)),
    ),
  );
  sessionStorage.setItem(
    "gradpath.oauth",
    JSON.stringify({ verifier, state, path: location.hash }),
  );
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: site,
    state,
    code_challenge: challenge,
    code_challenge_method: "S256",
    allow_signup: "false",
  });
  location.assign("https://github.com/login/oauth/authorize?" + params);
}

export async function finishLogin() {
  const params = new URLSearchParams(location.search);
  if (!params.has("code") && !params.has("error")) return;
  const pending = JSON.parse(
    sessionStorage.getItem("gradpath.oauth") || "null",
  );
  sessionStorage.removeItem("gradpath.oauth");
  history.replaceState(null, "", location.pathname + (pending?.path || "#/"));
  if (!pending || params.get("state") !== pending.state || !params.has("code"))
    throw Error("Sign-in cancelled or expired. Try again from this device.");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      code: params.get("code"),
      verifier: pending.verifier,
    }),
  });
  if (!response.ok)
    throw Error(
      response.status === 403
        ? "This personal sync service is restricted to dcunhrya."
        : "GitHub sign-in failed. Try signing in again.",
    );
  const session = await response.json();
  const prior = read(keyFor(session)) || { data: {}, base: {} };
  const guest = read(guestKey);
  if (guest && Object.keys(guest).length) {
    const merged = reconcile({}, guest, prior.data);
    if (merged.conflicts.length) {
      // Retain both sets before choosing which drafts to carry forward.
      localStorage.setItem(
        "gradpath.prelogin." + Date.now(),
        JSON.stringify(guest),
      );
      if (
        !confirm(
          "This browser has different offline edits for the same fields. Use the guest edits for those fields? Cancel keeps the account versions.",
        )
      ) {
        merged.data = reconcile({}, prior.data, guest).data;
      }
    }
    prior.data = merged.data;
    localStorage.setItem(keyFor(session), JSON.stringify(prior));
    localStorage.removeItem(guestKey);
  }
  localStorage.setItem(sessionKey, JSON.stringify(session));
}

export function useProgress() {
  const [session] = useState(() => read(sessionKey));
  const [profile, setProfile] = useState(() =>
    session
      ? read(keyFor(session)) || { data: {}, base: {} }
      : { data: read(guestKey) || {}, base: {} },
  );
  const current = useRef(profile);
  const [status, setStatus] = useState(session ? "Connecting" : "Local");
  const [warning, warn] = useState(false);
  const [conflict, resolve] = useState(null);
  const busy = useRef(false);
  const pending = useRef(null);
  const closed = useRef(false);
  const blocked = useRef(false);
  const [menu, open] = useState(false);
  function save(next) {
    current.current = next;
    setProfile(next);
    try {
      if (session) localStorage.setItem(keyFor(session), JSON.stringify(next));
      else localStorage.setItem(guestKey, JSON.stringify(next.data));
      warn(false);
    } catch {
      warn(true);
    }
  }
  function setData(data) {
    save({ ...current.current, data });
    if (session) {
      clearTimeout(pending.current);
      if (!blocked.current) setStatus("Saving");
      pending.current = setTimeout(sync, 1500);
    }
  }
  function update(id, patch) {
    const { data } = current.current;
    setData({ ...data, [id]: { ...data[id], ...patch } });
  }
  async function request(method, payload) {
    const response = await fetch(endpoint, {
      method,
      signal: AbortSignal.timeout(16000),
      headers: {
        Authorization: "Bearer " + session.token,
        "Content-Type": "application/json",
      },
      body: payload && JSON.stringify(payload),
    });
    if (!response.ok) throw response;
    return response.json();
  }
  async function sync() {
    if (!session || closed.current || busy.current || blocked.current) return;
    clearTimeout(pending.current);
    busy.current = true;
    try {
      const remote = await request("GET");
      if (closed.current) return;
      const { base, data } = current.current;
      const merged = reconcile(base, data, remote.data);
      if (merged.conflicts.length) {
        blocked.current = true;
        resolve(remote.data);
        setStatus("Review edits");
        open(true);
        return;
      }
      const changed =
        JSON.stringify(merged.data) !== JSON.stringify(remote.data);
      save({ data: merged.data, base: remote.data });
      if (changed) {
        await request("PUT", { data: merged.data, version: remote.version });
        if (closed.current) return;
        save({ data: current.current.data, base: merged.data });
      }
      if (current.current.data !== merged.data) {
        setStatus("Saving");
        clearTimeout(pending.current);
        pending.current = setTimeout(sync, 1300);
      } else setStatus("Synced");
    } catch (e) {
      if (e.status === 401) setStatus("Sign in again");
      else if (e.status === 413) setStatus("Backup too large");
      else {
        setStatus(e.status === 409 ? "Saving" : "Offline · retrying");
        clearTimeout(pending.current);
        pending.current = setTimeout(sync, e.status === 409 ? 500 : 20000);
      }
    } finally {
      busy.current = false;
    }
  }
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === sessionKey) location.reload();
      const key = session ? keyFor(session) : guestKey;
      if (e.key !== key || !e.newValue) return;
      const latest = read(key);
      if (latest) {
        current.current = session ? latest : { data: latest, base: {} };
        setProfile(current.current);
      }
    };
    window.addEventListener("storage", onStorage);
    const visible = () => {
      if (!document.hidden) sync();
    };
    if (session) {
      sync();
      window.addEventListener("online", sync);
      window.addEventListener("focus", sync);
      document.addEventListener("visibilitychange", visible);
    }
    const interval = session && setInterval(visible, 45000);
    return () => {
      clearInterval(interval);
      clearTimeout(pending.current);
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", sync);
      window.removeEventListener("focus", sync);
      document.removeEventListener("visibilitychange", visible);
    };
  }, []);
  function signOut() {
    if (
      status !== "Synced" &&
      !confirm(
        "Edits may still be pending. Sign in again on this browser to resume syncing. Sign out now?",
      )
    )
      return;
    closed.current = true;
    localStorage.removeItem(sessionKey);
    location.reload();
  }
  function choose(item, value) {
    const { data, base } = current.current;
    const { id, key } = item;
    const next = {
      data: { ...data, [id]: { ...data[id], [key]: value } },
      base: { ...base, [id]: { ...base[id], [key]: item.remote } },
    };
    save(next);
    if (!reconcile(next.base, next.data, conflict).conflicts.length) {
      resolve(null);
      blocked.current = false;
      sync();
    }
  }
  const conflicts = conflict
    ? reconcile(profile.base, profile.data, conflict).conflicts
    : [];
  const account = session ? (
    <div className="account">
      <button
        className="syncButton"
        onClick={() => open(!menu)}
        aria-expanded={menu}
      >
        {status === "Synced" ? <CloudCheck /> : <CloudOff />}
        {status}
      </button>
      {menu && (
        <section className="panel accountMenu">
          <strong>@{session.login}</strong>
          {conflict && (
            <>
              <p>
                Both devices changed these fields. Choose which version to keep.
              </p>
              {conflicts.map((item) => (
                <div key={item.id + item.key}>
                  <b>
                    {item.id} · {item.key}
                  </b>
                  {["local", "remote"].map((side) => (
                    <div key={side}>
                      <pre>{String(item[side] ?? "(cleared)")}</pre>
                      <button onClick={() => choose(item, item[side])}>
                        Keep{" "}
                        {side === "local" ? "this device" : "cloud version"}
                      </button>
                    </div>
                  ))}
                </div>
              ))}
              {!conflicts.length && (
                <button
                  onClick={() => {
                    blocked.current = false;
                    resolve(null);
                    sync();
                  }}
                >
                  Resume sync
                </button>
              )}
            </>
          )}
          {status === "Sign in again" ? (
            <button onClick={login}>Sign in with GitHub</button>
          ) : (
            <button disabled={!!conflict} onClick={sync}>
              <RefreshCw />
              Sync now
            </button>
          )}
          <button onClick={signOut}>
            <LogOut />
            Sign out
          </button>
        </section>
      )}
    </div>
  ) : (
    <button
      className="syncButton"
      title="Private sync for dcunhrya"
      onClick={login}
    >
      Sign in with GitHub
    </button>
  );
  return { account, data: profile.data, setData, update, warning, session };
}
