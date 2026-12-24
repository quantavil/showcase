/**
 * A carousel after Omarchy's theme picker: the chosen project stands large in the middle and the
 * others lean in beside it as slivers. It wraps around. CSS draws it from two numbers per project:
 * `--d`, its distance from the middle, and `--near`, 1 when chosen down to 0 for a sliver.
 */
export function picker(): void {
  const main = document.querySelector("main");
  if (!main) return;
  const items = [...main.querySelectorAll("article")];
  const count = items.length;
  const themes = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
  const wrap = (n: number) => ((n % count) + count) % count;
  const fromHash = () => items.findIndex((item) => `#/${item.id}` === location.hash);

  let chosen = -1;

  /** Places every project around `position`, which is fractional while a finger drags. */
  const place = (position: number) => {
    items.forEach((item, i) => {
      // The shortest way round, so the strip has neighbours on both sides.
      const d = wrap(i - position + count / 2) - count / 2;
      // One that jumps from one end to the other must not slide across the screen.
      const jumped = Math.abs(d - Number(item.style.getPropertyValue("--d"))) > count / 2;
      item.classList.toggle("jumped", jumped);
      item.style.setProperty("--d", String(d));
      item.style.setProperty("--near", String(Math.max(0, 1 - Math.abs(d))));
    });
  };

  const choose = (index: number) => {
    const next = wrap(index);
    place(next);
    if (next === chosen) return;
    const hadFocus = main.contains(document.activeElement);
    const first = chosen < 0;
    chosen = next;
    const item = items[chosen];
    if (!item) return;
    // Only the chosen card is a tab stop, however long the list grows.
    items.forEach((other) => {
      other.toggleAttribute("data-chosen", other === item);
      const card = other.querySelector<HTMLAnchorElement>(".card");
      if (card) card.tabIndex = other === item ? 0 : -1;
    });
    // Focus follows, or it would be lost along with the caption it was in.
    if (hadFocus) item.querySelector<HTMLElement>(".card")?.focus({ preventScroll: true });
    for (const name of ["--bg", "--fg", "--accent", "--on-accent"]) {
      document.body.style.setProperty(name, item.style.getPropertyValue(name));
    }
    for (const meta of themes) meta.content = item.style.getPropertyValue("--bg");
    if (!first || location.hash) history.replaceState(null, "", `#/${item.id}`);
  };

  // Drag or swipe.
  let start: { id: number; x: number; y: number; at: number } | undefined;
  let dragged = false;
  const step = () => main.clientWidth * 0.35;
  const end = () => {
    start = undefined;
    main.classList.remove("dragging");
  };

  main.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    dragged = false;
    start = { id: event.pointerId, x: event.clientX, y: event.clientY, at: event.timeStamp };
  });
  window.addEventListener("pointermove", (event) => {
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    if (!dragged && (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(event.clientY - start.y))) return;
    dragged = true;
    main.classList.add("dragging");
    place(chosen - dx / step());
  });
  window.addEventListener("pointerup", (event) => {
    if (event.pointerId !== start?.id) return;
    const dx = event.clientX - start.x;
    const speed = dx / Math.max(1, event.timeStamp - start.at);
    end();
    if (!dragged) return;
    // A short, quick flick still moves one along.
    const moved = Math.round(-dx / step()) || (Math.abs(speed) > 0.3 ? -Math.sign(dx) : 0);
    choose(chosen + moved);
  });
  // The browser took the gesture over, and the event's position means nothing.
  window.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== start?.id) return;
    end();
    place(chosen);
  });
  // Without this, dragging from a link drags the link instead of the carousel.
  main.addEventListener("dragstart", (event) => event.preventDefault());
  // A drag must not also click what it started on. Keyboard clicks have no `detail`.
  main.addEventListener(
    "click",
    (event) => {
      if (!dragged || event.detail === 0) return;
      event.preventDefault();
      event.stopPropagation();
    },
    { capture: true },
  );

  // A click on a sliver chooses it; only the chosen card is a link to follow.
  items.forEach((item, i) => {
    const card = item.querySelector<HTMLAnchorElement>(".card");
    card?.addEventListener("click", (event) => {
      if (i === chosen) return;
      event.preventDefault();
      choose(i);
    });
    card?.addEventListener("focus", () => {
      if (card.matches(":focus-visible")) choose(i);
    });
  });

  // One project per gesture. A trackpad fling keeps sending smaller and smaller deltas long after
  // the fingers have left, so another step needs a pause, a fresh push, or a mouse wheel's notches.
  let last = { at: 0, size: 0 };
  let steppedAt = 0;
  window.addEventListener(
    "wheel",
    (event) => {
      if (event.ctrlKey) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      const size = Math.abs(delta);
      const since = event.timeStamp - steppedAt;
      const paused = event.timeStamp - last.at > 150;
      const pushed = since > 250 && size > 10 && size > last.size * 1.5;
      const notched = since > 200 && size >= 50 && size === last.size;
      last = { at: event.timeStamp, size };
      if (size < 4 || !(paused || pushed || notched)) return;
      steppedAt = event.timeStamp;
      choose(chosen + Math.sign(delta));
    },
    { passive: true },
  );

  // Arrows step; typing the start of a name jumps to it, so a long list stays quick.
  let typed = "";
  let typedAt = 0;
  window.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const by = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
    if (by) return choose(chosen + by);
    if (!/^[a-z0-9]$/i.test(event.key)) return;
    typed = (event.timeStamp - typedAt > 800 ? "" : typed) + event.key.toLowerCase();
    typedAt = event.timeStamp;
    const match = items.findIndex((item) => item.id.startsWith(typed));
    if (match >= 0) choose(match);
  });
  window.addEventListener("hashchange", () => {
    if (fromHash() >= 0) choose(fromHash());
  });

  document.documentElement.classList.add("picking");
  choose(Math.max(0, fromHash()));
}
