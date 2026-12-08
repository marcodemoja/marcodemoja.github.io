# DM Solutions, sito statico

Pubblicato con GitHub Pages su https://marcodemoja.github.io/ (ramo `main`, cartella principale).
`googled5ad49fbcceb5882.html` è la verifica di Google Search Console: non cancellarlo.
`tools/build_static.py` è lo script che ha generato il sito dai mock-up approvati.

Sito in HTML statico, italiano e inglese, pronto da caricare su qualsiasi hosting statico.
Nessuna dipendenza esterna: Three.js e il font sono inclusi, nessun CDN, nessun cookie.

## Struttura

- `index.html`: sceglie la lingua (scelta fatta con il bottone IT/EN, poi lingua del browser, altrimenti inglese) e porta a `/it/` o `/en/`.
- `it/index.html`, `en/index.html`: le due pagine. I testi si modificano qui.
- `assets/css/site.css`, `assets/js/site.js`: stile e script condivisi dalle due lingue.
- `assets/js/three.min.js`: Three.js r128 (licenza MIT in `three.LICENSE.txt`).
- `assets/fonts/`: Atkinson Hyperlegible Next 400/600/800 (licenza OFL in `OFL.txt`).
- `assets/img/`: screenshot del portfolio e `og.jpg` (anteprima per i social, 1200x630).
- `it/dove-serve-ai/`, `en/where-ai-helps/`, `assets/audit/`, `assets/css/audit-site.css`, `assets/js/audit-sky.js`: la demo "Dove serve l'AI?" (pagine, flusso, mappa 3D, testi, look della landing). È tutta del sito e si modifica qui. Il servizio (repository flowchart-generator) è solo l'API; l'indirizzo è in `assets/audit/config.js`.
- Dopo ogni modifica alla demo: `python3 tools/audit_version.py`. Aggiorna il numero di versione dei file CSS e JS nelle due pagine, così i browser scaricano subito quelli nuovi invece di usare la copia in cache.
- `tests/audit/`: i test della demo. `page-shared.json` è la copia del contratto del servizio (`contract/page-shared.json` in flowchart-generator): testi in comune con il rapporto, colori dei ruoli, quote di controllo. Quando il servizio lo cambia, ricopiarlo qui e sistemare quello che i test segnalano.
- `404.html`, `robots.txt`, `favicon.svg`.

## Pubblicare

Qualsiasi hosting statico va bene. Il più semplice: Cloudflare Pages o Netlify, trascinando la cartella
(o collegando un repository GitHub). Su GitHub Pages serve un repository pubblico, o un piano a pagamento.

## Quando c'è il dominio

Oggi canonical, hreflang, `og:url`, `og:image` e `sitemap.xml` puntano a https://marcodemoja.github.io.
Con il nuovo dominio vanno rigenerati con `SITE_URL=https://www.tuodominio.it` (e aggiunto il file `CNAME`).
Poi registrare il dominio in Google Search Console e inviare la sitemap.

## Test della demo

    node --test tests/audit/*.js

Serve Node 22 e, per `smoke.spec.js`, Playwright con Chromium. La CI (`.github/workflows/audit-tests.yml`) esegue i test senza browser: contratto, scena e mappa.
