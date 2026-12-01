# karchertapijtreinigerhuren.nl

Statische Nederlandstalige verhuurwebsite voor een Kärcher tapijtreiniger.

## Bestanden

- `index.html` — pagina-inhoud en reserveringsmodule.
- `style.css` — responsive vormgeving.
- `script.js` — reserveringslogica, adrescontrole en WhatsApp-aanvraag.
- `netlify/functions/address-lookup.mjs` — beveiligde adresopvraag bij PDOK.

## Netlify deploy

Netlify bouwt de website met `npm run build`, publiceert `dist` en herschrijft `/api/address-lookup` naar de Netlify Function.

De Function gebruikt de PDOK Locatieserver om postcode, huisnummer en eventuele toevoeging te controleren en de officiële straatnaam en woonplaats op te halen. Hiervoor is geen API-sleutel nodig. De browser vraagt de Function pas op nadat postcode en huisnummer zijn ingevuld; de Function controleert de PDOK-respons voordat adresgegevens worden teruggestuurd.

Bezorgkosten en rijafstanden worden niet automatisch berekend. Eventuele bezorgkosten worden na de reserveringsaanvraag afgestemd.

## Zelf invullen voor publicatie

- Vul `whatsappNumber` in `script.js` met je nummer inclusief landcode, alleen cijfers (bijvoorbeeld `31612345678`).
- Controleer of `https://karchertapijtreinigerhuren.nl/` de juiste canonical URL is.
