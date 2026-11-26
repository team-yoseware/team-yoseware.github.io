/*
 * Team Yoseware - interações da interface e da raposa kitsune.
 * Elaborado com auxílio de inteligência artificial (Claude, da Anthropic).
 */
(() => {
  const S = window.YoseSprites;
  const I = window.YoseI18n;
  const t = (key, vars) => I.t(key, vars);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = selector => document.querySelector(selector);
  const choice = list => list[Math.floor(Math.random() * list.length)];
  const CLASSES = ['member-blue', 'member-green', 'member-yellow', 'member-purple'];
  const COLOR_NAMES = ['blue', 'green', 'yellow', 'purple'];

  S.mountAll();
  document.querySelectorAll('svg[data-yosegi]').forEach(svg =>
    S.yosegi(svg, { r: +svg.dataset.r || 24, animate: svg.hasAttribute('data-animate') && !reduced }));

  /* ---------- Controle de uma raposa: hop, wave, look, twitch, happy ---------- */
  function makeFox(host) {
    const svg = host.querySelector('.fox');
    let timers = [];
    const SEQ = {
      hop: [['hop', 700]],
      wave: [['wave', 2100]],
      twitch: [['twitch', 1000]],
      look: [['look-l', 950], ['look-r', 1150]],
      happy: [['hop', 700], ['wave', 1700]]
    };
    const clear = () => { timers.forEach(clearTimeout); timers = []; };
    function play(name) {
      if (reduced || !svg) return;
      clear();
      svg.dataset.act = '';
      void svg.getBoundingClientRect(); // reinicia a animação se repetir o mesmo movimento
      let at = 0;
      (SEQ[name] || []).forEach(([act, ms]) => {
        timers.push(setTimeout(() => { svg.dataset.act = act; }, at));
        at += ms;
      });
      timers.push(setTimeout(() => { svg.dataset.act = ''; }, at));
    }
    return {
      svg,
      play,
      talk(on) { if (svg) svg.dataset.talk = on ? '1' : ''; },
      get busy() { return Boolean(svg && svg.dataset.act); }
    };
  }

  /* ---------- Raposa do hero: fala dinâmica + perguntas rápidas ---------- */
  function hero() {
    const button = $('#foxBtn');
    const typed = $('#speechTyped');
    if (!button || !typed) return;
    const ghost = $('#speechGhost');
    const live = $('#speechLive');
    const chips = $('#chips');
    const section = $('#hero');
    const fox = makeFox(button);
    let typing = 0;
    let lastTouch = Date.now();
    let visible = true;
    let idleIndex = 0;
    let interacted = false;

    function say(text, act) {
      clearInterval(typing);
      lastTouch = Date.now();
      live.textContent = text;
      ghost.textContent = text;
      if (act) fox.play(act);
      if (reduced) { typed.textContent = text; return; }
      typed.textContent = '';
      fox.talk(true);
      let i = 0;
      typing = setInterval(() => {
        i += 1;
        typed.textContent = text.slice(0, i);
        if (i >= text.length) { clearInterval(typing); fox.talk(false); }
      }, 24);
    }

    async function names() {
      try {
        const data = await window.YoseData;
        const list = (data.members || [])
          .filter(member => !member.hidden && !/^member\s*\d+$/i.test(member.name))
          .map(member => member.name.split(' ')[0]);
        if (!list.length) return t('fox.team.fallback');
        if (list.length === 1) return list[0];
        return `${list.slice(0, -1).join(', ')} ${t('fox.and')} ${list[list.length - 1]}`;
      } catch {
        return t('fox.team.fallback');
      }
    }

    const QUESTIONS = [
      { n: 1, count: 3, act: () => 'wave' },
      { n: 2, count: 2, act: () => 'look' },
      { n: 3, count: 2, act: () => 'twitch' },
      { n: 4, count: 3, act: () => choice(['hop', 'happy']) }
    ];

    async function answer(question) {
      interacted = true;
      const vars = question.n === 3 ? { names: await names() } : undefined;
      say(I.pick(`fox.a${question.n}`, question.count, vars), question.act());
    }

    function renderChips() {
      chips.replaceChildren(...QUESTIONS.map(question => {
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'chip';
        chip.textContent = t(`fox.chip.${question.n}`);
        chip.addEventListener('click', () => answer(question));
        return chip;
      }));
    }
    renderChips();
    document.addEventListener('yose:lang', () => { renderChips(); say(t('fox.intro'), 'wave'); });

    button.addEventListener('click', () => {
      interacted = true;
      say(I.pick('fox.hi', 4), choice(['wave', 'hop', 'happy']));
    });

    // Fala de abertura
    window.setTimeout(() => { if (!interacted) say(t('fox.intro'), 'wave'); }, reduced ? 200 : 1500);

    // Sugestões espontâneas quando o visitante fica parado
    window.setInterval(() => {
      if (!visible || document.hidden || Date.now() - lastTouch < 17000) return;
      const n = (idleIndex % 5) + 1;
      idleIndex += 1;
      say(t(`fox.idle.${n}`), n === 4 ? 'look' : n === 2 ? 'twitch' : 'hop');
    }, 2000);

    // Movimentos discretos de vez em quando
    (function ambient() {
      window.setTimeout(() => {
        if (visible && !document.hidden && !fox.busy) fox.play(choice(['look', 'twitch', 'look', 'hop']));
        ambient();
      }, 3500 + Math.random() * 3500);
    })();

    new IntersectionObserver(entries => { visible = entries[0].isIntersecting; }).observe(section);

    // Brilho suave que acompanha o cursor (só o fundo; a raposa não segue o mouse)
    if (!reduced) {
      let frame = 0;
      section.addEventListener('pointermove', event => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const box = section.getBoundingClientRect();
          section.style.setProperty('--gx', `${(((event.clientX - box.left) / box.width) * 100).toFixed(1)}%`);
          section.style.setProperty('--gy', `${(((event.clientY - box.top) / box.height) * 100).toFixed(1)}%`);
        });
      }, { passive: true });
      const embers = $('.embers');
      if (embers) {
        for (let i = 0; i < 22; i++) {
          const ember = document.createElement('i');
          ember.className = 'ember';
          ember.style.cssText = `left:${Math.random() * 100}%;--s:${2 + Math.round(Math.random() * 2)}px;` +
            `--dx:${Math.round(Math.random() * 120 - 60)}px;--d:${16 + Math.random() * 16}s;--dl:${-Math.random() * 30}s`;
          embers.append(ember);
        }
      }
    }
  }

  /* ---------- Palco da origem do nome ---------- */
  async function stage() {
    const root = $('#stage');
    if (!root) return;
    let members = [];
    try { members = ((await window.YoseData).members || []).filter(member => !member.hidden); } catch {}
    members = members.slice(0, 4);
    while (members.length < 4) members.push({ name: `Member ${members.length + 1}` });

    const grid = $('#stageGrid');
    const caption = $('#stageCaption');
    const join = $('#joinBtn');
    const foxes = [];
    let who = null;
    let acted = false;

    const render = () => {
      const joined = root.dataset.state === 'joined';
      join.textContent = t(joined ? 'stage.split' : 'stage.join');
      join.setAttribute('aria-pressed', String(joined));
      caption.textContent = who === null
        ? t(joined ? 'stage.joined' : 'stage.apart')
        : t(acted ? 'stage.hop' : 'stage.piece', { name: members[who].name, color: t(`color.${COLOR_NAMES[who]}`) });
    };

    members.forEach((member, i) => {
      const art = document.createElement('span');
      art.className = 'piece-art';
      art.dataset.sprite = 'fox';
      const name = document.createElement('span');
      name.className = 'piece-name';
      name.textContent = member.name;
      const piece = document.createElement('button');
      piece.type = 'button';
      piece.className = `piece ${CLASSES[i]}`;
      piece.append(art, name);
      grid.append(piece);
      S.mountAll(piece);
      const fox = makeFox(piece);
      foxes.push(fox);
      const enter = () => { who = i; acted = false; fox.play('twitch'); render(); };
      const leave = () => { who = null; acted = false; render(); };
      piece.addEventListener('mouseenter', enter);
      piece.addEventListener('focus', enter);
      piece.addEventListener('mouseleave', leave);
      piece.addEventListener('blur', leave);
      piece.addEventListener('click', () => { who = i; acted = true; fox.play('hop'); render(); });
    });

    join.addEventListener('click', () => {
      const joining = root.dataset.state !== 'joined';
      root.dataset.state = joining ? 'joined' : 'apart';
      who = null;
      foxes.forEach((fox, i) => window.setTimeout(() => fox.play(joining ? 'wave' : 'hop'), 260 + i * 200));
      render();
    });
    document.addEventListener('yose:lang', render);
    render();
  }

  /* ---------- Logo, cabeçalho, cursor ---------- */
  function logo() {
    const slot = $('[data-logo]');
    if (!slot) return;
    slot.title = t('logo.slot');
    document.addEventListener('yose:lang', () => { slot.title = t('logo.slot'); });
    const probe = new Image();
    probe.alt = 'Yoseware';
    probe.onload = () => { slot.replaceChildren(probe); slot.classList.add('has-logo'); };
    probe.src = '../img/logo/logo.svg';
  }

  function header() {
    const bar = $('.site-header');
    const button = $('.menu-btn');
    const nav = $('#siteNav');
    if (!bar) return;
    const onScroll = () => bar.classList.toggle('is-stuck', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (button && nav) {
      const close = () => { bar.classList.remove('nav-open'); button.setAttribute('aria-expanded', 'false'); };
      button.addEventListener('click', () => {
        const open = bar.classList.toggle('nav-open');
        button.setAttribute('aria-expanded', String(open));
      });
      nav.addEventListener('click', event => { if (event.target.closest('a')) close(); });
      document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
    }
    const links = [...document.querySelectorAll('.site-nav a[href^="#"]')];
    const map = new Map(links.map(link => [link.getAttribute('href').slice(1), link]));
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(link => link.classList.remove('is-active'));
      map.get(entry.target.id)?.classList.add('is-active');
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((link, id) => { const target = document.getElementById(id); if (target) observer.observe(target); });
  }

  function cursor() {
    if (reduced || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const node = document.createElement('div');
    node.className = 'cursor-ring';
    node.innerHTML = '<i></i>';
    document.body.append(node);
    let x = -80, y = -80, tx = -80, ty = -80;
    document.addEventListener('pointermove', event => { tx = event.clientX; ty = event.clientY; }, { passive: true });
    document.addEventListener('pointerover', event => {
      node.classList.toggle('is-link', Boolean(event.target.closest('a[href], button, .piece')));
      const tinted = event.target.closest('[class*="member-"]');
      node.style.setProperty('--cc', tinted ? getComputedStyle(tinted).getPropertyValue('--c') : '');
    });
    (function loop() {
      x += (tx - x) * 0.22;
      y += (ty - y) * 0.22;
      node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  logo();
  header();
  hero();
  stage();
  cursor();
})();
