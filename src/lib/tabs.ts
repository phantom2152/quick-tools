/**
 * Hash-routed tabs.
 * Markup contract:
 *   buttons: <button data-tab="id">   (inside any container)
 *   panes:   <section id="pane-id" class="pane">
 */
export function initTabs(ids: readonly string[], onChange?: (id: string) => void) {
  const buttons = document.querySelectorAll<HTMLButtonElement>("[data-tab]");

  function route() {
    const hash = location.hash.slice(1);
    const active = ids.includes(hash) ? hash : ids[0];
    for (const id of ids) {
      document.getElementById(`pane-${id}`)?.classList.toggle("active", id === active);
    }
    buttons.forEach((b) => b.classList.toggle("active", b.dataset.tab === active));
    onChange?.(active);
  }

  buttons.forEach((b) => b.addEventListener("click", () => (location.hash = b.dataset.tab!)));
  window.addEventListener("hashchange", route);
  route();
}
