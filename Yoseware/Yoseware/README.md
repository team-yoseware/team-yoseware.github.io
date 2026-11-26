# Team Yoseware - site

> Este site foi elaborado com o auxílio de inteligência artificial (Claude, da Anthropic).
> A nota também aparece no rodapé das páginas e em comentário no HTML.

## Estrutura

```
Yoseware/
  html/Tail.html     Home (hero com a kitsune, sobre, origem do nome, membros, em conjunto, contatos)
  html/TailM.html    Members (membros, recentes, projetos, contatos)
  css/Tail.css       estilos e os 3 temas
  js/i18n.js         tradução EN/PT (todos os textos e falas da raposa)
  js/theme.js        temas Dark (padrão), Light e Yoseware
  js/sprites.js      raposa kitsune em pixel art e padrão yosegi, gerados por código
  js/members.js      dados do GitHub, recentes, projetos, contatos
  js/ui.js           raposa (animações e falas), palco do yosegi, menu, cursor, logo
  data/members.json  membros e configurações
  img/members/       fotos locais (plano B)
  img/logo/          coloque aqui logo.svg
```

> A página usa `fetch`, então precisa ser aberta por um servidor HTTP (GitHub Pages, ou
> `python3 -m http.server` dentro de `Yoseware/` e abrir `/html/Tail.html`).

## Visual

- Só a raposa é 8bit. O resto usa Instrument Serif (títulos) e Hanken Grotesk (texto), via Google Fonts.
- Temas: **Dark** (padrão ao entrar), **Light** e **Yoseware** (gradiente com a paleta da equipe).
  A escolha fica salva. Para mudar o padrão: `'dark'` no script do `<head>` e em `js/theme.js`.
- Idioma inicial: **inglês** (`DEFAULT_LANG` em `js/i18n.js`); PT disponível no seletor.
- As cores dos membros (`--m1..--m4`, topo do CSS) servem para identificar cada membro
  (foto, recentes, projetos, peças do yosegi): azul, verde, amarelo e roxo. A ordem no JSON define a cor.

## A raposa

- Desenhada por código em `js/sprites.js`. O número e o formato das caudas ficam em `TAILS` (hoje 6).
- Animações: pular, olhar para os lados, acenar, mexer as orelhas, piscar e falar (a boca abre).
- Fala dinâmica: perguntas rápidas sob a raposa, respostas sorteadas entre variações, comentários
  espontâneos quando o visitante fica parado. Todos os textos estão em `js/i18n.js` (`fox.*`).
- A cor da raposa da marca ainda não foi decidida: use as variáveis `--fb`, `--fq`, `--fs` e
  `--flame` (chama das caudas) em `.fox`, no `Tail.css`.

## Logo

A logo provisória é a cabeça da raposa. Salve a definitiva em `img/logo/logo.svg`: ela substitui o
ícone sozinha no cabeçalho.

## Contatos

Preencha o bloco `contacts` do `members.json` (`instagram`, `github`, `email`, `linkedin`).
Enquanto um campo estiver vazio, o link aparece apagado ("em breve").

## Campos de cada membro

| Campo | Significado |
|---|---|
| `name` | Nome de exibição (usado como texto alternativo da imagem). |
| `github` | Usuário do GitHub. É a fonte da foto e dos projetos. |
| `avatar` | Opcional. Troca o plano A da foto: URL completa ou `"rede:usuario"` (ex.: `"instagram:usuario"`, via unavatar.io). O padrão é a foto do GitHub. |
| `photo` | Plano B: arquivo local usado se a foto online falhar (veja "Fotos"). |
| `repos` | Nomes de repositórios fixados, mostrados nessa ordem. Ignora todos os filtros abaixo. |
| `exclude` | Nomes de repositórios para esconder. |
| `projects` | Máximo de repositórios mostrados para este membro. |
| `hidden` | `true` tira o membro do site. |

Opções globais (no topo do arquivo, podem ser sobrescritas por membro): `projectsPerMember`,
`recentCount`, `mode` (`"all"` ou `"optin"`: só repositórios com o topic `yoseware` no GitHub),
`includeForks`, `includeArchived`, `includeProfileRepo` (todas `false` por padrão).

O dono de um repositório pode escondê-lo direto no GitHub, adicionando o topic `yoseware-hide`.

## Página Home

O `html/Tail.html` carrega os mesmos scripts.

- **Mosaico de membros:** fotos (mesmas regras de plano A / plano B). Clicar leva para a página Members.
- **Em conjunto (Collaborative):** configurado no bloco `collaborative` do `members.json`:

  ```json
  "collaborative": { "org": "team-yoseware", "repos": ["dono/repo"], "count": 4 }
  ```

  Enquanto `org` e `repos` estiverem vazios, a seção e o link dela no menu ficam escondidos.

## Fotos: online primeiro, local como plano B

1. **Plano A:** foto online (GitHub por padrão, `github.com/<usuario>.png`, ou o que `avatar` indicar).
2. **Plano B:** arquivo local em `photo`, ex.: `"photo": "img/members/breno.jpg"`.
3. **Último recurso:** o kitsune 8bit na cor do membro (não há mais quadrado preto).

## Membros sem projetos

Um membro sem projetos visíveis (sem repositórios, só o repositório de perfil, tudo excluído, ou a
requisição ao GitHub falhou) não tem bloco na seção Projects, e a foto dele em Members deixa de ser
link. O membro continua aparecendo em Members. Quando ele criar um repositório público, o bloco
aparece sozinho.

## Imagens de projetos

Os previews vêm do `opengraph.githubassets.com`, que pode responder HTTP 429 se for chamado demais.
Quando falha, o cartão mostra um quadriculado na cor do membro com o nome do repositório, e a
imagem volta sozinha depois de alguns minutos. A API do GitHub permite 60 requisições por hora
por IP; a lista fica em cache no navegador por 1 hora.
