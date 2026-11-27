# Team Yoseware

> 🦊 **Coletivo independente** formado por estudantes brasileiros de Engenharia de Software e Análise e Desenvolvimento de Sistemas.

O nome une **Yose** (*união*), **Yosegi** (*marchetaria japonesa em que peças distintas se encaixam mantendo a própria identidade*) e **ware** (*software*). O site segue essa ideia tanto no visual quanto na arquitetura: cada integrante preserva sua cor e produção, e cada página tem um estilo próprio dentro do mesmo conjunto.

---

## Estrutura do repositório

```text
Team-Yoseware/
├── index.html                    # Home (diorama, sobre + amostrador Yosegi, projetos e hub)
├── members.html                  # Membros (estilo galeria, recentes e projetos por autor)
├── workshop.html                 # Oficina (estilo zine, criações filtráveis, webring e devlog)
├── data/
│   ├── members.json              # Configuração geral, toggles de seções, contatos e membros
│   ├── works.json                # Criações exibidas na Oficina (software, web, arte, experimentos)
│   └── devlog.json               # Entradas do developer log (EN / PT)
├── assets/
│   ├── css/
│   │   └── styles.css            # Estilos, os 3 temas e variações visuais das 3 páginas
│   ├── js/
│   │   ├── i18n.js               # Traduções EN / PT
│   │   ├── theme.js              # Alternância de temas (dark / light / yoseware)
│   │   ├── sprites.js            # Mascote kitsune e padrões tradicionais Yosegi em SVG
│   │   ├── members.js            # Carregamento de members.json, GitHub API e catálogo
│   │   ├── webring.js            # Spotlight do webring, vizinhos e selos 88x31
│   │   ├── webring-embed.js      # Widget autônomo para embutir em portfólios individuais
│   │   └── ui.js                 # Parallax, amostrador Yosegi, filtro da oficina, devlog e toggles
│   └── img/
│       ├── hero-diorama.jpg      # Ilustração pixel art da entrada
│       ├── yoseware-88x31.svg    # Selo oficial 88x31 para hotlink
│       ├── logo/logo.svg         # Favicon da raposa
│       └── members/              # Fotos locais (plano B / membros sem GitHub)
└── README.md
```

---

## Como rodar localmente

Como o site lê arquivos JSON via `fetch`, abra usando um servidor HTTP simples na raiz do projeto:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

---

## Como personalizar ou desativar seções (`data/members.json`)

No topo de `data/members.json`, o bloco `"sections"` permite ligar ou desligar seções sem mexer em HTML ou CSS:

```json
"sections": {
  "about": true,
  "catalogue": true,
  "workshop": true,
  "now": false,
  "webring": true,
  "devlog": true
}
```

### Campos de cada membro

| Campo | Descrição |
|---|---|
| `name` | Nome exibido no site. |
| `github` | Usuário do GitHub (opcional). Se ficar vazio (`""`), o membro aparece normalmente como perfil local sem buscar repositórios. |
| `site` | Link principal do membro no webring (se vazio, usa o GitHub quando houver). |
| `role` / `bio` / `now` | Campos opcionais (string ou `{ "pt": "...", "en": "..." }`). Quando vazios, não são exibidos. |
| `interests` | Lista opcional de tags (ex.: `["web", "arte"]`). |
| `avatar` / `photo` | Foto online alternativa ou arquivo local em `assets/img/members/`. |
| `repos` / `exclude` / `projects` / `hidden` | Controle fino de quais repositórios aparecem no catálogo. |

### Outros arquivos fáceis de editar

* **`data/works.json`:** adiciona ou remove itens da Oficina (`category`: `"software"`, `"web"`, `"art"` ou `"experiments"`).
* **`data/devlog.json`:** adiciona novas notas no Developer Log (a primeira entrada da lista abre em destaque).
* **`webring.neighbors` (em `members.json`):** adicione `{ "name": "...", "url": "...", "badge": "..." }` para incluir selos `88×31` de sites amigos.
* **Widget do Webring em sites pessoais:**
  ```html
  <div data-yoseware-ring data-member="SeuUsuario"></div>
  <script src="https://team-yoseware.github.io/assets/js/webring-embed.js" defer></script>
  ```

---

## Referências e créditos

* Desenvolvido pelos integrantes da **Team Yoseware**.
* A estrutura inicial, o sistema base de temas e partes do protótipo contaram com auxílio de inteligência artificial, posteriormente reestruturados e adaptados para refletir a identidade do coletivo.
