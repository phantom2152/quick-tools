import { initTabs } from "../../lib/tabs";
import { bindCopy } from "./util";
import { initJson } from "./json";
import { initCsv } from "./csv";
import { initDiff } from "./diff";
import { initEncode } from "./encode";
import { initJwt } from "./jwt";
import { initHash } from "./hash";
import { initUuid } from "./uuid";
import { initCase } from "./case";
import { initCount } from "./count";
import { initLines } from "./lines";
import { initEscape } from "./escape";

// key = tab id (matches data-tab / pane-<key> in text-tools.html)
const tools = {
  json: initJson,
  csv: initCsv,
  diff: initDiff,
  encode: initEncode,
  jwt: initJwt,
  hash: initHash,
  uuid: initUuid,
  case: initCase,
  count: initCount,
  lines: initLines,
  escape: initEscape,
};

initTabs(Object.keys(tools));

for (const [name, init] of Object.entries(tools)) {
  try {
    init();
  } catch (error) {
    console.error(`init failed: ${name}`, error);
  }
}

bindCopy();
