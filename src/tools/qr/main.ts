import { initTabs } from "../../lib/tabs";
import { initGenerate } from "./generate";
import { initRead } from "./read";

initTabs(["generate", "read"]);
initGenerate();
initRead();
