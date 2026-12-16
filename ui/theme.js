// Motyw jasny/ciemny wspólny dla wszystkich zakładek UI.
// Ładuj w <head> (bez defer), żeby ustawić motyw przed narysowaniem strony — bez mignięcia.
(() => {
  const KEY = "ui-theme";
  const root = document.documentElement;
  const saved = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
  const system = () => (matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  const apply = (t) => { root.dataset.theme = t; root.style.colorScheme = t; };
  apply(saved === "light" || saved === "dark" ? saved : system());

  // style przycisków w pasku — wspólne dla wszystkich stron
  const css = document.createElement("style");
  css.textContent = `
    .tabbar { align-items: center; }
    @media (max-width: 640px) { .tabbar { flex-wrap: wrap; padding: 0 8px; } .tabbar .tab { padding: 12px 8px 10px; } }
    .tabbar-right { margin-left: auto; display: flex; gap: 6px; align-items: center; }
    .nav-btn {
      background: transparent; color: var(--text); border: 1px solid var(--border);
      border-radius: 6px; padding: 5px 10px; font-family: inherit; font-weight: 600; font-size: 0.8rem; line-height: 1.2; cursor: pointer;
    }
    .nav-btn:hover { background: var(--border); }
    .nav-btn.theme-toggle { font-size: 0.95rem; padding: 4px 8px; }
    .seg { display: inline-flex; border: 1px solid var(--border); border-radius: 6px; overflow: hidden; }
    .seg button {
      background: transparent; color: var(--muted); border: none; padding: 5px 10px;
      font-family: inherit; font-weight: 600; font-size: 0.8rem; line-height: 1.2; cursor: pointer;
    }
    .seg button[aria-pressed="true"] { background: var(--accent); color: #fff; }
  `;
  document.head.appendChild(css);

  // bez zapisanego wyboru podążaj za systemem
  matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
    let s = null;
    try { s = localStorage.getItem(KEY); } catch {}
    if (!s) { apply(system()); sync(); }
  });

  let btn;
  const sync = () => {
    if (!btn) return;
    const dark = root.dataset.theme === "dark";
    btn.textContent = dark ? "☀️" : "🌙";
    btn.title = dark ? "Włącz jasny motyw" : "Włącz ciemny motyw";
    btn.setAttribute("aria-label", btn.title);
  };

  document.addEventListener("DOMContentLoaded", () => {
    const bar = document.querySelector(".tabbar");
    if (!bar) return;
    let right = bar.querySelector(".tabbar-right");
    if (!right) {
      right = document.createElement("div");
      right.className = "tabbar-right";
      bar.appendChild(right);
    }
    btn = document.createElement("button");
    btn.type = "button";
    btn.className = "nav-btn theme-toggle";
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      apply(next);
      try { localStorage.setItem(KEY, next); } catch {}
      sync();
      document.dispatchEvent(new CustomEvent("themechange", { detail: next }));
    });
    right.appendChild(btn);
    sync();
  });
})();
