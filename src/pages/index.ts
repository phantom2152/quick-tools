import "../styles/base.css";
import { $ } from "../lib/dom";
import { tools, toolHref } from "../lib/tools";

const list = $("tool-list");

for (const tool of tools) {
  const li = document.createElement("li");
  const a = document.createElement("a");
  a.className = "tool-card";
  a.href = toolHref(tool);

  const title = document.createElement("strong");
  title.textContent = tool.title;
  const desc = document.createElement("span");
  desc.textContent = tool.description;

  a.append(title, desc);
  li.append(a);
  list.append(li);
}
