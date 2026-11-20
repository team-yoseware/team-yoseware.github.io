# Dados dos membros

O `members.json` controla as seções Members, Recents e Projects do `html/TailM.html`.
O `js/members.js` lê esse arquivo e preenche a página. Para adicionar um membro, basta
adicionar uma linha no JSON; não precisa mexer no HTML.

> A página usa `fetch`, então precisa ser aberta por um servidor HTTP (GitHub Pages, ou
> `python3 -m http.server` dentro de `Yoseware/`). Abrir o arquivo direto no navegador não funciona.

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

O `html/Tail.html` carrega o mesmo script.

- **Mosaico:** mostra as fotos dos membros (mesmas regras de plano A / plano B). Clicar leva para a página Members.
- **Collaborative:** projetos feitos em conjunto, configurados no bloco `collaborative` do `members.json`:

  ```json
  "collaborative": { "org": "team-yoseware", "repos": ["dono/repo"], "count": 4 }
  ```

  - `org`: organização do GitHub. Os repositórios públicos dela são listados, com os mesmos filtros
    dos membros (`exclude`, `mode`, sem forks e arquivados, topic `yoseware-hide`). O repositório de
    perfil da organização (mesmo nome dela) fica escondido.
  - `repos`: repositórios extras fixados como `"dono/repo"`. Funciona mesmo antes de a organização existir.
  - `count`: quantos mostrar (padrão 4).
  - **Enquanto `org` e `repos` estiverem vazios, a seção Collaborative inteira e o link dela no menu
    ficam escondidos.** Eles aparecem sozinhos quando algo for configurado.

## Fotos: online primeiro, local como plano B

Ordem tentada para cada membro:

1. **Plano A, foto online.** GitHub por padrão (`github.com/<usuario>.png`, sempre a foto atual),
   ou o que o `avatar` indicar (`"instagram:usuario"`, uma URL).
2. **Plano B, arquivo local.** O caminho em `photo`, ex.: `"photo": "img/members/breno.jpg"`
   (relativo a `Yoseware/`). Usado só se o plano A não carregar.
3. **Último recurso.** O placeholder neutro.

Por que ter plano B: fotos de redes sociais não são totalmente confiáveis. A foto do GitHub muda
quando a pessoa troca, Instagram e WhatsApp não têm URL pública de foto, e links de terceiros podem
expirar ou ser bloqueados. O `img/members/placeholder.svg` é um exemplo neutro (usado pelo membro 4).

```json
{ "name": "Breno", "github": "brenofsb", "photo": "img/members/breno.jpg" }
```

## Membros sem projetos

Um membro sem projetos visíveis (sem repositórios, só o repositório de perfil, tudo excluído, ou a
requisição ao GitHub falhou) não tem bloco na seção Projects, e a foto dele em Members deixa de ser
link. O membro continua aparecendo em Members. Quando ele criar um repositório público, o bloco
aparece sozinho.

## Imagens pretas

Os quadrados pretos vêm de dois lugares:

1. **Placeholder.** A imagem `cdn.awsli.com.br/...jpg` (a imagem temporária usada em todo o
   `Tail.html` e `TailM.html`) é preta. Ela também é o fallback quando uma imagem real não carrega
   ou o membro não tem conta no GitHub (hoje, o membro 4).
2. **Limite de requisições.** Os previews dos projetos vêm do `opengraph.githubassets.com`, que
   responde HTTP 429 quando é chamado demais (muitos recarregamentos). As que falham caem no
   placeholder preto e voltam sozinhas depois de alguns minutos. A API do GitHub (lista de
   repositórios) também permite só 60 requisições por hora por IP; a lista fica em cache no
   navegador por 1 hora.

Solução definitiva: trocar o placeholder por uma imagem neutra de vocês e, nos projetos que
importam, usar fotos locais em vez de depender de previews ao vivo.
