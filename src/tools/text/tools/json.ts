import { $ } from "../../../lib/dom";
import { setMsg } from "../util";
import { hasBigNumbers, jsonErrorInfo, parseMaybeStringified } from "../logic/json";
import { sortKeys, toYaml } from "../logic/yaml";

export function initJson() {
  const input = $<HTMLTextAreaElement>("jsonIn");
  const output = $<HTMLTextAreaElement>("jsonOut");
  const indent = $<HTMLSelectElement>("jsonIndent");
  const msg = $("jsonMsg");
  const indentVal = () => {
    const v = indent.value;
    return v === "tab" ? "\t" : Number(v);
  };

  const act = (mode: "format" | "minify" | "sort" | "yaml" | "unwrap") => {
    try {
      const value = mode === "unwrap" ? parseMaybeStringified(input.value) : JSON.parse(input.value);
      const pretty = mode === "sort" ? sortKeys(value) : value;
      if (mode === "yaml") output.value = toYaml(pretty);
      else {
        output.value = mode === "minify" ? JSON.stringify(value) : JSON.stringify(pretty, null, indentVal());
      }
      if (hasBigNumbers(input.value)) setMsg(msg, "Valid JSON. Warning: numbers with 16+ digits may lose precision.", "warn");
      else setMsg(msg, "Valid JSON", "ok");
    } catch (e) {
      output.value = "";
      setMsg(msg, jsonErrorInfo(input.value, e), "error");
    }
  };
  $("jsonFormat").addEventListener("click", () => act("format"));
  $("jsonMin").addEventListener("click", () => act("minify"));
  $("jsonSort").addEventListener("click", () => act("sort"));
  $("jsonYaml").addEventListener("click", () => act("yaml"));
  $("jsonUnwrap").addEventListener("click", () => act("unwrap"));
}
