import { $ } from "../../../lib/dom";
import { md5 } from "../logic/md5";
import { setMsg } from "../util";

async function sha(name: string, bytes: Uint8Array): Promise<string> {
  const copy = new Uint8Array(bytes);
  const digest = await crypto.subtle.digest(name, copy.buffer);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function initHash() {
  const text = $<HTMLTextAreaElement>("hashIn");
  const out = $("hashOut");
  const file = $<HTMLInputElement>("hashFile");
  const pick = $<HTMLButtonElement>("hashPick");
  const upper = $<HTMLInputElement>("hashUpper");
  const msg = $("hashMsg");
  let hashBytes = new Uint8Array(0);

  const runHash = async () => {
    out.textContent = "";
    const subtleOk = !!(window.crypto && crypto.subtle);
    setMsg(msg, subtleOk ? "" : "SHA needs a secure context (https:// or localhost). MD5 still works.", subtleOk ? undefined : "error");
    const algos: [string, string | null][] = [
      ["MD5", null], ["SHA-1", "SHA-1"], ["SHA-256", "SHA-256"],
      ["SHA-384", "SHA-384"], ["SHA-512", "SHA-512"],
    ];
    for (const [label, name] of algos) {
      let val: string;
      try {
        val = name
          ? subtleOk ? await sha(name, hashBytes) : "unavailable"
          : md5(hashBytes);
      } catch {
        val = "error";
      }
      if (upper.checked) val = val.toUpperCase();
      const row = document.createElement("div");
      row.className = "hashrow";
      const l = document.createElement("strong");
      l.textContent = label;
      const c = document.createElement("code");
      c.textContent = val;
      const b = document.createElement("button");
      b.className = "btn-ghost";
      b.textContent = "Copy";
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(val);
          b.textContent = "Copied!";
        } catch {
          b.textContent = "Failed";
        }
        setTimeout(() => (b.textContent = "Copy"), 1500);
      });
      row.append(l, c, b);
      out.append(row);
    }
  };

  text.addEventListener("input", () => {
    file.value = "";
    hashBytes = new TextEncoder().encode(text.value);
    void runHash();
  });
  pick.addEventListener("click", () => file.click());
  file.addEventListener("change", async () => {
    const f = file.files?.[0];
    if (!f) return;
    text.value = "";
    hashBytes = new Uint8Array(await f.arrayBuffer());
    void runHash();
    setMsg(msg, `${f.name} (${f.size} bytes)`);
  });
  upper.addEventListener("change", () => void runHash());
  void runHash();
}
