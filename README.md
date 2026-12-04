# karchertapijtreinigerhuren.nl

Statische Nederlandstalige verhuurwebsite voor een Kärcher tapijtreiniger.

## Bestanden

- `index.html` — pagina-inhoud en reserveringsmodule.
- `style.css` — responsive vormgeving.
- `script.js` — reserveringslogica en WhatsApp-aanvraag.

## Netlify deploy

Netlify bouwt de website met `npm run build` en publiceert `dist`. Het reserveringsformulier controleert alleen de verplichte invoervelden en haalt geen adresgegevens op. Postcode, huisnummer en eventuele toevoeging worden rechtstreeks in het WhatsApp-bericht opgenomen.

Bezorgkosten en rijafstanden worden niet automatisch berekend. Eventuele bezorgkosten worden na de reserveringsaanvraag afgestemd.

## Zelf invullen voor publicatie

- Vul `whatsappNumber` in `script.js` met je nummer inclusief landcode, alleen cijfers (bijvoorbeeld `31612345678`).
- Controleer of `https://karchertapijtreinigerhuren.nl/` de juiste canonical URL is.
