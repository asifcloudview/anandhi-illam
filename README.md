# Anandhi Illam – Open-Source Web Apps

Free, non-commercial, open-source web apps for everyone: **46 calculators** (home, car, personal and gold loans, EMI, SIP, FD, PPF, GST, percentages, purchase decisions…) and a **free GST billing app** with A4 PDF, Excel, WhatsApp share and UPI QR in 11 Indian languages.

Everything runs in your browser. Nothing you type is stored by the site.

- **Live site:** https://anandhiillam.netlify.app/
- **Licence:** [Apache License 2.0](LICENSE)
- **Code of Conduct:** [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- **Contributing:** [CONTRIBUTING.md](CONTRIBUTING.md)

## Project structure

| Path | What it is |
| --- | --- |
| `tools-data.js` | All calculator maths and definitions (pure JavaScript, no DOM) |
| `tools-ui.js`, `nav.js`, `script.js` | Calculator interface, search/filters, shared scripts |
| `billing.js`, `billing.css`, `i18n.js` | Billing app and its 11-language translations |
| `style.css` | Design system (light and dark themes) |
| `scripts/build.py` | Generates the HTML pages, sitemap and SEO files |
| `calculators/<id>/index.html` | One generated page per calculator |

## Run locally

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

## Regenerate the pages

Requires Python 3, Pillow and Node.js.

```bash
python3 scripts/build.py --domain https://anandhiillam.netlify.app --repo https://github.com/YOUR-GITHUB-USERNAME/anandhi-illam
```

## Hosting

This site is powered by [Netlify](https://www.netlify.com). It is a static site: publish directory `.` and no build command (see `netlify.toml`).

## Support

Using the tools is free. Optional donations: https://buymeacoffee.com/mindsurf11n11

## Licence

Licensed under the Apache License, Version 2.0. See [LICENSE](LICENSE) and [NOTICE](NOTICE).
