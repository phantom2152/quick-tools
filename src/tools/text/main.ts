import { initTabs } from "../../lib/tabs";
import { bindCopy } from "./util";
import { initJson } from "./tools/json";
import { initCsv } from "./tools/csv";
import { initDiff } from "./tools/diff";
import { initEncode } from "./tools/encode";
import { initJwt } from "./tools/jwt";
import { initHash } from "./tools/hash";
import { initUuid } from "./tools/uuid";
import { initCase } from "./tools/case";
import { initCount } from "./tools/count";
import { initLines } from "./tools/lines";
import { initEscape } from "./tools/escape";

initTabs(["json", "csv", "diff", "encode", "jwt", "hash", "uuid", "case", "count", "lines", "escape"]);
[initJson, initCsv, initDiff, initEncode, initJwt, initHash, initUuid, initCase, initCount, initLines, initEscape].forEach((f) => f());
bindCopy();
