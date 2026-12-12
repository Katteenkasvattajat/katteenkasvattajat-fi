# Katteenkasvattajat

Staattinen sivusto osoitteeseen [katteenkasvattajat.fi](https://katteenkasvattajat.fi). Julkaisu tapahtuu Netlifyyn. Julkaisuhakemisto on repositorion juuri.

## Sivut

- `/` etusivu
- `/palvelut/` palvelut
- `/palvelut/tarjousseuranta/` tarjousseuranta
- `/palvelut/vanhojen-liidien-aktivointi/` vanhojen liidien aktivointi
- `/palvelut/rakennusalan-markkinointi/` rakennusalan markkinointi
- `/meista/` yritys
- `/kartoitus/` maksuton kartoitus ja lomake
- `/kiitos/` kiitos (noindex, ei sitemapissa)
- `/tietosuoja/` tietosuojaseloste ja evästeet
- `/404.html`

## Paikallinen esikatselu

```bash
python3 -m http.server 8080
```

Avaa `http://localhost:8080/`.

## Netlify

- Lomake `kartoitus` käyttää Netlify Formsia. Ota lomakkeiden tunnistus käyttöön Netlifyn käyttöliittymässä ja julkaise uudelleen, jotta lähetykset tallentuvat.
- Ohjaa lomakeilmoitukset osoitteeseen `henri@katteenkasvattajat.fi`.
- Deploy preview- ja branch-deploy -konteksteissa `scripts/prepare-headers.js` lisää `X-Robots-Tag: noindex`. Tuotantoon sitä ei lisätä.
- Älä muuta sähköpostin DNS-tietueita (MX, SPF, DKIM, DMARC), kun domain liitetään.

## Julkaisua odottavat tiedot

Näitä ei ole keksitty sivulle:

- Y-tunnus lisätään yrityksen rekisteröinnin yhteydessä
- Puhelinnumero lisätään julkaisun yhteydessä

Slogan: Enemmän kauppaa. Parempaa katetta. Kartoitus: 15 minuuttia, maksuton, puhelimessa tai videolla. Ajan voi valita myös kalenterista: https://api.leadconnectorhq.com/widget/bookings/katteenkasvattajat-maksuton-kartoitus Kohderyhmä: remontti-, rakennus- ja talotekniikkayritykset koko Suomessa (esimerkiksi LVI, sähkö, kattotyöt, maalaus, purku ja remontit).

Logo on v3 B1 (K ja kultainen kasvunuoli). Otsikkopalkissa on sloganiton vaakamerkki (`logo-v3-b1-header-vaalea.svg` vaalealla, `logo-v3-b1-header-tumma.svg` tummalla). Alatunnisteessa on tumma vaakamerkki sloganilla (`logo-v3-b1-tumma.svg`). Favicon on `logo-v3-b1-ikoni.svg` ja `logo-v3-b1-ikoni.png`.
