# Helena Miton — personal academic website

A static, dependency-free site. No build step, no Jekyll, no Node: GitHub Pages serves the files as they are (`.nojekyll` tells it not to process them).

```
index.html                     the single page (about, news, publications, teaching, media)
css/style.css                  look and layout (Farro font, warm grey, dashed rules)
js/main.js                     renders the two JSON files below
data/publications.json         edit to add papers: {"ref": "markdown", "links": [...]}
data/news.json                 edit to add news, grouped by year
data/readings.json             suggested readings behind the intro sentences ("match" = part of a title in publications.json)
img/                           portrait, line icons, favicon, link-preview image (social-preview.jpg)
robots.txt, sitemap.xml        for search engines (update lastmod after big changes)
```

In the JSON, `**bold**` marks your name, `*italic*` marks the journal, and `[text](url)` makes a link.
The `<head>` of `index.html` holds the search description and a JSON-LD block about you; update it if your position or profiles change.

## Preview locally

```bash
python3 -m http.server 8000
```

Open <http://localhost:8000>. (Use a server, not a double-click: the JSON is loaded with `fetch`.)

## Publish on GitHub

1. Create a repository named `<your-github-username>.github.io` and push this folder to its `main` branch.
2. **Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`**.
3. The site appears at `https://<your-github-username>.github.io` within a minute or two.
