import "../../styles/base.css";
import "../../styles/components.css";
import "./qr.css";
import { initTabs } from "../../lib/tabs";
import { initGenerate } from "./generate";
import { initRead } from "./read";

initTabs(["generate", "read"]);
initGenerate();
initRead();
