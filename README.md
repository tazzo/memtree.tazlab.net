# memtree.tazlab.net

Public documentation and presentation website for [memtree.md](https://github.com/tazzo/memtree.md) — a plain Markdown, Git, and pure Bash memory vault standard for humans and AI agents.

Inspired by the editorial clarity and filing-cabinet philosophy of [Johnny.Decimal](https://johnnydecimal.com/) by **Johnny Noble**, and deployed following the same static `nginx:stable-alpine` + GitHub Actions + Flux K3s pattern as `ambrogio.tazlab.net`.

## Repository Layout

```text
memtree.tazlab.net/
├── .github/workflows/publish.yml   # Offline check + Docker Hub build & push
├── Dockerfile                      # nginx:stable-alpine serving site/
├── verify-site.sh                  # Offline link, asset, and markup checks
└── site/
    ├── index.html                  # Home, interactive demo explorer, credit
    ├── system.html                 # 3-level model, multi-agent memory, comparison
    ├── setup.html                  # Install, init/adopt, .memtree.conf reference
    ├── faq.html                    # Frequently asked questions, credits & license
    ├── styles.css                  # Warm light default + dark mode design system
    ├── app.js                      # Theme toggle, copy buttons, interactive demo vault
    ├── favicon.svg                 # Minimal 3-level tree mark
    └── robots.txt
```

## Local Check & Preview

```bash
sh verify-site.sh
python3 -m http.server 8080 --directory site
```

## Deployment

Pushing to `main` runs `verify-site.sh` and publishes:
- `tazzo/tazlab-memtree-site:latest`
- `tazzo/tazlab-memtree-site:memtree-site-<run_number>-<sha>`

Flux CD in `tazzo/tazlab-k8s` updates the `memtree-site` deployment on K3s, fronted by Caddy on `tazlab-cloud` at `https://memtree.tazlab.net`.

## Credits

- **Johnny Noble** — creator of [Johnny.Decimal](https://johnnydecimal.com/), whose filing-cabinet metaphor, shallow hierarchy, and index-first thinking inspired `memtree.md`.
- **tazzo** — author of [memtree.md](https://github.com/tazzo/memtree.md) and this site.

## License

[MIT](LICENSE)
