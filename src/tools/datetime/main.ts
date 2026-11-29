import "../../styles/base.css";
import "../../styles/components.css";
import "./datetime.css";
import { $ } from "../../lib/dom";
import { initTabs } from "../../lib/tabs";
import {
  allZones, localZone, formatInZone, parseLocalDateTime,
  parseTimestamp, unixSeconds, prettyZone,
} from "./time";

initTabs(["timestamp", "convert"]);
$("localZone").textContent = localZone;

const zones = allZones();
function fillZones(select: HTMLSelectElement, selected: string) {
  for (const zone of zones) select.add(new Option(prettyZone(zone), zone));
  select.value = selected;
}

const timestampInput = $<HTMLInputElement>("timestamp");
const timestampZone = $<HTMLSelectElement>("timestampZone");
const timestampResult = $("timestampResult");
const dateTimeInput = $<HTMLInputElement>("dateTime");
const sourceZone = $<HTMLSelectElement>("sourceZone");
const targetZone = $<HTMLSelectElement>("targetZone");
const convertResult = $("convertResult");

fillZones(timestampZone, localZone);
fillZones(sourceZone, localZone);
fillZones(targetZone, "UTC");

function show(el: HTMLElement, text: string, isError = false) {
  el.textContent = text;
  el.classList.toggle("error", isError);
}

function updateTimestamp() {
  const text = timestampInput.value.trim();
  if (!text) return show(timestampResult, "");
  try {
    const { date, unit } = parseTimestamp(text);
    show(
      timestampResult,
      `Interpreted as Unix time in ${unit}\n` +
        `UTC: ${date.toISOString()}\n` +
        `${timestampZone.value}: ${formatInZone(date, timestampZone.value)}\n` +
        `Unix timestamp (seconds): ${unixSeconds(date)}`,
    );
  } catch (e) {
    show(timestampResult, (e as Error).message, true);
  }
}
timestampInput.addEventListener("input", updateTimestamp);
timestampZone.addEventListener("change", updateTimestamp);

interface Pair { source: string; target: string }
const PRESETS: (Pair & { label: string })[] = [
  { label: "Japan → India", source: "Asia/Tokyo", target: "Asia/Kolkata" },
  { label: "US Pacific → India", source: "America/Los_Angeles", target: "Asia/Kolkata" },
];
const isPreset = (s: string, t: string) =>
  PRESETS.some((p) => p.source === s && p.target === t);

for (const p of PRESETS) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn-ghost";
  btn.textContent = p.label;
  btn.addEventListener("click", () => {
    sourceZone.value = p.source;
    targetZone.value = p.target;
    show(convertResult, "");
    dateTimeInput.focus();
  });
  $("presets").append(btn);
}

interface HistoryEntry extends Pair { value: string }
const HISTORY_KEY = "datetime-history";
const HISTORY_MAX = 3;

function loadHistory(): HistoryEntry[] {
  try {
    const list = JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
    return Array.isArray(list) ? list.slice(0, HISTORY_MAX) : [];
  } catch {
    return [];
  }
}
function saveHistory(list: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(list));
  } catch {
    /* storage unavailable, ignore */
  }
}

function addToHistory(entry: HistoryEntry) {
  if (isPreset(entry.source, entry.target)) return;
  const rest = loadHistory().filter(
    (h) => !(h.value === entry.value && h.source === entry.source && h.target === entry.target),
  );
  saveHistory([entry, ...rest].slice(0, HISTORY_MAX));
  renderHistory();
}

function renderHistory() {
  const list = loadHistory();
  const ul = $("historyList");
  ul.replaceChildren();
  $("historyBox").classList.toggle("hidden", list.length === 0);

  for (const h of list) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn-ghost";
    btn.textContent = `${h.value.replace("T", " ")} · ${prettyZone(h.source)} → ${prettyZone(h.target)}`;
    btn.addEventListener("click", () => {
      dateTimeInput.value = h.value;
      sourceZone.value = h.source;
      targetZone.value = h.target;
      runConversion(false);
    });
    const li = document.createElement("li");
    li.append(btn);
    ul.append(li);
  }
}

$("clearHistory").addEventListener("click", () => {
  saveHistory([]);
  renderHistory();
});

function runConversion(save: boolean) {
  try {
    const date = parseLocalDateTime(dateTimeInput.value, sourceZone.value);
    show(
      convertResult,
      `${sourceZone.value}: ${formatInZone(date, sourceZone.value)}\n` +
        `${targetZone.value}: ${formatInZone(date, targetZone.value)}\n` +
        `UTC: ${date.toISOString()}\n` +
        `Unix timestamp (seconds): ${unixSeconds(date)}`,
    );
    if (save) {
      addToHistory({ value: dateTimeInput.value, source: sourceZone.value, target: targetZone.value });
    }
  } catch (e) {
    show(convertResult, (e as Error).message, true);
  }
}

$("convertForm").addEventListener("submit", (e) => {
  e.preventDefault();
  runConversion(true);
});

for (const el of [dateTimeInput, sourceZone, targetZone]) {
  el.addEventListener("input", () => show(convertResult, ""));
  el.addEventListener("change", () => show(convertResult, ""));
}

renderHistory();
