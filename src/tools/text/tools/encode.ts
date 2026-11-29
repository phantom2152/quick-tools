import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { b64decodeToText, b64encodeText } from "../logic/base64";

export function initEncode() {
  const input = $<HTMLTextAreaElement>("encIn");
  const output = $<HTMLTextAreaElement>("encOut");
  const msg = $("encMsg");

  const run = (kind: "b64e" | "b64d" | "b64ue" | "b64ud" | "urle" | "urld") => {
    try {
      let result = "";
      if (kind === "b64e") result = b64encodeText(input.value, false);
      if (kind === "b64d") result = b64decodeToText(input.value, false);
      if (kind === "b64ue") result = b64encodeText(input.value, true);
      if (kind === "b64ud") result = b64decodeToText(input.value, true);
      if (kind === "urle") result = encodeURIComponent(input.value);
      if (kind === "urld") result = decodeURIComponent(input.value.replace(/\+/g, " "));
      output.value = result;
      setMsg(msg, "");
    } catch (e) {
      output.value = "";
      setMsg(msg, "Could not convert: input is not valid for this operation.", "error");
    }
  };
  document.querySelectorAll<HTMLButtonElement>("[data-enc]").forEach((btn) =>
    btn.addEventListener("click", () => run(btn.dataset.enc as "b64e" | "b64d" | "b64ue" | "b64ud" | "urle" | "urld")),
  );
}
