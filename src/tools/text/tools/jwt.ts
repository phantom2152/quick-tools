import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { b64decodeToText } from "../logic/base64";

export function initJwt() {
  const input = $<HTMLTextAreaElement>("jwtIn");
  const head = $("jwtHead");
  const body = $("jwtBody");
  const msg = $("jwtMsg");

  const run = () => {
    const text = input.value.trim();
    head.textContent = "";
    body.textContent = "";
    if (!text) { setMsg(msg, ""); return; }
    const parts = text.split(".");
    if (parts.length < 2) { setMsg(msg, "A JWT has 3 dot-separated parts.", "error"); return; }
    try {
      const h: unknown = JSON.parse(b64decodeToText(parts[0], true));
      const p = JSON.parse(b64decodeToText(parts[1], true)) as Record<string, unknown>;
      head.textContent = JSON.stringify(h, null, 2);
      body.textContent = JSON.stringify(p, null, 2);
      const notes: string[] = [];
      for (const k of ["iat", "nbf", "exp"])
        if (typeof p[k] === "number")
          notes.push(`${k}: ${new Date(p[k] * 1000).toISOString()}`);
      if (typeof p.exp === "number")
        notes.push(p.exp * 1000 < Date.now() ? "EXPIRED" : "not expired");
      setMsg(
        msg,
        notes.join("   |   "),
        typeof p.exp === "number" && p.exp * 1000 < Date.now() ? "error" : "ok",
      );
    } catch {
      setMsg(msg, "Could not decode: not a valid JWT.", "error");
    }
  };
  input.addEventListener("input", run);
  run();
}
