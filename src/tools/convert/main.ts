import { $ } from "../../lib/dom";
import { initTabs } from "../../lib/tabs";
import { initUnitPanels } from "./unit-panel";
import { initNumberPanel } from "./number/panel";
import { initColorPanel } from "./color/panel";

initTabs(["length", "number", "weight", "temperature", "color"]);
initUnitPanels();
initNumberPanel($("pane-number"));
initColorPanel($("pane-color"));
