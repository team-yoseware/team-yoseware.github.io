(() => {
  const CACHE_MS = 3600000;
  const FALLBACK = 'https://cdn.awsli.com.br/300x300/294/294136/produto/92114782/2dbfdee1ad.jpg';
  const CLASSES = ['member-purple', 'member-pink', 'member-green', 'member-yellow'];

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, value));
    node.append(...children);
    return node;
  }

  function img(sources, alt = '', className = '') {
    const queue = [...[].concat(sources).filter(Boolean), FALLBACK];
    const node = el('img', { src: queue.shift(), alt, class: className, loading: 'lazy' });
    node.onerror = () => queue.length && (node.src = queue.shift());
    return node;
  }

  function avatar(m) {
    const source = m.avatar || `github:${m.github}`;
    if (/^https?:/.test(source)) return source;
    if (/\.(jpe?g|png|webp|gif|svg)$/i.test(source)) return `../${source}`;
    const [provider, user] = source.split(':');
    return provider === 'github'
      ? `https://github.com/${encodeURIComponent(user)}.png?size=300`
      : `https://unavatar.io/${provider}/${encodeURIComponent(user)}`;
  }
  const photo = m => [avatar(m), m.photo && `../${m.photo}`];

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

  const repoLink = (repo, className = '') =>
    el('a', { href: repo.html_url, target: '_blank', rel: 'noopener', title: repo.name, class: className },
      [img(`https://opengraph.githubassets.com/1/${repo.full_name}`, repo.name, className)]);

  function memberClass(member, members) {
    return CLASSES[members.findIndex(item => item.github.toLowerCase() === member.github.toLowerCase())] || '';
  }

  async function home(settings, members) {
    const mosaic = document.querySelector('.homeMosaic');
    if (mosaic) {
      mosaic.replaceChildren(...members.map((member, i) => {
        const className = CLASSES[i] || '';
        return el('a', { href: 'TailM.html#members', title: member.name, class: className },
          [img(photo(member), member.name, className)]);
      }));
    }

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
    section.style.display = repos.length ? '' : 'none';
    const link = document.querySelector('a[href="#collab"]');
    if (link) link.parentElement.style.display = repos.length ? '' : 'none';
    if (repos.length) gallery.replaceChildren(...repos.map(repo => repoLink(repo)));
  }

  async function membersPage(settings, members) {
    const mosaic = document.querySelector('.membersMosaic');
    const recents = document.querySelector('.galleryproj');
    const projects = document.querySelector('.idmemberproj');
    if (!mosaic || !projects) return;

    const links = members.map((member, i) =>
      el('a', { id: `member-profile-${i + 1}`, href: '#', class: CLASSES[i] || '', 'aria-label': member.name },
        [img(photo(member), member.name, CLASSES[i] || '')]));
    mosaic.replaceChildren(...links);

    const blocks = members.map((member, i) => {
      const number = i + 1;
      const className = CLASSES[i] || '';
      const stack = el('div', { class: 'stack' });
      const block = el('div', { id: `member-project-${number}`, class: `member-project ${className}` }, [
        el('a', { href: `#member-profile-${number}`, class: `member-profile-link ${className}`, 'aria-label': `Back to ${member.name}` },
          [img(photo(member), member.name, className)]),
        stack
      ]);
      block.style.display = 'none';
      projects.append(block);
      return { block, stack };
    });

    const allRepos = await Promise.all(members.map(async (member, i) => {
      try {
        const repos = await memberRepos(member, settings);
        if (repos.length) {
          const className = CLASSES[i] || '';
          blocks[i].stack.replaceChildren(...repos.map(repo => repoLink(repo, className)));
          blocks[i].block.style.display = '';
          links[i].href = `#member-project-${i + 1}`;
          links[i].addEventListener('mouseenter', () => {
            recents?.querySelectorAll(`a.${className}`).forEach(project => project.classList.add('recent-hover'));
          });
          links[i].addEventListener('mouseleave', () => {
            recents?.querySelectorAll(`a.${className}`).forEach(project => project.classList.remove('recent-hover'));
          });
          links[i].addEventListener('focus', () => {
            recents?.querySelectorAll(`a.${className}`).forEach(project => project.classList.add('recent-hover'));
          });
          links[i].addEventListener('blur', () => {
            recents?.querySelectorAll(`a.${className}`).forEach(project => project.classList.remove('recent-hover'));
          });
          links[i].addEventListener('click', () => {
            blocks[i].block.classList.add('member-highlight');
            window.setTimeout(() => blocks[i].block.classList.remove('member-highlight'), 2200);
          });
        }
        return repos;
      } catch {
        return [];
      }
    }));

    if (recents) {
      const latest = allRepos.flat()
        .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
        .slice(0, settings.recentCount || 4);
      recents.replaceChildren(...latest.map(repo => {
        const owner = repo.owner?.login || repo.full_name?.split('/')[0] || '';
        const member = members.find(item => item.github.toLowerCase() === owner.toLowerCase());
        return repoLink(repo, member ? memberClass(member, members) : '');
      }));
    }
  }

  async function init() {
    const settings = await (await fetch('../data/members.json')).json();
    const members = settings.members.filter(member => !member.hidden);
    await Promise.all([home(settings, members), membersPage(settings, members)]);
  }

  init().catch(error => console.warn(error));
})();
