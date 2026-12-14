import "../../styles/base.css";
import "../../styles/components.css";
import "./convert.css";
import { $ } from "../../lib/dom";
import { initTabs } from "../../lib/tabs";
import { initUnitPanel } from "./unit-panel";
import { initNumberPanel } from "./number/panel";
import { length } from "./categories/length";
import { weight } from "./categories/weight";

initTabs(["length", "number", "weight"]);
initUnitPanel($("pane-length"), length);
initNumberPanel($("pane-number"));
initUnitPanel($("pane-weight"), weight);
