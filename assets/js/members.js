/*
 * Team Yoseware — data/members.json, GitHub API, catálogo, calendário de atividade e contatos.
 */
(() => {
  const CACHE_MS = 3600000;
  const CLASSES = ['member-blue', 'member-green', 'member-yellow', 'member-purple'];
  const COLORS = ['#5c82f5', '#24b88e', '#df9e26', '#9466f2'];
  const S = window.YoseSprites;
  const I = window.YoseI18n;
  const t = (key, vars) => I.t(key, vars);

  const dataPromise = fetch('data/members.json', { cache: 'no-cache' }).then(response => {
    if (!response.ok) throw new Error(`${response.status} members.json`);
    return response.json();
  });
  window.YoseData = dataPromise;
  dataPromise.catch(() => {});

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    node.append(...children);
    return node;
  }

  function resolveAsset(path) {
    return path ? String(path).replace(/^\.\.\//, '') : '';
  }

  function img(sources, alt, fallback) {
    const queue = [...[].concat(sources).filter(Boolean)];
    if (fallback) queue.push(fallback);
    const node = el('img', { src: queue.shift() || '', alt: alt || '', decoding: 'async' });
    node.onerror = () => {
      if (queue.length) node.src = queue.shift();
      else node.onerror = null;
    };
    return node;
  }

  function repoPlaceholder(label, color) {
    const safe = String(label).replace(/[<&>]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">` +
      `<rect width="640" height="320" fill="#13161d"/>` +
      `<path d="M0 0h160v160H0zM320 0h160v160H320zM160 160h160v160H160zM480 160h160v160H480z" fill="#181c26"/>` +
      `<rect x="0" y="0" width="640" height="8" fill="${color}"/>` +
      `<text x="32" y="264" font-family="monospace" font-size="34" font-weight="600" fill="#ebe8e1">${safe}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function avatar(member) {
    if (member.avatar) {
      const source = member.avatar.trim();
      if (/^https?:/.test(source)) return source;
      if (/\.(jpe?g|png|webp|gif|svg)$/i.test(source)) return resolveAsset(source);
      const [provider, user] = source.split(':');
      if (provider && user) {
        return provider === 'github'
          ? `https://github.com/${encodeURIComponent(user)}.png?size=400`
          : `https://unavatar.io/${provider}/${encodeURIComponent(user)}`;
      }
    }
    if (member.github && member.github.trim()) {
      return `https://github.com/${encodeURIComponent(member.github.trim())}.png?size=400`;
    }
    return '';
  }

  const photo = member => [avatar(member), resolveAsset(member.photo)];
  const memberFallback = i => S.dataURI({ color: COLORS[i % COLORS.length] });

  function pickText(field) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    return field[I.lang] || field.en || field.pt || '';
  }

  async function json(url) {
    const key = `yose:${url}`;
    try {
      const hit = JSON.parse(localStorage.getItem(key));
      if (hit && Date.now() - hit.t < CACHE_MS) return hit.d;
    } catch {}
    const response = await fetch(url);
    if (!response.ok) throw new Error(`${response.status} ${url}`);
    const data = await response.json();
    try { localStorage.setItem(key, JSON.stringify({ t: Date.now(), d: data })); } catch {}
    return data;
  }

  function filterRepos(repos, settings, owner) {
    const hidden = new Set((settings.exclude || []).map(name => name.toLowerCase()));
    return repos
      .filter(repo => settings.includeForks || !repo.fork)
      .filter(repo => settings.includeArchived || !repo.archived)
      .filter(repo => settings.includeProfileRepo || repo.name.toLowerCase() !== owner.toLowerCase())
      .filter(repo => !hidden.has(repo.name.toLowerCase()) && !(repo.topics || []).includes('yoseware-hide'))
      .filter(repo => settings.mode !== 'optin' || (repo.topics || []).includes('yoseware'));
  }

  async function memberRepos(member, settings) {
    const handle = (member.github || '').trim();
    if (!handle) return [];
    const options = { ...settings, ...member };
    const repos = await json(`https://api.github.com/users/${encodeURIComponent(handle)}/repos?sort=pushed&per_page=50`);
    if (options.repos) return options.repos.map(name => repos.find(repo => repo.name === name)).filter(Boolean);
    const limit = options.projects || options.projectsPerMember || 2;
    const filtered = filterRepos(repos, options, handle);
    if (filtered.length) return filtered.slice(0, limit);
    return repos.filter(repo => !(repo.topics || []).includes('yoseware-hide')).slice(0, limit);
  }

  function repoCard(repo, className = '', overrides = {}) {
    const color = COLORS[Math.max(0, CLASSES.indexOf(className))];
    const override = overrides[repo.full_name] || overrides[repo.name] || {};
    const imageSrc = override.image ? resolveAsset(override.image) : `https://opengraph.githubassets.com/1/${repo.full_name}`;
    const desc = override.description || repo.description || t('repo.noDesc');
    const year = repo.pushed_at ? new Date(repo.pushed_at).getFullYear() : '';

    return el('a', { href: repo.html_url, target: '_blank', rel: 'noopener', class: `repo ${className}`.trim() }, [
      img(imageSrc, repo.name, repoPlaceholder(repo.name, color)),
      el('span', { class: 'repo-body' }, [
        el('span', { class: 'repo-title' }, [repo.name]),
        el('span', { class: 'repo-desc' }, [desc]),
        el('span', { class: 'repo-meta' }, [
          el('span', {}, [repo.language || 'repo']),
          el('span', {}, [String(year)])
        ])
      ])
    ]);
  }

  function memberClass(member, members) {
    const index = members.indexOf(member);
    return index > -1 ? CLASSES[index % CLASSES.length] : '';
  }

  function renderCalendar(repos) {
    const grid = document.querySelector('#calGrid');
    const monthEl = document.querySelector('#calMonth');
    if (!grid || !monthEl) return;

    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth();
    monthEl.textContent = `${String(month + 1).padStart(2, '0')} / ${year}`;

    const pushDays = new Set();
    repos.forEach(repo => {
      if (!repo.pushed_at) return;
      const d = new Date(repo.pushed_at);
      if (d.getFullYear() === year && d.getMonth() === month) pushDays.add(d.getDate());
    });

    const dows = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const cells = dows.map(d => el('span', { class: 'cal-cell cal-dow' }, [d]));
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    for (let i = 0; i < firstDay; i++) cells.push(el('span', { class: 'cal-cell' }, ['']));
    for (let day = 1; day <= daysInMonth; day++) {
      const cls = ['cal-cell'];
      if (day === now.getDate()) cls.push('is-today');
      else if (pushDays.has(day)) cls.push('has-push');
      cells.push(el('span', { class: cls.join(' ') }, [String(day)]));
    }
    grid.replaceChildren(...cells);
  }

  async function home(settings, members, allRepos) {
    const tiles = document.querySelector('#yosegiTiles');
    const nowList = document.querySelector('#nowGrid');
    const countNode = document.querySelector('#memberCount');
    const featuredSlot = document.querySelector('#featuredSlot');
    const thumbsEl = document.querySelector('#catalogueThumbs');
    if (countNode) countNode.textContent = String(members.length).padStart(2, '0');

    const overrides = settings.projectOverrides || {};

    const renderDynamic = () => {
      if (tiles) {
        tiles.replaceChildren(...members.map((member, i) => {
          const className = CLASSES[i % CLASSES.length];
          const hasGithub = Boolean((member.github || '').trim());
          const href = hasGithub ? `members.html#member-project-${i + 1}` : `members.html#member-profile-${i + 1}`;
          return el('a', { href, class: `yosegi-tile ${className}` }, [
            el('span', { class: 'tile-avatar' }, [img(photo(member), member.name, memberFallback(i))]),
            el('span', { class: 'tile-info' }, [
              el('h3', {}, [member.name]),
              el('p', { class: 'tile-role mono' }, [pickText(member.role) || (hasGithub ? `@${member.github}` : t('member.noGithub'))])
            ])
          ]);
        }));
      }

      if (nowList) {
        nowList.replaceChildren(...members.map((member, i) => {
          const className = CLASSES[i % CLASSES.length];
          return el('li', { class: className }, [
            el('span', { class: 'now-swatch', 'aria-hidden': 'true' }),
            el('div', {}, [
              el('b', {}, [member.name.split(' ')[0]]),
              el('span', {}, [pickText(member.now) || pickText(member.role) || t('member.noGithub')])
            ])
          ]);
        }));
      }

      if (featuredSlot && thumbsEl) {
        const sorted = allRepos.flat().sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at));
        const findClass = repo => {
          const owner = repo.owner?.login || repo.full_name?.split('/')[0] || '';
          const m = members.find(item => (item.github || '').toLowerCase() === owner.toLowerCase());
          return m ? memberClass(m, members) : '';
        };

        if (sorted.length) {
          const first = sorted[0];
          const cls = findClass(first);
          const color = COLORS[Math.max(0, CLASSES.indexOf(cls))];
          const ov = overrides[first.full_name] || overrides[first.name] || {};
          const fImg = ov.image ? resolveAsset(ov.image) : `https://opengraph.githubassets.com/1/${first.full_name}`;
          featuredSlot.replaceChildren(
            el('a', { href: first.html_url, target: '_blank', rel: 'noopener', class: `featured-card ${cls}` }, [
              el('span', { class: 'featured-tag' }, [t('catalogue.featured')]),
              img(fImg, first.name, repoPlaceholder(first.name, color)),
              el('div', { class: 'featured-body' }, [
                el('h3', {}, [first.name]),
                el('p', {}, [ov.description || first.description || t('repo.noDesc')]),
                el('div', { class: 'featured-meta mono' }, [
                  el('span', {}, [first.language || 'repo']),
                  el('span', {}, [first.owner?.login ? `@${first.owner.login}` : ''])
                ])
              ])
            ])
          );

          const rest = sorted.slice(1, 6).map(repo => {
            const c = findClass(repo);
            const col = COLORS[Math.max(0, CLASSES.indexOf(c))];
            const o = overrides[repo.full_name] || overrides[repo.name] || {};
            const src = o.image ? resolveAsset(o.image) : `https://opengraph.githubassets.com/1/${repo.full_name}`;
            return el('a', { href: repo.html_url, target: '_blank', rel: 'noopener', class: `thumb-card ${c}` }, [
              img(src, repo.name, repoPlaceholder(repo.name, col)),
              el('span', { class: 'thumb-label' }, [repo.name])
            ]);
          });

          const mystery = el('div', { class: 'thumb-card thumb-mystery', title: t('catalogue.mystery') }, [
            el('div', { class: 'mystery-static', 'aria-hidden': 'true' }),
            el('span', { class: 'thumb-label' }, ['???'])
          ]);
          thumbsEl.replaceChildren(...rest, mystery);
        }
      }
    };

    renderDynamic();
    renderCalendar(allRepos.flat());
    document.addEventListener('yose:lang', renderDynamic);

    const section = document.querySelector('#collab');
    const gallery = document.querySelector('.gallerycol');
    if (!section || !gallery) return;
    const collaborative = settings.collaborative || {};
    const repos = [];
    try {
      if (collaborative.org) {
        const data = await json(`https://api.github.com/orgs/${encodeURIComponent(collaborative.org)}/repos?sort=pushed&per_page=50`);
        repos.push(...filterRepos(data, collaborative, collaborative.org));
      }
      for (const fullName of collaborative.repos || []) {
        try { repos.push(await json(`https://api.github.com/repos/${fullName}`)); } catch {}
      }
      repos.length = Math.min(repos.length, collaborative.count || 4);
    } catch {}
    section.hidden = repos.length === 0;
    if (repos.length) gallery.replaceChildren(...repos.map((repo, i) => repoCard(repo, CLASSES[i % CLASSES.length], overrides)));
  }

  async function membersPage(settings, members, allRepos) {
    const mosaic = document.querySelector('.membersMosaic');
    const recents = document.querySelector('.galleryproj');
    const projects = document.querySelector('.idmemberproj');
    if (!mosaic || !projects) return;

    const overrides = settings.projectOverrides || {};

    const links = members.map((member, i) => {
      const className = CLASSES[i % CLASSES.length];
      const handle = (member.github || '').trim();
      const roleText = pickText(member.role);
      const bioText = pickText(member.bio);
      const tags = (member.interests || []).map(tag => el('span', { class: 'member-tag' }, [tag]));
      return el('a', {
        id: `member-profile-${i + 1}`,
        href: '#',
        class: `avatar-link ${className} no-projects`
      }, [
        el('div', { class: 'member-head-row' }, [
          el('span', { class: 'avatar-frame' }, [img(photo(member), member.name, memberFallback(i))]),
          el('div', {}, [
            el('span', { class: 'member-name' }, [member.name]),
            roleText ? el('span', { class: 'member-sub' }, [roleText]) : ''
          ].filter(Boolean))
        ]),
        bioText ? el('p', { class: 'member-bio' }, [bioText]) : '',
        tags.length ? el('div', { class: 'member-tags' }, tags) : '',
        el('span', { class: 'member-handle' }, [handle ? `@${handle}` : t('member.noGithub')])
      ].filter(Boolean));
    });
    mosaic.replaceChildren(...links);

    const blocks = members.map((member, i) => {
      const n = i + 1;
      const className = CLASSES[i % CLASSES.length];
      const back = el('a', {
        href: `#member-profile-${n}`,
        class: 'member-profile',
        'aria-label': t('project.back', { name: member.name })
      }, [
        el('span', { class: 'avatar-frame' }, [img(photo(member), member.name, memberFallback(i))]),
        el('span', { class: 'member-name' }, [member.name]),
        el('span', { class: 'member-sub' }, [pickText(member.role) || ''])
      ]);
      const stack = el('div', { class: 'stack' });
      const block = el('article', { id: `member-project-${n}`, class: `member-project ${className}` }, [back, stack]);
      block.hidden = true;
      projects.append(block);
      return { block, stack, back, member };
    });

    function highlight(className, on) {
      if (!recents) return;
      recents.classList.toggle('has-hover', on);
      recents.querySelectorAll(`.repo.${className}`).forEach(card => card.classList.toggle('recent-hover', on));
    }

    const renderStacks = () => {
      members.forEach((member, i) => {
        const repos = allRepos[i] || [];
        if (!repos.length) return;
        const className = CLASSES[i % CLASSES.length];
        blocks[i].stack.replaceChildren(...repos.map(repo => repoCard(repo, className, overrides)));
        blocks[i].block.hidden = false;
        const link = links[i];
        link.classList.remove('no-projects');
        link.href = `#member-project-${i + 1}`;
      });
    };

    renderStacks();
    links.forEach((link, i) => {
      const className = CLASSES[i % CLASSES.length];
      link.addEventListener('click', event => {
        if (link.classList.contains('no-projects')) event.preventDefault();
      });
      if ((allRepos[i] || []).length) {
        ['mouseenter', 'focus'].forEach(type => link.addEventListener(type, () => highlight(className, true)));
        ['mouseleave', 'blur'].forEach(type => link.addEventListener(type, () => highlight(className, false)));
      }
    });

    const renderRecents = () => {
      if (!recents) return;
      const latest = allRepos.flat()
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .slice(0, settings.recentCount || 4);
      recents.replaceChildren(...latest.map(repo => {
        const owner = repo.owner?.login || repo.full_name?.split('/')[0] || '';
        const member = members.find(item => (item.github || '').toLowerCase() === owner.toLowerCase());
        return repoCard(repo, member ? memberClass(member, members) : '', overrides);
      }));
    };

    renderRecents();

    document.addEventListener('yose:lang', () => {
      links.forEach((link, i) => {
        const sub = link.querySelector('.member-sub');
        const bio = link.querySelector('.member-bio');
        const handleEl = link.querySelector('.member-handle');
        if (sub) sub.textContent = pickText(members[i].role) || '';
        if (bio) bio.textContent = pickText(members[i].bio) || '';
        if (handleEl && !(members[i].github || '').trim()) handleEl.textContent = t('member.noGithub');
      });
      blocks.forEach(({ back, member }) => {
        back.setAttribute('aria-label', t('project.back', { name: member.name }));
        const sub = back.querySelector('.member-sub');
        if (sub) sub.textContent = pickText(member.role) || '';
      });
      renderStacks();
      renderRecents();
    });
  }

  function contacts(config) {
    const apply = () => document.querySelectorAll('[data-contact]').forEach(link => {
      const kind = link.dataset.contact;
      let value = (config[kind] || '').trim();
      const label = t(`contact.${kind}`);
      if (kind === 'email' && value && !/^mailto:/i.test(value)) value = `mailto:${value}`;
      if (value) {
        link.href = value;
        link.classList.remove('is-soon');
        link.removeAttribute('aria-disabled');
        if (!value.startsWith('mailto:')) { link.target = '_blank'; link.rel = 'noopener'; }
        link.setAttribute('aria-label', label);
        link.title = label;
      } else {
        link.removeAttribute('href');
        link.classList.add('is-soon');
        link.setAttribute('aria-disabled', 'true');
        link.setAttribute('aria-label', `${label} (${t('contact.soon')})`);
        link.title = `${label} (${t('contact.soon')})`;
      }
    });
    apply();
    document.addEventListener('yose:lang', apply);
  }

  async function init() {
    let settings;
    try {
      settings = await dataPromise;
    } catch (error) {
      console.warn(error);
      const main = document.querySelector('main');
      if (main) main.prepend(el('p', { class: 'notice' }, [t('error.data')]));
      contacts({});
      return;
    }
    const members = settings.members.filter(member => !member.hidden);
    contacts(settings.contacts || {});
    const allRepos = await Promise.all(members.map(member => memberRepos(member, settings).catch(() => [])));
    await Promise.all([home(settings, members, allRepos), membersPage(settings, members, allRepos)]);
  }

  init().catch(error => console.warn(error));
})();
