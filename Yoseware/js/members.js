// Fills the Members / Recents / Projects sections from data/members.json.
// Photos and projects come straight from GitHub, so they stay up to date
// without editing the HTML. The static markup stays as a fallback.
(() => {
  const CACHE_MS = 60 * 60 * 1000; // GitHub API allows 60 requests/h per IP
  const FALLBACK = 'https://cdn.awsli.com.br/300x300/294/294136/produto/92114782/2dbfdee1ad.jpg';

  // "github:user" uses GitHub; "instagram:user", "x:user", etc. go through unavatar.io;
  // a full URL is used as is. Without "avatar", the member's GitHub photo is used.
  function avatarUrl(m) {
    const a = m.avatar || `github:${m.github}`;
    if (/^https?:\/\//.test(a)) return a;
    if (/\.(jpe?g|png|webp|gif|svg)$/i.test(a)) return `../${a}`; // local file, e.g. "img/members/breno.jpg"
    const [provider, user] = a.split(':');
    return provider === 'github'
      ? `https://github.com/${encodeURIComponent(user)}.png?size=300`
      : `https://unavatar.io/${provider}/${encodeURIComponent(user)}`;
  }

  async function cachedJson(url) {
    const key = 'yose:' + url;
    try {
      const hit = JSON.parse(localStorage.getItem(key));
      if (hit && Date.now() - hit.t < CACHE_MS) return hit.d;
    } catch {}
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    const d = await res.json();
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d })); } catch {}
    return d;
  }

  // Which repos show up. Settings live in data/members.json (global, overridable per member):
  //   repos            pinned list, shown in this order, ignores every filter below
  //   exclude          repo names to hide
  //   projects         max repos for this member
  //   mode             "all" (default) or "optin" (only repos with the topic "yoseware")
  //   includeForks / includeArchived / includeProfileRepo   all false by default
  // Any repo owner can also hide a repo from GitHub itself with the topic "yoseware-hide".
  async function memberRepos(m, cfg) {
    const o = { ...cfg, ...m };
    const all = await cachedJson(
      `https://api.github.com/users/${encodeURIComponent(m.github)}/repos?sort=pushed&per_page=50`
    );
    if (o.repos) {
      return o.repos.map(n => all.find(r => r.name === n)).filter(Boolean);
    }
    return filterRepos(all, o, m.github).slice(0, o.projects || o.projectsPerMember || 2);
  }

  // Shared filter for member and organization repos. "owner" is the account name:
  // its same-named repo is the profile README, hidden unless includeProfileRepo.
  function filterRepos(all, o, owner) {
    const hidden = new Set((o.exclude || []).map(n => n.toLowerCase()));
    const topics = r => r.topics || [];
    return all
      .filter(r => o.includeForks || !r.fork)
      .filter(r => o.includeArchived || !r.archived)
      .filter(r => o.includeProfileRepo || r.name.toLowerCase() !== owner.toLowerCase())
      .filter(r => !hidden.has(r.name.toLowerCase()))
      .filter(r => !topics(r).includes('yoseware-hide'))
      .filter(r => o.mode !== 'optin' || topics(r).includes('yoseware'));
  }

  const repoImg = r => `https://opengraph.githubassets.com/1/${r.full_name}`;

  function el(tag, attrs = {}, children = []) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
    n.append(...children);
    return n;
  }

  // Tries each source in order; the neutral placeholder is always the last resort.
  function img(sources, alt) {
    const queue = [].concat(sources).filter(Boolean).concat(FALLBACK);
    const i = el('img', { src: queue.shift(), alt: alt || '', loading: 'lazy' });
    i.onerror = () => { if (queue.length) i.src = queue.shift(); };
    return i;
  }

  // Plan A: the member's online photo (GitHub by default). Plan B: local file in "photo".
  const photoSources = m => [avatarUrl(m), m.photo && `../${m.photo}`];

  function repoLink(r) {
    return el('a', { href: r.html_url, target: '_blank', rel: 'noopener', title: r.name }, [img(repoImg(r), r.name)]);
  }

  // Collaborative projects (Home page). Configured in "collaborative" in members.json:
  //   org     GitHub organization; its public repos are listed
  //   repos   extra pinned repos as "owner/repo" (works without an org)
  //   count   max shown (default 4); "exclude" / "mode" work like for members
  // Nothing configured, nothing found: the section and its menu link are hidden.
  async function collabRepos(c) {
    const out = [];
    if (c.org) {
      const all = await cachedJson(
        `https://api.github.com/orgs/${encodeURIComponent(c.org)}/repos?sort=pushed&per_page=50`
      );
      out.push(...filterRepos(all, c, c.org));
    }
    for (const full of c.repos || []) {
      try { out.push(await cachedJson(`https://api.github.com/repos/${full}`)); } catch (e) { console.warn(e); }
    }
    return out.slice(0, c.count || 4);
  }

  async function initHome(cfg, list) {
    const mosaic = document.querySelector('.homeMosaic');
    if (mosaic) {
      mosaic.replaceChildren(...list.map(m =>
        el('a', { href: 'TailM.html#members', title: m.name }, [img(photoSources(m), m.name)])));
    }

    const section = document.querySelector('#collab');
    const gallery = document.querySelector('.gallerycol');
    if (!section || !gallery) return;
    const hide = on => {
      section.style.display = on ? 'none' : '';
      const link = document.querySelector('a[href="#collab"]');
      if (link && link.parentElement) link.parentElement.style.display = on ? 'none' : '';
    };
    let repos = [];
    try { repos = await collabRepos(cfg.collaborative || {}); } catch (e) { console.warn(e); }
    hide(!repos.length);
    if (repos.length) gallery.replaceChildren(...repos.map(repoLink));
  }

  async function initMembersPage(cfg, list) {
    const members = document.querySelector('.membersMosaic');
    const recents = document.querySelector('.galleryproj');
    const projects = document.querySelector('.idmemberproj');
    if (!members || !projects) return;

    // Members mosaic + project blocks (same ids/classes the CSS already uses)
    const links = list.map((m, i) =>
      el('a', { id: `member-profile-${i + 1}`, 'aria-label': m.name }, [img(photoSources(m), m.name)]));
    members.replaceChildren(...links);

    // Project blocks start hidden; a member with no projects keeps no block.
    projects.replaceChildren(); // drop the static placeholder blocks
    const blocks = list.map((m, i) => {
      const n = i + 1;
      const stack = el('div', { class: 'stack' });
      const block = el('div', { id: `member-project-${n}`, class: 'member-project' }, [
        el('a', { href: `#member-profile-${n}`, class: 'member-profile-link', 'aria-label': `Back to ${m.name}` },
          [img(photoSources(m), m.name)]),
        stack
      ]);
      block.style.display = 'none';
      projects.append(block);
      return { block, stack };
    });

    // Repos (a failure only affects that member: no projects, no block)
    const all = await Promise.all(list.map(async (m, i) => {
      try {
        const repos = await memberRepos(m, cfg);
        if (repos.length) {
          blocks[i].stack.replaceChildren(...repos.map(repoLink));
          blocks[i].block.style.display = '';
          links[i].href = `#member-project-${i + 1}`;
        }
        return repos;
      } catch (e) { console.warn(e); return []; }
    }));

    if (recents) {
      const latest = all.flat()
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .slice(0, cfg.recentCount || 4);
      if (latest.length) recents.replaceChildren(...latest.map(repoLink));
    }
  }

  async function init() {
    const cfg = await (await fetch('../data/members.json')).json();
    const list = cfg.members.filter(m => !m.hidden); // "hidden": true removes a member from the site
    await Promise.all([initHome(cfg, list), initMembersPage(cfg, list)]);
  }

  init().catch(e => console.warn('members.js:', e));
})();
