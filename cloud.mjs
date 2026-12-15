const api = "https://fmjfrcpnezyufahiznmt.supabase.co/rest/v1/atlas_sync";
const apikey = "sb_publishable_6_vF8FYepRFd-fjsXWjWGQ__UCZ_6y8";
export const keyName = "viceatlas.sync.key";
const encode = (s) => new TextEncoder().encode(s);
const hex = (b) =>
  Array.from(new Uint8Array(b), (v) => v.toString(16).padStart(2, "0")).join(
    "",
  );
export const newKey = () => hex(crypto.getRandomValues(new Uint8Array(24)));
async function hash(s) {
  return hex(await crypto.subtle.digest("SHA-256", encode(s)));
}
export async function vault(secret) {
  if (!/^[a-f0-9]{48}$/.test(secret)) throw Error("Clave incorrecta");
  const auth = await hash("access:" + secret),
    id = await hash(auth);
  const key = await crypto.subtle.importKey(
    "raw",
    await crypto.subtle.digest("SHA-256", encode("data:" + secret)),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  const headers = {
    apikey,
    "x-client-info": "viceatlas/" + auth,
    "Content-Type": "application/json",
    Prefer: "return=representation",
  };
  async function request(query, method = "GET", body) {
    const res = await fetch(api + query, {
      headers,
      method,
      body: JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 409) return [];
    if (!res.ok) throw Error("Supabase " + res.status);
    return res.json();
  }
  return {
    async read() {
      const [row] = await request("?select=revision,payload");
      if (!row) return null;
      const bytes = Uint8Array.from(atob(row.payload), (c) => c.charCodeAt(0));
      const raw = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: bytes.slice(0, 12) },
        key,
        bytes.slice(12),
      );
      return {
        version: row.revision,
        data: JSON.parse(new TextDecoder().decode(raw)),
      };
    },
    async write(version, data) {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const raw = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv },
        key,
        encode(JSON.stringify(data)),
      );
      const bytes = new Uint8Array(12 + raw.byteLength);
      bytes.set(iv);
      bytes.set(new Uint8Array(raw), 12);
      let s = "";
      for (let i = 0; i < bytes.length; i += 8192)
        s += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const payload = btoa(s);
      const rows = version
        ? await request(
            "?vault=eq." + id + "&revision=eq." + version,
            "PATCH",
            { payload, revision: crypto.randomUUID() },
          )
        : await request("", "POST", { vault: id, payload });
      return rows.length === 1;
    },
  };
}
