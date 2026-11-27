/*
 * Yoseware — Webring spotlight, navegação entre membros e selos 88x31.
 */
(() => {
  const CLASSES = ['member-blue', 'member-green', 'member-yellow', 'member-purple'];
  const COLORS = ['#5c82f5', '#24b88e', '#df9e26', '#9466f2'];

  function makeBadgeSVG(label, sub, color) {
    const safeLabel = String(label).slice(0, 14).replace(/[<&>]/g, '');
    const safeSub = String(sub).slice(0, 14).replace(/[<&>]/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="31" viewBox="0 0 88 31" shape-rendering="crispEdges">` +
      `<rect width="88" height="31" fill="#13161d"/>` +
      `<rect x="0" y="0" width="88" height="3" fill="${color}"/>` +
      `<rect x="1" y="1" width="86" height="29" fill="none" stroke="#ffffff" stroke-opacity=".22"/>` +
      `<rect x="4" y="8" width="5" height="5" fill="${color}"/>` +
      `<rect x="9" y="13" width="5" height="5" fill="${color}" fill-opacity=".65"/>` +
      `<rect x="4" y="18" width="5" height="5" fill="${color}" fill-opacity=".35"/>` +
      `<text x="18" y="15" font-family="monospace" font-size="8.5" font-weight="700" fill="#ebe8e1">${safeLabel}</text>` +
      `<text x="18" y="25" font-family="monospace" font-size="7" fill="#9ca3b5">${safeSub}</text>` +
      `</svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function makeTeamBadgeSVG() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="88" height="31" viewBox="0 0 88 31" shape-rendering="crispEdges">` +
      `<rect width="88" height="31" fill="#12101c"/>` +
      `<rect x="0" y="0" width="22" height="3" fill="#5c82f5"/>` +
      `<rect x="22" y="0" width="22" height="3" fill="#24b88e"/>` +
      `<rect x="44" y="0" width="22" height="3" fill="#df9e26"/>` +
      `<rect x="66" y="0" width="22" height="3" fill="#9466f2"/>` +
      `<rect x="1" y="1" width="86" height="29" fill="none" stroke="#ffffff" stroke-opacity=".25"/>` +
      `<text x="8" y="15" font-family="monospace" font-size="9" font-weight="700" fill="#f2eef9">YOSEWARE</text>` +
      `<text x="8" y="25" font-family="monospace" font-size="7" fill="#c5b3ff">寄せ木 · ring</text>` +
      `</svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }

  function pickText(field) {
    if (!field) return '';
    if (typeof field === 'string') return field;
    const lang = window.YoseI18n?.lang || 'en';
    return field[lang] || field.en || field.pt || '';
  }

  async function init() {
    const ringEl = document.querySelector('#webringControls');
    const wallEl = document.querySelector('#webringWall');
    const badgeImg = document.querySelector('#teamBadgeImg');
    const hotlinkBox = document.querySelector('#hotlinkCode');
    const copyBtn = document.querySelector('#copyHotlink');
    if (!ringEl && !wallEl && !badgeImg) return;

    let settings;
    try {
      settings = await window.YoseData;
    } catch {
      return;
    }

    const S = window.YoseSprites;
    const members = (settings.members || []).filter(m => !m.hidden);
    const ringNodes = members
      .map((member, i) => ({
        member,
        name: member.name,
        url: (member.site || (member.github ? `https://github.com/${member.github}` : '')).trim(),
        avatar: member.github ? `https://github.com/${encodeURIComponent(member.github)}.png?size=160` : (member.photo || ''),
        fallback: S.dataURI({ color: COLORS[i % COLORS.length] }),
        color: COLORS[i % COLORS.length],
        cls: CLASSES[i % CLASSES.length]
      }))
      .filter(node => node.url);

    let index = 0;

    if (ringEl && ringNodes.length) {
      const prevBtn = ringEl.querySelector('[data-ring="prev"]');
      const randBtn = ringEl.querySelector('[data-ring="random"]');
      const nextBtn = ringEl.querySelector('[data-ring="next"]');
      const labelEl = ringEl.querySelector('[data-ring="current"]');
      const visitEl = document.querySelector('#ringVisit');
      const indexEl = document.querySelector('#ringIndex');
      const metaEl = document.querySelector('#ringMeta');
      const avatarEl = document.querySelector('#ringAvatar');
      const memberBox = document.querySelector('#ringMember');

      const updateSpotlight = () => {
        const active = ringNodes[index];
        if (memberBox) memberBox.className = `ring-member ${active.cls}`;
        if (indexEl) indexEl.textContent = `${String(index + 1).padStart(2, '0')} / ${String(ringNodes.length).padStart(2, '0')}`;
        if (labelEl) {
          labelEl.textContent = active.name;
          labelEl.href = active.url;
        }
        if (visitEl) visitEl.href = active.url;
        if (metaEl) {
          metaEl.textContent = pickText(active.member.now) || pickText(active.member.role) || active.url;
        }
        if (avatarEl) {
          const img = document.createElement('img');
          img.alt = active.name;
          img.src = active.avatar || active.fallback;
          img.onerror = () => { img.src = active.fallback; img.onerror = null; };
          avatarEl.replaceChildren(img);
        }
      };

      prevBtn?.addEventListener('click', () => {
        index = (index - 1 + ringNodes.length) % ringNodes.length;
        updateSpotlight();
      });
      nextBtn?.addEventListener('click', () => {
        index = (index + 1) % ringNodes.length;
        updateSpotlight();
      });
      randBtn?.addEventListener('click', () => {
        const nextIdx = Math.floor(Math.random() * ringNodes.length);
        index = nextIdx;
        updateSpotlight();
        window.open(ringNodes[index].url, '_blank', 'noopener');
      });

      document.addEventListener('yose:lang', updateSpotlight);
      updateSpotlight();
    }

    if (badgeImg) badgeImg.src = makeTeamBadgeSVG();

    if (hotlinkBox) {
      const siteUrl = settings.webring?.siteUrl || 'https://team-yoseware.github.io/';
      hotlinkBox.value = `<a href="${siteUrl}" target="_blank" rel="noopener"><img src="${siteUrl}assets/img/yoseware-88x31.svg" alt="Yoseware" width="88" height="31"></a>`;
    }

    if (copyBtn && hotlinkBox) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(hotlinkBox.value);
          const original = copyBtn.textContent;
          copyBtn.textContent = window.YoseI18n.t('webring.copied');
          window.setTimeout(() => { copyBtn.textContent = original; }, 1600);
        } catch {
          hotlinkBox.select();
        }
      });
    }

    if (wallEl) {
      const neighbors = (settings.webring?.neighbors || []).filter(n => n && n.url);
      const memberBadges = members.map((member, i) => {
        const color = COLORS[i % COLORS.length];
        const url = (member.site || (member.github ? `https://github.com/${member.github}` : '')).trim();
        const node = document.createElement(url ? 'a' : 'span');
        node.className = 'badge-88x31';
        node.title = member.name;
        if (url) {
          node.href = url;
          node.target = '_blank';
          node.rel = 'noopener';
        }
        const img = document.createElement('img');
        img.width = 88;
        img.height = 31;
        img.alt = member.name;
        img.src = makeBadgeSVG(member.name.split(' ')[0].toUpperCase(), member.github || 'member', color);
        node.append(img);
        return node;
      });
      const neighborBadges = neighbors.map((n, i) => {
        const a = document.createElement('a');
        a.className = 'badge-88x31';
        a.href = n.url;
        a.target = '_blank';
        a.rel = 'noopener';
        a.title = n.name || n.url;
        const img = document.createElement('img');
        img.width = 88;
        img.height = 31;
        img.alt = n.name || 'Neighbor';
        img.src = n.badge || makeBadgeSVG((n.name || 'FRIEND').toUpperCase(), 'neighbor', COLORS[i % COLORS.length]);
        a.append(img);
        return a;
      });
      wallEl.replaceChildren(...memberBadges, ...neighborBadges);
    }
  }

  window.YoseWebring = { makeTeamBadgeSVG, makeBadgeSVG };
  init();
})();
