/*
 * Team Yoseware - tradução EN/PT. O idioma inicial é o inglês; a escolha do visitante fica salva.
 * Para mudar o idioma inicial, troque DEFAULT_LANG abaixo.
 * Elaborado com auxílio de inteligência artificial (Claude, da Anthropic).
 *
 * No HTML:  data-i18n="chave" (texto) | data-i18n-html="chave" (HTML nosso) | data-i18n-attr="title:chave;aria-label:outra"
 * No JS:    YoseI18n.t('chave', { nome: 'valor' })   |   YoseI18n.pick('fox.hi', 4)  (sorteia fox.hi.1..4)
 */
(() => {
  const KEY = 'yose:lang';
  const DEFAULT_LANG = 'en';

  const DICT = {
    en: {
      'title.home': 'Team Yoseware',
      'title.members': 'Members · Team Yoseware',
      'ui.skip': 'Skip to content',
      'ui.theme': 'Color theme',
      'ui.lang': 'Language',
      'ui.menu': 'Menu',
      'ui.nav': 'Main navigation',
      'theme.light': 'Light',
      'theme.dark': 'Dark',
      'theme.yoseware': 'Yoseware',
      'logo.slot': 'Space reserved for the logo',
      'nav.home': 'Home',
      'nav.about': 'About',
      'nav.origin': 'The name',
      'nav.members': 'Members',
      'nav.collab': 'Together',
      'nav.recents': 'Recents',
      'nav.projects': 'Projects',
      'nav.contacts': 'Contacts',
      'hero.tagline': 'A software collective where every piece stays itself.',
      'hero.cta.team': 'Meet the team',
      'hero.cta.name': 'The story of the name',
      'fox.aria': 'Yoseware kitsune. Press to say hi.',
      'fox.chip.1': 'Who are you?',
      'fox.chip.2': 'What does Yoseware mean?',
      'fox.chip.3': "Who's on the team?",
      'fox.chip.4': 'Show me a trick',
      'fox.intro': "Hi! I'm the Yoseware kitsune.",
      'fox.a1.1': "I'm a kitsune, a fox spirit from Japanese folklore. I'm still growing my tails: six so far.",
      'fox.a1.2': 'A kitsune. In the old stories, the more tails a fox has, the wiser it is. Just saying.',
      'fox.a1.3': 'Team mascot, tail counter and professional hopper. In that order.',
      'fox.a2.1': 'Yose means union. Yosegi is Japanese wood marquetry, where many pieces form one pattern.',
      'fox.a2.2': 'Different pieces, one composition, and none of them loses its own identity. Try joining them below.',
      'fox.a3.1': '{names}. Everyone has their own color. Hover them in Members.',
      'fox.a3.2': "That's {names}. Open Members to see what they're building.",
      'fox.a4.1': 'Ta-da!',
      'fox.a4.2': 'Watch this!',
      'fox.a4.3': 'Six tails, zero tangles. Impressive, right?',
      'fox.hi.1': 'Hello! Nice to meet you.',
      'fox.hi.2': "You found me. Don't forget to say hi to the tails too.",
      'fox.hi.3': 'Yose! That means union.',
      'fox.hi.4': 'Need anything? Ask away.',
      'fox.idle.1': 'Psst. The pieces further down can join together.',
      'fox.idle.2': "There's a light theme too, if you're feeling brave.",
      'fox.idle.3': 'You can switch to Portuguese up there.',
      'fox.idle.4': 'I always look both ways. See?',
      'fox.idle.5': 'Scroll down. The story of my name is down there.',
      'fox.team.fallback': 'The team',
      'fox.and': 'and',
      'about.title': 'About us',
      'about.p1': 'Team Yoseware is an independent software collective founded by Brazilian <a href="https://www.google.com/search?q=Software+Engineering" target="_blank" rel="noopener">Software Engineering</a> and <a href="https://www.google.com/search?q=Systems+Analysis+and+Development" target="_blank" rel="noopener">Systems Analysis and Development</a> students.',
      'about.p2': 'Our name comes from the Japanese word Yose (union) and Yosegi, a traditional technique where distinct pieces come together without losing their own identity to form a single composition. In practice, our collective works the same way: it connects our personal portfolios and independent applications in one place, while also bringing us together to build collaborative projects, improve user experiences, and grow in the tech industry.',
      'origin.title': 'The story of the name',
      'origin.lead': 'Yose, Yosegi and ware: three ideas that fit in one name.',
      'origin.yose': 'To bring together. The idea of union that names the collective.',
      'origin.yosegi': 'A Japanese marquetry technique where wood pieces of different colors fit into a single pattern. Each piece stays itself.',
      'origin.ware': 'From software: what the team builds, from personal portfolios to joint projects.',
      'stage.aria': 'Four foxes that join together like yosegi pieces',
      'stage.join': 'Bring the pieces together',
      'stage.split': 'Pull them apart',
      'stage.apart': 'Four pieces, four colors. Hover or click a fox.',
      'stage.joined': 'Together they form one pattern, and none loses its color.',
      'stage.piece': '{name} is the {color} piece. Click to see a jump.',
      'stage.hop': '{name} jumped!',
      'color.blue': 'blue',
      'color.green': 'green',
      'color.yellow': 'yellow',
      'color.purple': 'purple',
      'members.title': 'Members',
      'members.hint': "Hover a member to light up their projects in Recents. Click to jump to their section.",
      'members.cta': "See everyone's projects",
      'recents.title': 'Recents',
      'recents.hint': "The team's latest repositories. The color shows whose each one is.",
      'projects.title': 'Projects',
      'collab.title': 'Together',
      'collab.hint': 'Projects we build together.',
      'contacts.title': 'Contacts',
      'contact.instagram': 'Instagram',
      'contact.github': 'GitHub',
      'contact.email': 'Email',
      'contact.linkedin': 'LinkedIn',
      'contact.soon': 'coming soon',
      'project.back': 'Back to {name}',
      'error.data': "Couldn't load the team data. Open the site through an HTTP server (see the README).",
      'footer.rights': '©2026 Team Yoseware. All rights reserved.',
      'footer.ai': 'This website was built with the help of artificial intelligence (Claude, by Anthropic).'
    },
    pt: {
      'title.home': 'Team Yoseware',
      'title.members': 'Membros · Team Yoseware',
      'ui.skip': 'Ir para o conteúdo',
      'ui.theme': 'Tema de cores',
      'ui.lang': 'Idioma',
      'ui.menu': 'Menu',
      'ui.nav': 'Navegação principal',
      'theme.light': 'Claro',
      'theme.dark': 'Escuro',
      'theme.yoseware': 'Yoseware',
      'logo.slot': 'Espaço reservado para a logo',
      'nav.home': 'Início',
      'nav.about': 'Sobre',
      'nav.origin': 'O nome',
      'nav.members': 'Membros',
      'nav.collab': 'Em conjunto',
      'nav.recents': 'Recentes',
      'nav.projects': 'Projetos',
      'nav.contacts': 'Contatos',
      'hero.tagline': 'Um coletivo de software em que cada peça continua sendo ela mesma.',
      'hero.cta.team': 'Conheça a equipe',
      'hero.cta.name': 'A história do nome',
      'fox.aria': 'Kitsune da Yoseware. Clique para dar oi.',
      'fox.chip.1': 'Quem é você?',
      'fox.chip.2': 'O que significa Yoseware?',
      'fox.chip.3': 'Quem está na equipe?',
      'fox.chip.4': 'Faça uma gracinha',
      'fox.intro': 'Oi! Eu sou a kitsune da Yoseware.',
      'fox.a1.1': 'Sou uma kitsune, um espírito de raposa do folclore japonês. Ainda estou deixando as caudas crescerem: seis até agora.',
      'fox.a1.2': 'Uma kitsune. Nas histórias antigas, quanto mais caudas, mais sábia é a raposa. Só comentando.',
      'fox.a1.3': 'Mascote da equipe, contadora de caudas e pulista profissional. Nessa ordem.',
      'fox.a2.1': 'Yose quer dizer união. Yosegi é a marchetaria japonesa, em que muitas peças formam um só desenho.',
      'fox.a2.2': 'Peças diferentes, uma só composição, e nenhuma perde a própria identidade. Tente juntá-las lá embaixo.',
      'fox.a3.1': '{names}. Cada um tem a própria cor. Passe o mouse neles em Membros.',
      'fox.a3.2': 'São {names}. Abra Membros para ver o que estão construindo.',
      'fox.a4.1': 'Tcharam!',
      'fox.a4.2': 'Olha só!',
      'fox.a4.3': 'Seis caudas e nenhum nó. Impressionante, né?',
      'fox.hi.1': 'Olá! Prazer em te conhecer.',
      'fox.hi.2': 'Você me achou. Não esqueça de dar oi para as caudas também.',
      'fox.hi.3': 'Yose! Quer dizer união.',
      'fox.hi.4': 'Precisa de algo? Pode perguntar.',
      'fox.idle.1': 'Psiu. As peças mais abaixo podem se juntar.',
      'fox.idle.2': 'Também existe um tema claro, se você for corajoso.',
      'fox.idle.3': 'Você pode trocar para inglês lá em cima.',
      'fox.idle.4': 'Eu sempre olho para os dois lados. Viu?',
      'fox.idle.5': 'Role a página. A história do meu nome está lá embaixo.',
      'fox.team.fallback': 'A equipe',
      'fox.and': 'e',
      'about.title': 'Quem somos',
      'about.p1': 'A Team Yoseware é um coletivo independente de software, fundado por estudantes brasileiros de <a href="https://www.google.com/search?q=Engenharia+de+Software" target="_blank" rel="noopener">Engenharia de Software</a> e de <a href="https://www.google.com/search?q=An%C3%A1lise+e+Desenvolvimento+de+Sistemas" target="_blank" rel="noopener">Análise e Desenvolvimento de Sistemas</a>.',
      'about.p2': 'Nosso nome vem da palavra japonesa Yose (união) e do Yosegi, uma técnica tradicional em que peças distintas se encaixam sem perder a própria identidade para formar uma única composição. Na prática, nosso coletivo funciona do mesmo jeito: reúne em um só lugar nossos portfólios pessoais e aplicações independentes, e também nos une para criar projetos colaborativos, melhorar experiências de usuário e crescer na indústria de tecnologia.',
      'origin.title': 'A história do nome',
      'origin.lead': 'Yose, Yosegi e ware: três ideias que cabem em um nome.',
      'origin.yose': 'Reunir, aproximar. É a ideia de união que dá nome ao coletivo.',
      'origin.yosegi': 'Técnica japonesa de marchetaria em que peças de madeira de cores diferentes se encaixam em um só desenho. Cada peça continua sendo ela mesma.',
      'origin.ware': 'Do inglês software: o que a equipe constrói, de portfólios pessoais a projetos em conjunto.',
      'stage.aria': 'Quatro raposas que se juntam como peças de yosegi',
      'stage.join': 'Unir as peças',
      'stage.split': 'Separar de novo',
      'stage.apart': 'Quatro peças, quatro cores. Passe o mouse ou clique em uma raposa.',
      'stage.joined': 'Juntas, formam um só desenho, e nenhuma perde a cor.',
      'stage.piece': '{name} é a peça {color}. Clique para ver um pulo.',
      'stage.hop': '{name} pulou!',
      'color.blue': 'azul',
      'color.green': 'verde',
      'color.yellow': 'amarela',
      'color.purple': 'roxa',
      'members.title': 'Membros',
      'members.hint': 'Passe o mouse em um membro para destacar os projetos dele em Recentes. Clique para ir à seção dele.',
      'members.cta': 'Ver os projetos de cada um',
      'recents.title': 'Recentes',
      'recents.hint': 'Os repositórios mais recentes da equipe. A cor mostra de quem é cada um.',
      'projects.title': 'Projetos',
      'collab.title': 'Em conjunto',
      'collab.hint': 'Projetos que fazemos juntos.',
      'contacts.title': 'Contatos',
      'contact.instagram': 'Instagram',
      'contact.github': 'GitHub',
      'contact.email': 'E-mail',
      'contact.linkedin': 'LinkedIn',
      'contact.soon': 'em breve',
      'project.back': 'Voltar para {name}',
      'error.data': 'Não foi possível carregar os dados da equipe. Abra o site por um servidor HTTP (veja o README).',
      'footer.rights': '©2026 Team Yoseware. Todos os direitos reservados.',
      'footer.ai': 'Este site foi elaborado com o auxílio de inteligência artificial (Claude, da Anthropic).'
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

  // Sorteia uma variação: pick('fox.hi', 4) escolhe entre fox.hi.1 ... fox.hi.4 (evita repetir a última).
  const last = {};
  function pick(prefix, count, vars) {
    let n;
    do { n = 1 + Math.floor(Math.random() * count); } while (count > 1 && n === last[prefix]);
    last[prefix] = n;
    return t(`${prefix}.${n}`, vars);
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

  window.YoseI18n = { t, pick, set, apply, get lang() { return lang; } };
  apply();
})();
