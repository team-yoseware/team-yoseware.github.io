# Members data

`members.json` controls the Members, Recents and Projects sections of `html/TailM.html`.
`js/members.js` reads it and fills the page. Add a member by adding one line; no HTML changes needed.

> The page uses `fetch`, so it must be served over HTTP (GitHub Pages, or
> `python3 -m http.server` inside `Yoseware/`). Opening the file directly will not work.

## Member fields

| Field | Meaning |
|---|---|
| `name` | Display name (used as image alt text). |
| `github` | GitHub username. Source of the photo and projects. |
| `avatar` | Optional plan A override: full URL, or `"provider:user"` (e.g. `"instagram:user"`, via unavatar.io). Default is the GitHub photo. |
| `photo` | Plan B: local file used if the online photo fails (see "Photos"). |
| `repos` | Pinned repo names, shown in this order. Ignores all filters below. |
| `exclude` | Repo names to hide. |
| `projects` | Max repos shown for this member. |
| `hidden` | `true` removes the member from the site. |

Global options (top of the file, overridable per member): `projectsPerMember`, `recentCount`,
`mode` (`"all"` or `"optin"`: only repos with the GitHub topic `yoseware`),
`includeForks`, `includeArchived`, `includeProfileRepo` (all `false` by default).

A repo owner can hide a repo directly on GitHub by adding the topic `yoseware-hide`.

## Home page

`html/Tail.html` loads the same script.

- **Mosaic:** shows the members' photos (same plan A / plan B rules as below). Clicking goes to the Members page.
- **Collaborative:** projects made together, configured in the `collaborative` block of `members.json`:

  ```json
  "collaborative": { "org": "team-yoseware", "repos": ["owner/repo"], "count": 4 }
  ```

  - `org`: GitHub organization. Its public repos are listed, with the same filters as members
    (`exclude`, `mode`, no forks/archived, topic `yoseware-hide`). The org's profile repo (`.github`
    style, same name as the org) is hidden.
  - `repos`: extra repos pinned as `"owner/repo"`. Works even before the organization exists.
  - `count`: how many to show (default 4).
  - **While `org` is empty and `repos` is empty, the whole Collaborative section and its menu link
    stay hidden.** They appear by themselves once something is configured.

## Photos: online first, local as plan B

Order tried for each member:

1. **Plan A, online photo.** GitHub by default (`github.com/<user>.png`, always the current photo),
   or whatever `avatar` points to (`"instagram:user"`, a URL).
2. **Plan B, local file.** The path in `photo`, e.g. `"photo": "img/members/breno.jpg"`
   (relative to `Yoseware/`). Used only if plan A fails to load.
3. **Last resort.** The neutral placeholder.

Why a plan B: photos from social networks are not fully reliable. The GitHub photo changes when the
person changes it, Instagram/WhatsApp have no public photo URL, and third-party links can expire
or be blocked. `img/members/placeholder.svg` is a neutral example (used by member 4).

```json
{ "name": "Breno", "github": "brenofsb", "photo": "img/members/breno.jpg" }
```

## Members with no projects

A member with no visible projects (no repos, only the profile repo, everything excluded, or the
GitHub request failed) has no block in the Projects section, and their photo in Members is not a
link. The member still appears in Members. When they get a public repo, it shows up by itself.

## Black images

Black squares come from two places:

1. **Placeholder.** `cdn.awsli.com.br/...jpg` (the temporary image used all over `Tail.html` and
   `TailM.html`) is itself black. It is also the fallback shown when a real image fails to load
   or the member has no GitHub account (member 4 right now).
2. **Rate limit.** Project previews come from `opengraph.githubassets.com`, which returns HTTP 429
   when requested too often (many reloads). The failed ones fall back to the black placeholder.
   They come back on their own after a few minutes. The GitHub API (repo list) also allows only
   60 requests/hour per IP; the list is cached in the browser for 1 hour.

Fix for good: replace the placeholder with a neutral image of your own and, for projects that
matter, use local photos instead of relying on live previews.
