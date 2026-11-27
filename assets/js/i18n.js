/*
 * Yoseware — tradução EN/PT.
 * Os textos de "quem é a Yoseware" são os originais escritos pela equipe.
 */
(() => {
  const KEY = 'yose:lang';
  const DEFAULT_LANG = 'en';

  const DICT = {
    en: {
      'title.home': 'Yoseware',
      'title.members': 'Yoseware · Members',
      'title.workshop': 'Yoseware · Workshop',
      'ui.skip': 'Skip to content',
      'ui.theme': 'Color theme',
      'ui.lang': 'Language',
      'ui.menu': 'Menu',
      'ui.nav': 'Main navigation',
      'ui.footerNav': 'Footer navigation',
      'theme.light': 'Light theme',
      'theme.dark': 'Dark theme',
      'theme.yoseware': 'Yoseware theme',
      'nav.home': 'homepage',
      'nav.about': 'about',
      'nav.projects': 'projects',
      'nav.workshop': 'workshop',
      'nav.devlog': 'logs',
      'nav.members': 'members',
      'nav.webring': 'webring',
      'nav.recents': 'recents',
      'hero.sub': 'an independent collective from Brazil',
      'hero.cta.projects': 'view projects',
      'hero.cta.about': 'who we are',
      'hero.cta.workshop': 'workshop & webring',
      'hub.title': 'explore yoseware',
      'hub.more': 'open workshop →',
      'hub.members': 'the four pieces',
      'hub.membersLink': 'meet the members →',
      'hub.logsLink': 'read all logs →',
      'hub.workshopCopy': 'Multipurpose creations, experiments, and our indie webring live in the Workshop.',
      'hub.workshopLink': 'enter workshop →',
      'about.title': 'who is Yoseware?',
      'about.p1': 'Team Yoseware is an independent software collective founded by Brazilian <a href="https://www.google.com/search?q=Software+Engineering" target="_blank" rel="noopener">Software Engineering</a> and <a href="https://www.google.com/search?q=Systems+Analysis+and+Development" target="_blank" rel="noopener">Systems Analysis and Development</a> students.',
      'about.p2': 'Our name comes from the Japanese word Yose (union) and Yosegi, a traditional technique where distinct pieces come together without losing their own identity to form a single composition. In practice, our collective works the same way: it connects our personal portfolios and independent applications in one place, while also bringing us together to build collaborative projects, improve user experiences, and grow in the tech industry.',
      'meta.location': 'location',
      'meta.brazil': 'brazil',
      'meta.status': 'status',
      'meta.members': 'pieces',
      'status.value': 'awake',
      'sampler.label': 'Traditional yosegi patterns',
      'pattern.asanoha': 'hemp leaf · growth',
      'pattern.kikko': 'tortoise shell · long life',
      'pattern.ichimatsu': 'checkerboard · continuity',
      'pattern.uroko': 'scales · protection',
      'pattern.yabane': 'arrow feathers · direction',
      'pattern.kazaguruma': 'pinwheel · our four colors',
      'webring.title': 'yosegi webring',
      'webring.sub': 'Browse the individual sites and profiles of the collective.',
      'webring.visit': 'visit ↗',
      'webring.badges': '88×31 badges',
      'webring.prev': 'Previous site in the ring',
      'webring.next': 'Next site in the ring',
      'webring.random': 'random',
      'webring.copy': 'copy 88×31 html',
      'webring.copied': 'copied!',
      'stage.join': 'join pieces',
      'stage.split': 'split pieces',
      'devlog.title': 'developer logs',
      'devlog.sub': 'Short notes from what we build and change on the site.',
      'devlog.archive': 'archive',
      'devlog.read': 'open',
      'fox.aria': 'Kitsune mascot. Click to animate.',
      'catalogue.title': 'projects',
      'catalogue.all': 'view all projects',
      'catalogue.featured': 'FEATURED',
      'catalogue.mystery': 'coming soon',
      'workshop.title': 'workshop & creations',
      'workshop.sub': 'Beyond repositories: web tools, visual experiments, and multidisciplinary ideas.',
      'workshop.filterLabel': 'Filter creations by category',
      'cat.all': 'all',
      'cat.software': 'software',
      'cat.web': 'web',
      'cat.art': 'art',
      'cat.experiments': 'experiments',
      'now.title': '/now',
      'now.sub': 'What each piece of Yoseware is focused on right now',
      'webring.neighbors': 'neighbors',
      'members.title': 'members',
      'members.hint': 'Hover a member to highlight their recent repositories.',
      'member.noGithub': 'local profile',
      'recents.title': 'recent repositories',
      'recents.hint': 'Latest pushes from the team.',
      'repo.noDesc': 'Hosted on GitHub.',
      'projects.title': 'projects by member',
      'collab.title': 'collaborative',
      'contacts.title': 'Contacts',
      'contact.instagram': 'Instagram',
      'contact.github': 'GitHub',
      'contact.email': 'Email',
      'contact.linkedin': 'LinkedIn',
      'contact.soon': 'coming soon',
      'project.back': 'Back to {name}',
      'error.data': 'Could not load data/members.json. Open the site through an HTTP server.'
    },
    pt: {
      'title.home': 'Yoseware',
      'title.members': 'Yoseware · Membros',
      'title.workshop': 'Yoseware · Oficina',
      'ui.skip': 'Ir para o conteúdo',
      'ui.theme': 'Tema de cores',
      'ui.lang': 'Idioma',
      'ui.menu': 'Menu',
      'ui.nav': 'Navegação principal',
      'ui.footerNav': 'Navegação do rodapé',
      'theme.light': 'Tema claro',
      'theme.dark': 'Tema escuro',
      'theme.yoseware': 'Tema Yoseware',
      'nav.home': 'início',
      'nav.about': 'sobre',
      'nav.projects': 'projetos',
      'nav.workshop': 'oficina',
      'nav.devlog': 'logs',
      'nav.members': 'membros',
      'nav.webring': 'webring',
      'nav.recents': 'recentes',
      'hero.sub': 'um coletivo independente do Brasil',
      'hero.cta.projects': 'ver projetos',
      'hero.cta.about': 'quem somos',
      'hero.cta.workshop': 'oficina & webring',
      'hub.title': 'explore a yoseware',
      'hub.more': 'abrir oficina →',
      'hub.members': 'as quatro peças',
      'hub.membersLink': 'conhecer os membros →',
      'hub.logsLink': 'ver todos os logs →',
      'hub.workshopCopy': 'Criações de várias áreas, experimentos visuais e o nosso webring ficam na Oficina.',
      'hub.workshopLink': 'entrar na oficina →',
      'about.title': 'quem é a Yoseware?',
      'about.p1': 'A Team Yoseware é um coletivo independente de software, fundado por estudantes brasileiros de <a href="https://www.google.com/search?q=Engenharia+de+Software" target="_blank" rel="noopener">Engenharia de Software</a> e de <a href="https://www.google.com/search?q=An%C3%A1lise+e+Desenvolvimento+de+Sistemas" target="_blank" rel="noopener">Análise e Desenvolvimento de Sistemas</a>.',
      'about.p2': 'Nosso nome vem da palavra japonesa Yose (união) e do Yosegi, uma técnica tradicional em que peças distintas se encaixam sem perder a própria identidade para formar uma única composição. Na prática, nosso coletivo funciona do mesmo jeito: reúne em um só lugar nossos portfólios pessoais e aplicações independentes, e também nos une para criar projetos colaborativos, melhorar experiências de usuário e crescer na indústria de tecnologia.',
      'meta.location': 'local',
      'meta.brazil': 'brasil',
      'meta.status': 'status',
      'meta.members': 'peças',
      'status.value': 'acordada',
      'sampler.label': 'Padrões tradicionais de yosegi',
      'pattern.asanoha': 'folha de cânhamo · crescimento',
      'pattern.kikko': 'casco de tartaruga · vida longa',
      'pattern.ichimatsu': 'xadrez · continuidade',
      'pattern.uroko': 'escamas · proteção',
      'pattern.yabane': 'penas de flecha · direção',
      'pattern.kazaguruma': 'cata-vento · nossas quatro cores',
      'webring.title': 'webring yosegi',
      'webring.sub': 'Navegue pelos perfis e sites individuais do coletivo.',
      'webring.visit': 'abrir ↗',
      'webring.badges': 'selos 88×31',
      'webring.prev': 'Site anterior do anel',
      'webring.next': 'Próximo site do anel',
      'webring.random': 'aleatório',
      'webring.copy': 'copiar html 88×31',
      'webring.copied': 'copiado!',
      'stage.join': 'encaixar peças',
      'stage.split': 'separar peças',
      'devlog.title': 'developer logs',
      'devlog.sub': 'Notas curtas sobre o que construímos e mudamos no site.',
      'devlog.archive': 'arquivo',
      'devlog.read': 'abrir',
      'fox.aria': 'Raposa mascote. Clique para animar.',
      'catalogue.title': 'projetos',
      'catalogue.all': 'ver todos os projetos',
      'catalogue.featured': 'DESTAQUE',
      'catalogue.mystery': 'em breve',
      'workshop.title': 'oficina & criações',
      'workshop.sub': 'Além de repositórios: ferramentas web, experimentos visuais e ideias multidisciplinares.',
      'workshop.filterLabel': 'Filtrar criações por categoria',
      'cat.all': 'todos',
      'cat.software': 'software',
      'cat.web': 'web',
      'cat.art': 'arte',
      'cat.experiments': 'experimentos',
      'now.title': '/agora',
      'now.sub': 'No que cada peça da Yoseware está focada neste momento',
      'webring.neighbors': 'vizinhos',
      'members.title': 'membros',
      'members.hint': 'Passe o mouse em um membro para destacar os repositórios dele.',
      'member.noGithub': 'perfil local',
      'recents.title': 'repositórios recentes',
      'recents.hint': 'Últimos pushes da equipe.',
      'repo.noDesc': 'Hospedado no GitHub.',
      'projects.title': 'projetos por membro',
      'collab.title': 'em conjunto',
      'contacts.title': 'Contatos',
      'contact.instagram': 'Instagram',
      'contact.github': 'GitHub',
      'contact.email': 'E-mail',
      'contact.linkedin': 'LinkedIn',
      'contact.soon': 'em breve',
      'project.back': 'Voltar para {name}',
      'error.data': 'Não foi possível carregar data/members.json. Abra o site por um servidor HTTP.'
    }
  };

  function detect() {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved && DICT[saved]) return saved;
    } catch {}
    return DEFAULT_LANG;
  }

  let lang = detect();

  function t(key, vars) {
    let text = DICT[lang][key] ?? DICT.en[key] ?? key;
    if (vars) Object.entries(vars).forEach(([name, value]) => { text = text.replaceAll(`{${name}}`, value); });
    return text;
  }

  function apply() {
    document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });
    document.querySelectorAll('[data-i18n-html]').forEach(node => { node.innerHTML = t(node.dataset.i18nHtml); });
    document.querySelectorAll('[data-i18n-attr]').forEach(node => {
      node.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, key] = pair.split(':').map(part => part.trim());
        if (attr && key) node.setAttribute(attr, t(key));
      });
    });
    const titleKey = document.body.dataset.i18nTitle;
    if (titleKey) document.title = t(titleKey);
    document.querySelectorAll('[data-lang-btn]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.langBtn === lang));
    });
  }

  function set(next) {
    if (!DICT[next] || next === lang) return;
    lang = next;
    try { localStorage.setItem(KEY, lang); } catch {}
    apply();
    document.dispatchEvent(new CustomEvent('yose:lang', { detail: lang }));
  }

  document.querySelectorAll('[data-lang-btn]').forEach(button => {
    button.addEventListener('click', () => set(button.dataset.langBtn));
  });

  window.YoseI18n = { t, set, apply, get lang() { return lang; } };
  apply();
})();
