/*
 * Team Yoseware - membros, projetos recentes, projetos colaborativos e contatos.
 * Lê data/members.json (veja o README). Elaborado com auxílio de IA (Claude, da Anthropic).
 */
(() => {
  const CACHE_MS = 3600000;
  const CLASSES = ['member-blue', 'member-green', 'member-yellow', 'member-purple'];
  const S = window.YoseSprites;
  const COLORS = ['#6b90ff', '#1fe0a6', '#ffc21f', '#491fe0'];
  const t = (key, vars) => window.YoseI18n.t(key, vars);

  const dataPromise = fetch('../data/members.json', { cache: 'no-cache' }).then(response => {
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

  function img(sources, alt, fallback) {
    const queue = [...[].concat(sources).filter(Boolean)];
    if (fallback) queue.push(fallback);
    const node = el('img', { src: queue.shift(), alt: alt || '', loading: 'lazy', decoding: 'async' });
    node.onerror = () => {
      if (queue.length) node.src = queue.shift();
      else node.onerror = null;
    };
    return node;
  }

  function repoPlaceholder(label, color) {
    const safe = String(label).replace(/[<&>]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 320">` +
      `<defs><radialGradient id="g" cx="0" cy="0" r="1"><stop offset="0" stop-color="${color}" stop-opacity=".45"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>` +
      `<rect width="640" height="320" fill="#12141d"/><rect width="640" height="320" fill="url(#g)"/>` +
      `<text x="36" y="268" font-family="Georgia,serif" font-size="40" fill="#eceaf3">${safe}</text></svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  // Foto: plano A online (GitHub por padrão), plano B arquivo local, último recurso o kitsune em 8bit.
  function avatar(m) {
    const source = m.avatar || `github:${m.github}`;
    if (/^https?:/.test(source)) return source;
    if (/\.(jpe?g|png|webp|gif|svg)$/i.test(source)) return `../${source}`;
    const [provider, user] = source.split(':');
    return provider === 'github'
      ? `https://github.com/${encodeURIComponent(user)}.png?size=400`
      : `https://unavatar.io/${provider}/${encodeURIComponent(user)}`;
  }
  const photo = m => [avatar(m), m.photo && `../${m.photo}`];
  const memberFallback = i => S.dataURI({ color: COLORS[i % 4] });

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
    const options = { ...settings, ...member };
    const repos = await json(`https://api.github.com/users/${encodeURIComponent(member.github)}/repos?sort=pushed&per_page=50`);
    if (options.repos) return options.repos.map(name => repos.find(repo => repo.name === name)).filter(Boolean);
    return filterRepos(repos, options, member.github).slice(0, options.projects || options.projectsPerMember || 2);
  }

  function repoCard(repo, className = '') {
    const color = COLORS[Math.max(0, CLASSES.indexOf(className))];
    return el('a', { href: repo.html_url, target: '_blank', rel: 'noopener', class: `repo ${className}`.trim() }, [
      img(`https://opengraph.githubassets.com/1/${repo.full_name}`, '', repoPlaceholder(repo.name, color)),
      el('span', { class: 'repo-meta' }, [el('b', {}, [repo.name]), el('i', {}, [repo.language || ''])])
    ]);
  }

  const memberClass = (member, members) =>
    CLASSES[members.findIndex(item => item.github.toLowerCase() === member.github.toLowerCase())] || '';

  function avatarLink(member, i, href) {
    return el('a', { href, class: `avatar-link ${CLASSES[i] || ''}` }, [
      el('span', { class: 'avatar-ring' }, [img(photo(member), '', memberFallback(i))]),
      el('span', { class: 'member-name' }, [member.name])
    ]);
  }

  async function home(settings, members) {
    const mosaic = document.querySelector('.homeMosaic');
    if (mosaic) mosaic.replaceChildren(...members.map((member, i) => avatarLink(member, i, 'TailM.html#members')));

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
    const show = repos.length > 0;
    section.hidden = !show;
    const link = document.querySelector('a[href="#collab"]');
    if (link) link.parentElement.hidden = !show;
    if (show) gallery.replaceChildren(...repos.map((repo, i) => repoCard(repo, CLASSES[i % 4])));
  }

  async function membersPage(settings, members) {
    const mosaic = document.querySelector('.membersMosaic');
    const recents = document.querySelector('.galleryproj');
    const projects = document.querySelector('.idmemberproj');
    if (!mosaic || !projects) return;

    const links = members.map((member, i) => {
      const link = avatarLink(member, i, '#');
      link.id = `member-profile-${i + 1}`;
      link.classList.add('no-projects');
      return link;
    });
    mosaic.replaceChildren(...links);

    const backLinks = [];
    const blocks = members.map((member, i) => {
      const n = i + 1;
      const back = el('a', { href: `#member-profile-${n}`, class: 'member-profile', 'aria-label': t('project.back', { name: member.name }) }, [
        el('span', { class: 'avatar-ring' }, [img(photo(member), '', memberFallback(i))]),
        el('span', { class: 'member-name' }, [member.name])
      ]);
      backLinks.push({ back, name: member.name });
      const stack = el('div', { class: 'stack' });
      const block = el('article', { id: `member-project-${n}`, class: `member-project ${CLASSES[i] || ''}` }, [back, stack]);
      block.hidden = true;
      projects.append(block);
      return { block, stack };
    });
    document.addEventListener('yose:lang', () => backLinks.forEach(({ back, name }) =>
      back.setAttribute('aria-label', t('project.back', { name }))));

    // Passar o mouse no membro destaca, em Recents, os projetos com a cor dele.
    function highlight(className, on) {
      if (!recents) return;
      recents.classList.toggle('has-hover', on);
      recents.querySelectorAll(`.repo.${className}`).forEach(card => card.classList.toggle('recent-hover', on));
    }

    const allRepos = await Promise.all(members.map(async (member, i) => {
      try {
        const repos = await memberRepos(member, settings);
        if (!repos.length) return [];
        const className = CLASSES[i] || '';
        blocks[i].stack.replaceChildren(...repos.map(repo => repoCard(repo, className)));
        blocks[i].block.hidden = false;
        const link = links[i];
        link.classList.remove('no-projects');
        link.href = `#member-project-${i + 1}`;
        ['mouseenter', 'focus'].forEach(type => link.addEventListener(type, () => highlight(className, true)));
        ['mouseleave', 'blur'].forEach(type => link.addEventListener(type, () => highlight(className, false)));
        link.addEventListener('click', () => {
          blocks[i].block.classList.add('member-highlight');
          window.setTimeout(() => blocks[i].block.classList.remove('member-highlight'), 1800);
        });
        return repos;
      } catch {
        return [];
      }
    }));
    links.forEach(link => link.addEventListener('click', event => {
      if (link.classList.contains('no-projects')) event.preventDefault();
    }));

    if (recents) {
      const latest = allRepos.flat()
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .slice(0, settings.recentCount || 4);
      recents.replaceChildren(...latest.map(repo => {
        const owner = repo.owner?.login || repo.full_name?.split('/')[0] || '';
        const member = members.find(item => item.github.toLowerCase() === owner.toLowerCase());
        return repoCard(repo, member ? memberClass(member, members) : '');
      }));
    }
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
    await Promise.all([home(settings, members), membersPage(settings, members)]);
  }

  init().catch(error => console.warn(error));
})();
