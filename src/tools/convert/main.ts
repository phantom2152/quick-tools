import "../../styles/base.css";
import "../../styles/components.css";
import "./convert.css";
import { $ } from "../../lib/dom";
import { initTabs } from "../../lib/tabs";
import { initUnitPanel } from "./unit-panel";
import { initNumberPanel } from "./number/panel";
import { length } from "./categories/length";

initTabs(["length", "number"]);
initUnitPanel($("pane-length"), length);
initNumberPanel($("pane-number"));
