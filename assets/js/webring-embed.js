/*
 * Yoseware Webring Embed — script autônomo para colocar nos portfólios individuais dos membros.
 * Uso:
 *   <div data-yoseware-ring data-member="RichardSpinola"></div>
 *   <script src="https://team-yoseware.github.io/assets/js/webring-embed.js" defer></script>
 */
(() => {
  const host = document.querySelector('[data-yoseware-ring]');
  if (!host) return;

  const base = (host.dataset.base || 'https://team-yoseware.github.io/').replace(/\/?$/, '/');
  const current = (host.dataset.member || '').toLowerCase();

  fetch(`${base}data/members.json`)
    .then(res => res.json())
    .then(data => {
      const nodes = (data.members || [])
        .filter(m => !m.hidden)
        .map(m => ({
          name: m.name,
          id: (m.github || m.name).toLowerCase(),
          url: (m.site || (m.github ? `https://github.com/${m.github}` : '')).trim()
        }))
        .filter(n => n.url);
      if (!nodes.length) return;

      const idx = Math.max(0, nodes.findIndex(n => n.id === current || n.name.toLowerCase() === current));
      const prev = nodes[(idx - 1 + nodes.length) % nodes.length];
      const next = nodes[(idx + 1) % nodes.length];
      const rand = nodes[Math.floor(Math.random() * nodes.length)];

      host.innerHTML =
        `<nav aria-label="Yoseware Webring" style="display:inline-flex;align-items:center;gap:10px;padding:6px 12px;border:1px solid currentColor;font:13px/1.2 monospace;">` +
        `<a href="${prev.url}" style="color:inherit;text-decoration:none" title="${prev.name}">&larr; prev</a>` +
        `<a href="${base}" style="color:inherit;font-weight:700;text-decoration:none">寄せ木 Yoseware</a>` +
        `<a href="${rand.url}" style="color:inherit;text-decoration:none" title="Random">rand</a>` +
        `<a href="${next.url}" style="color:inherit;text-decoration:none" title="${next.name}">next &rarr;</a>` +
        `</nav>`;
    })
    .catch(() => {});
})();
