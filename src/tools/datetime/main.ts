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

const presetButtons = [
  ...document.querySelectorAll<HTMLButtonElement>(
    "#presets [data-preset-source][data-preset-target]",
  ),
];
for (const btn of presetButtons) {
  btn.addEventListener("click", () => {
    sourceZone.value = btn.dataset.presetSource!;
    targetZone.value = btn.dataset.presetTarget!;
    show(convertResult, "");
    dateTimeInput.focus();
  });
}

function runConversion() {
  try {
    const date = parseLocalDateTime(dateTimeInput.value, sourceZone.value);
    show(
      convertResult,
      `${sourceZone.value}: ${formatInZone(date, sourceZone.value)}\n` +
        `${targetZone.value}: ${formatInZone(date, targetZone.value)}\n` +
        `UTC: ${date.toISOString()}\n` +
        `Unix timestamp (seconds): ${unixSeconds(date)}`,
    );
  } catch (e) {
    show(convertResult, (e as Error).message, true);
  }
}

$("convertForm").addEventListener("submit", (e) => {
  e.preventDefault();
  runConversion();
});

for (const el of [dateTimeInput, sourceZone, targetZone]) {
  el.addEventListener("input", () => show(convertResult, ""));
  el.addEventListener("change", () => show(convertResult, ""));
}

