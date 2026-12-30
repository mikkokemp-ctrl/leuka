# Vetoloki 2.0

Suomenkielinen lisäpainoleuanvedon harjoituspäiväkirja ja makroseuranta. Ohjelmassa on 18 viikkoa ja kaksi kilpailua. Julkaisuvalmis sovellus löytyy tiedostosta `index.html`.
Kaikki sovelluksen tarvitsemat tyylit, kuvakkeet, ruokatiedot ja koodi ovat tässä yhdessä tiedostossa.

## Päivitä nykyinen GitHub-sivusi

1. Jos olet jo kirjannut treenejä, lataa varmuuskopio vanhan sivun Kehitys-välilehdeltä.
2. Avaa repositorion ensimmäinen tiedostonäkymä **Code**. Valitse **Add file → Upload files**. Siirrä sinne pelkkä purettu `index.html`. Vanhoja kansioita ei tarvitse poistaa.
3. Vahvista muutos valitsemalla **Commit changes**. Kun GitHub Pages julkaisee tiedoston samasta osoitteesta, avaa sivu aiemmin käyttämässäsi selaimessa.
4. Jos et ole vielä ottanut GitHub Pagesia käyttöön, avaa **Settings → Pages → Build and deployment**. Valitse **Deploy from a branch**, **main** ja **/ (root)**. Tallenna muuttuneet asetukset. Juuritaso tarkoittaa repositorion ensimmäistä tiedostonäkymää.

