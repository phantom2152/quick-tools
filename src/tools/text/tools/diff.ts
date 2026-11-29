import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { diffLines } from "../logic/diff";

export function initDiff() {
  const aIn = $<HTMLTextAreaElement>("diffA");
  const bIn = $<HTMLTextAreaElement>("diffB");
  const ws = $<HTMLInputElement>("diffWs");
  const ic = $<HTMLInputElement>("diffCase");
  const msg = $("diffMsg");
  const out = $("diffOut");

  $("diffGo").addEventListener("click", () => {
    const a = aIn.value.replace(/\r\n?/g, "\n").split("\n");
    const b = bIn.value.replace(/\r\n?/g, "\n").split("\n");
    const norm = (s: string) => {
      if (ws.checked) s = s.trimEnd();
      if (ic.checked) s = s.toLowerCase();
      return s;
    };
    const rows = diffLines(a, b, norm);
    out.replaceChildren();
    if (!rows) {
      setMsg(msg, "Inputs too large to diff in the browser.", "error");
      return;
    }
    let added = 0, removed = 0;
    for (const row of rows) {
      if (row.t === "+") added++;
      if (row.t === "-") removed++;
      const line = document.createElement("div");
      line.className = row.t === "+" ? "diff-line add" : row.t === "-" ? "diff-line del" : "diff-line";
      line.append(document.createTextNode(row.t === "+" ? "+ " : row.t === "-" ? "- " : "  "));
      for (const seg of row.segs) {
        if (seg.changed && row.t !== " ") {
          const mark = document.createElement("mark");
          mark.textContent = seg.text;
          line.append(mark);
        } else {
          line.append(document.createTextNode(seg.text));
        }
      }
      out.append(line);
    }
    if (added || removed) setMsg(msg, `${added} added, ${removed} removed`);
    else setMsg(msg, "Identical", "ok");
  });
}
