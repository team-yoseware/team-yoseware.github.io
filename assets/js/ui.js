/*
 * Yoseware — interface: parallax do diorama, amostras de yosegi, encaixe, devlog, raposa e menu.
 */
(() => {
  const S = window.YoseSprites;
  const I = window.YoseI18n;
  const t = (key, vars) => I.t(key, vars);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = selector => document.querySelector(selector);
  const choice = list => list[Math.floor(Math.random() * list.length)];

  S.mountAll();
  document.querySelectorAll('svg[data-yosegi]').forEach(svg => S.yosegi(svg, { r: +svg.dataset.r || 14 }));
  document.querySelectorAll('svg[data-strip]').forEach(svg => S.strip(svg));

  function parallax() {
    const img = $('#dioramaImg');
    const hero = $('#hero');
    if (!img || !hero || reduced) return;
    let raf = 0;
    window.addEventListener('scroll', () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = Math.min(window.scrollY, hero.offsetHeight);
        img.style.setProperty('--parallax', `${(y * 0.14).toFixed(1)}px`);
      });
    }, { passive: true });
  }

  function makeFox(host) {
    const svg = host.querySelector('.fox');
    let timers = [];
    const SEQ = {
      hop: [['hop', 700]],
      wave: [['wave', 1700]],
      twitch: [['twitch', 900]],
      look: [['look-l', 800], ['look-r', 900]]
    };
    function play(name) {
      if (reduced || !svg) return;
      timers.forEach(clearTimeout);
      timers = [];
      svg.dataset.act = '';
      void svg.getBoundingClientRect();
      let at = 0;
      (SEQ[name] || []).forEach(([act, ms]) => {
        timers.push(setTimeout(() => { svg.dataset.act = act; }, at));
        at += ms;
      });
      timers.push(setTimeout(() => { svg.dataset.act = ''; }, at));
    }
    return { play };
  }

  function mascot() {
    const button = $('#foxBtn');
    if (!button) return;
    const fox = makeFox(button);
    button.addEventListener('click', () => fox.play(choice(['wave', 'hop', 'twitch', 'look'])));
  }

  // Amostras de padrões tradicionais de yosegi
  function sampler() {
    const grid = $('#samplerGrid');
    const cap = $('#samplerCap');
    if (!grid || !cap) return;
    const ITEMS = [
      ['asanoha', '麻の葉'], ['kikko', '亀甲'], ['ichimatsu', '市松'],
      ['uroko', '鱗'], ['yabane', '矢羽'], ['kazaguruma', '風車']
    ];
    let active = ITEMS.length - 1;

    const caption = i => {
      const [key, jp] = ITEMS[i];
      cap.replaceChildren();
      const j = document.createElement('span');
      j.className = 'cap-jp';
      j.lang = 'ja';
      j.textContent = jp;
      const b = document.createElement('b');
      b.textContent = key;
      const m = document.createElement('span');
      m.textContent = t(`pattern.${key}`);
      cap.append(j, b, m);
    };

    const buttons = ITEMS.map(([key], i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'pattern-tile';
      button.innerHTML = S.pattern(key, `var(--m${(i % 4) + 1})`);
      button.addEventListener('click', () => { active = i; render(); });
      button.addEventListener('mouseenter', () => caption(i));
      button.addEventListener('mouseleave', () => caption(active));
      button.addEventListener('focus', () => caption(i));
      button.addEventListener('blur', () => caption(active));
      return button;
    });
    grid.replaceChildren(...buttons);

    function render() {
      buttons.forEach((button, i) => {
        const [key, jp] = ITEMS[i];
        button.setAttribute('aria-pressed', String(i === active));
        button.setAttribute('aria-label', `${key} (${jp}): ${t(`pattern.${key}`)}`);
      });
      caption(active);
    }

    render();
    document.addEventListener('yose:lang', render);
  }

  function yosegiBoard() {
    const board = $('#yosegiBoard');
    const joinBtn = $('#joinBtn');
    if (!board || !joinBtn) return;
    const render = () => {
      const joined = board.dataset.state === 'joined';
      joinBtn.textContent = t(joined ? 'stage.split' : 'stage.join');
      joinBtn.setAttribute('aria-pressed', String(joined));
    };
    joinBtn.addEventListener('click', () => {
      board.dataset.state = board.dataset.state === 'joined' ? 'apart' : 'joined';
      render();
    });
    document.addEventListener('yose:lang', render);
    render();
  }

  async function applySections() {
    try {
      const data = await window.YoseData;
      const sections = data?.sections || {};
      document.querySelectorAll('[data-section]').forEach(node => {
        const key = node.dataset.section;
        if (sections[key] === false) node.hidden = true;
      });
    } catch {}
  }

  async function devlog() {
    const list = $('#devlogList');
    const titleEl = $('#readerTitle');
    const countEl = $('#logsCount');
    if (!titleEl) return;
    let logs = [];
    try {
      const res = await fetch('data/devlog.json', { cache: 'no-cache' });
      if (res.ok) logs = await res.json();
    } catch {}
    if (!logs.length) return;
    if (countEl) countEl.textContent = `${String(logs.length).padStart(2, '0')}`;

    let activeId = logs[0].id;
    const pick = field => (typeof field === 'string' ? field : field[I.lang] || field.en || field.pt || '');

    const fill = entry => {
      const dateEl = $('#readerDate');
      if (dateEl) dateEl.textContent = entry.date;
      const tagEl = $('#readerTag');
      if (tagEl) tagEl.textContent = entry.id;
      titleEl.textContent = pick(entry.title);
      const bodyEl = $('#readerBody');
      if (bodyEl) bodyEl.textContent = pick(entry.body);
    };

    const render = () => {
      const active = logs.find(item => item.id === activeId) || logs[0];
      fill(active);
      if (!list) return;
      list.replaceChildren(...logs.map(entry => {
        const isCurrent = entry.id === active.id;
        const li = document.createElement('li');
        li.className = isCurrent ? 'devlog-item is-active' : 'devlog-item';
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'devlog-row-btn';
        if (isCurrent) btn.setAttribute('aria-current', 'true');
        const date = document.createElement('span');
        date.className = 'devlog-date';
        date.textContent = entry.date;
        const title = document.createElement('span');
        title.className = 'devlog-title';
        title.textContent = pick(entry.title);
        const action = document.createElement('span');
        action.className = 'devlog-read';
        action.textContent = isCurrent ? '●' : t('devlog.read');
        btn.append(date, title, action);
        btn.addEventListener('click', () => {
          activeId = entry.id;
          render();
          titleEl.focus();
        });
        li.append(btn);
        return li;
      }));
    };

    render();
    document.addEventListener('yose:lang', render);
  }

  function header() {
    const bar = $('.site-header');
    const button = $('.menu-btn');
    const nav = $('#siteNav');
    if (!bar || !button || !nav) return;
    const close = () => {
      bar.classList.remove('nav-open');
      button.setAttribute('aria-expanded', 'false');
    };
    button.addEventListener('click', () => {
      const isOpen = bar.classList.toggle('nav-open');
      button.setAttribute('aria-expanded', String(isOpen));
    });
    nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  }

  async function workshop() {
    const grid = $('#worksGrid');
    const filters = $('#workFilters');
    if (!grid || !filters) return;
    let items = [];
    try {
      const res = await fetch('data/works.json', { cache: 'no-cache' });
      if (res.ok) items = await res.json();
    } catch {}
    if (!items.length) return;

    let activeCat = 'all';
    const pick = field => (typeof field === 'string' ? field : field[I.lang] || field.en || field.pt || '');

    const render = () => {
      const list = activeCat === 'all' ? items : items.filter(item => item.category === activeCat);
      grid.replaceChildren(...list.map(item => {
        const external = /^https?:/.test(item.url || '');
        const card = document.createElement('a');
        card.className = `work-card ${item.color || ''}`.trim();
        card.href = item.url || '#';
        if (external) { card.target = '_blank'; card.rel = 'noopener'; }

        const top = document.createElement('div');
        top.className = 'work-top px';
        const cat = document.createElement('span');
        cat.className = 'work-cat';
        cat.textContent = t(`cat.${item.category}`);
        const year = document.createElement('span');
        year.textContent = item.year || '';
        top.append(cat, year);

        const h3 = document.createElement('h3');
        h3.textContent = pick(item.title);
        const p = document.createElement('p');
        p.textContent = pick(item.summary);

        const foot = document.createElement('span');
        foot.className = 'work-author';
        foot.textContent = item.author || 'Yoseware';

        card.append(top, h3, p, foot);
        return card;
      }));
    };

    filters.querySelectorAll('[data-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.cat;
        filters.querySelectorAll('[data-cat]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
        render();
      });
    });

    render();
    document.addEventListener('yose:lang', render);
  }

  applySections();
  header();
  parallax();
  mascot();
  sampler();
  yosegiBoard();
  workshop();
  devlog();
})();