[GitHubin julkaisuohje](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Kuormituskartta

**Päiväkirja** ja **Ohjelma** näyttävät samat 18 viikkoa ja 54 harjoitusta. Valitse ruutu avataksesi treenin. Vihreän sävy kertoo päivän raskaimman suunnitellun sarjan tehon. Kultaiset ruudut ovat kilpailuja. Väritys kuvaa suunnitelmaa, ja ruudun merkki kertoo kirjauksesta. Toteutuneet sarjat näet päiväkirjasta.

## Makrot

1. Avaa **Makrot**, tarkista päivä ja kirjoita esimerkiksi *puolikas kurkku, 200g lohta, 3 perunaa ja 1 dl kauramaitoa*. Voit erottaa ruoat myös rivinvaihdolla.
2. Valitse **Tunnista ruoat**. Tarkista jokainen ruoka, valmistustapa ja grammamäärä. *Puolikas kurkku* tuottaa oletuksena 150 g. *Lohta* tarkoittaa raakaa kasvatettua lohta. Voit kirjoittaa esimerkiksi *uunilohta* tai vaihtaa ruoan hausta.
3. Korjaa arviot tarvittaessa. Valitse puuttuva ruoka hausta, tee siitä oma tuote tai poista ylimääräinen rivi. Keskeneräinen rivi estää tallentamisen. Valitse **Tallenna ateria**.
4. Muokkaa tai kopioi aiempia kirjauksia. Valitse halutessasi **Aseta tavoitteet** ja syötä haluamasi päivätavoitteet. Viikkokaavion mittariksi käy energia, proteiini, hiilihydraatit tai rasva. Päiväkeskiarvoon sisältyvät kirjatut päivät. 12 viikon värikartta kertoo aterioiden määrän.

Tekstin tunnistus ja laskenta toimivat laitteella ilman ulkoista palvelua tai API-avainta. Sanasto tunnistaa yleisiä taivutusmuotoja. Kaikkia vapaita kuvauksia se ei tunne. Hae muita tuotteita **Hae ruokia** -toiminnolla. Jos tiedät valmiin aterian ravintoarvot, **Syötä makrot** ohittaa tunnistuksen. Jos jätät energian tyhjäksi, arvio perustuu proteiinin ja hiilihydraattien neljään sekä rasvan yhdeksään kilokaloriin grammassa.

### Annokset ja omat reseptit

- Grammamäärä on tarkin lähtötieto. Kappaleet, desilitrat, kouralliset ja lautaselliset ovat arvioita. Jos ruoan tilavuuspainoa ei ole, oletuksena on 100 g/dl. Pähkinäkourallisen oletus on 30 g.
- Valitse **Oma ruoka** ja anna pakkauksen tiedot sataa grammaa kohti. Valitse **Uusi resepti**, jos haluat jakaa ainekset useaksi annokseksi. Voit myös tallentaa aterian samalla reseptiksi. Jatkossa voit kirjoittaa oman ruoan nimen ja määrän suoraan tekstikenttään.
- Kirjaus *omenainen fetasalaatti iso lautasellinen* ehdottaa 375 gramman malliannosta. Avaa **Näytä ainekset** ja tarkista salaattipohja, feta, omena ja kastike. **Näytä mallireseptit → Muokkaa mallia** tallentaa omat annosmäärät tulevia kirjauksia varten.
- Mallissa *proteiinismoothie x2* tarkoittaa yhteensä noin 5 dl. Yhdessä noin 2,5 dl:n annoksessa on 30 g puhdasta heraproteiinia sekä arvioitu määrä jogurttia, banaania, marjoja ja vettä. Jogurtin ja muiden ainesten proteiini lasketaan mukaan erikseen. Vaihda halutessasi hera pakkauksen mukaiseen omaan tuotteeseen ja anna käyttämäsi jauheen grammamäärä.

### Ruokatietojen siirto

**Lataa makrot** vie ruokapäivät, omat ruoat, reseptit ja päivätavoitteet JSON-tiedostoon. Valitse toisessa selaimessa tai yksityisessä Vetolokissa **Tuo makrot**. Tarkista ennen vahvistamista, mitkä päivät, tavoitteet ja tuotteet korvataan. Myös aiemmat ruokapäiväkirjat voi tuoda. Kehitys-välilehden koko varmuuskopio sisältää treenit ja makrot.

### Aineisto

Ravintoarvojen lähde on Terveyden ja hyvinvoinnin laitoksen [Fineli®, julkaisu 20](https://fineli.fi/fineli/fi/avoin-data) ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.fi)). [Vitaminer-jakelusta](https://github.com/0xLariM/vitaminer-datapacks) on poimittu 4 232 suomenkielistä elintarviketta, joilla on sekä energia- että makroravintoarvot. Aineistossa on valikoituja annosmittoja ja kahden desimaalin tarkkuuteen pyöristetyt arvot sataa grammaa kohti. Sanasto, osa annosarvioista ja mallireseptit on lisätty Vetolokia varten.

## Prosentit ja kokonaismassa

- Viikon maksimilisäpaino yhden toiston vedossa on 100 %. Tavoite on tämä lisäpaino kerrottuna sarjan tehoprosentilla ja pyöristettynä asetuksissa valittuun painoväliin.
- Kun maksimilisäpaino on +55 kg, 80 % tarkoittaa +44 kg. Toteutunut +40 kg on 72,7 % viikon maksimista. Ilman lisäpainoa tehty veto merkitään 0 kg.
- Aamupaino vaikuttaa ainoastaan kokonaismassan seurantaan. Esimerkiksi 80 kg:n aamupainolla +44 kg:n vedon kokonaismassa on 124 kg. Aamupainon noustessa 85 kiloon saman vedon kokonaismassa on 129 kg, ja teho pysyy 80 prosentissa.
- Ohjelman prosentit on sovitettu aiempien tavoitekilojen perusteella. Aiemmista kirjauksista säilyvät kilot, toistot ja muistiinpanot. Vanhan tavoitteen teho lasketaan tallennetusta tavoitelisäpainosta ja silloisesta maksimilisäpainosta.
- Kirjaa uusi viikon maksimi erikseen, kun sinulla on siihen peruste. Viikon paras onnistunut veto näkyy omana tietonaan.

## Ensimmäinen käyttö ja tietojen siirto

- Vaihda esimerkkipainot kohdasta **Asetukset**. Toinen vaihtoehto on tuoda omat tiedot aiemmasta Vetolokista.
- Lataa aiemmassa versiossa **Kehitys → Lataa varmuuskopio**. Avaa julkaistu GitHub Pages -versio ja valitse **Kehitys → Palauta varmuuskopio**. Valitse lataamasi JSON-tiedosto. Tarkista tiedot ennen vahvistamista. Palautus korvaa saman sivuston nykyiset selaintiedot.
- Kirjaa aamupaino viikon tiedoista. Oletuspäivä on maanantai. Voit antaa viikolle oman maksimilisäpainon. Muussa tapauksessa sovellus käyttää jakson lähtöarvoa.
- Kirjaa sarjojen todelliset lisäpainot ja toistot ja paina **Tallenna treeni**. Hylätty veto on 0 toistoa. Kisapäivinä on kolme yritystä. Onnistuneen tuloksen voi ottaa käyttöön seuraavan jakson maksimina.

## Tietosuoja

GitHub Pages -versio tallentaa kirjaukset käyttämäsi selaimen paikalliseen tallennustilaan. Tallennus on selain- ja osoitekohtainen. Laite tai selain ei synkronoi tietoja toisen laitteen, GitHubin tai yksityisen Vetolokin kanssa. Samassa selainprofiilissa sivun avaava henkilö voi nähdä kirjaukset. Älä käytä jaettua selainprofiilia. Saman verkkotunnuksen muut sivut voivat päästä saman alkuperän selaintietoihin. Käytä luotettavaa omaa sivustoa.

Lataa JSON-varmuuskopio säännöllisesti, erityisesti ennen laitteen vaihtoa tai selaimen tietojen tyhjentämistä. Säilytä varmuuskopiot ja CSV-viennit yksityisesti repositorion ulkopuolella. CSV on tarkoitettu taulukkolaskentaan. JSON on palautettava varmuuskopio. Tallentamattomat luonnokset eivät sisälly varmuuskopioon.

## Kilpailukausi 2027

| Ajankohta | Ohjelma |
| --- | --- |
| 4.1.–13.2. | Voima, viimeistely ja SM-kilpailu Helsingissä 13.2. |
| 15.–21.2. | Palautuminen |
| 22.2.–21.3. | Perusvoimaa ja nousujohteisia ykkösiä |
| 27.3. | Jakson raskain harjoitusveto 87,5 %, jos lämmittely on sujuva |
| 3.4. | Varman avauspainon kokeilu 82 % |
| 5.4. ja 7.4. | 2 × 2 / 36 % ja 2 × 1 / 24 % |
| 8.–9.4. | Lepo leuanvedosta |
| 10.4. | Suomen Cup, M40, Hämeenlinna |
| 12.4.–9.5. | Palautuminen ja perusvoima |

Ohjelma on suunniteltu terveelle, kokeneelle harjoittelijalle. Säädä työpainot päivän kunnon mukaan. [Kilpailukalenteri](https://www.slry.fi/kilpailukalenteri/) · [Taustaa voimaharjoittelun keventämisestä](https://pmc.ncbi.nlm.nih.gov/articles/PMC7552788/)

## Kehittäjälle

Muokattavat lähteet löytyvät kansiosta `src`. Harjoitukset, päivämäärät ja laskenta ovat tiedostossa `src/plan.ts`. Selainversio käyttää Reactia, Lucidea, Zodia ja esbuildia. Rakentamiseen ja testeihin sopii Node.js 24.

```sh
npm ci
npm test
npm run build
```

Julkaisuun riittää rakentamisen tuottama uusi `index.html`. Kolmansien osapuolten lisenssit löytyvät tiedostosta `THIRD_PARTY_NOTICES.txt` ja HTML-tiedoston sisältä.
