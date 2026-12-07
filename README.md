# SkogsSvenska

SkogsSvenska on Next.js-, TypeScript- ja Tailwind CSS -sovellus ruotsin B1–B2-arki- ja työelämäsanaston opiskeluun. Mukana on 500 itsenäisesti koottua sanaa ja ilmausta 20 aihealueesta: 350 B1-tasolle ja 150 B2-tasolle merkittyä. Tasomerkinnät ovat suuntaa-antavia. Sanat opiskellaan 25 sanan pakkoina: käännä kortit, tee pakan testi ja läpäise se vähintään 80 prosentin tuloksella avataksesi seuraavan pakan.

Sanasto on sovellukseen erikseen koottu eikä se ole poimittu Reflex-kirjasta tai käyttäjän PDF:stä. JSON-tiedosto sisältää ruotsin ilmauksen, suomennoksen, tason ja aiheen. Harjoittelun edistyminen tallentuu selaimen localStorageen eikä synkronoidu laitteiden tai selainten välillä.

## Vaatimukset

- Node.js 20.9 tai uudempi
- npm

## Asennus ja käynnistys

```bash
npm install
npm run dev
```

Avaa [http://localhost:3000](http://localhost:3000). Tuotantokäännöksen voi tarkistaa komennolla:

```bash
npm run build
```

## Sanaston rakenne

Sanat ovat tiedostossa `data/studyWords.json`:

```json
[
  {
    "id": 1,
    "swedish": "ett exempel",
    "finnish": "esimerkki",
    "level": "B1",
    "category": "Työ",
    "exampleSwedish": "Vi behöver hitta ett gemensamt arbetssätt.",
    "exampleFinnish": "Meidän täytyy löytää yhteinen työskentelytapa.",
    "sentenceSwedish": "Vi behöver kunna uttrycket ”ett arbetssätt” i arbetslivet.",
    "sentenceFinnish": "Työelämässä on hyödyllistä osata ilmaus ”työskentelytapa”."
  }
]
```

`sentenceSwedish` ja `sentenceFinnish` ovat lauseharjoittelun esimerkki ja sen suomennos. Niissä ruotsinkielinen harjoiteltava sana esiintyy täsmälleen sanaston mukaisessa muodossa. `exampleSwedish` ja `exampleFinnish` ovat kortilla näytettäviä lisäesimerkkejä. Pakat ja sananumerot muodostuvat tiedoston järjestyksen perusteella: ensimmäiset 25 sanaa ovat pakka 1, seuraavat 25 pakka 2 jne. Viimeisessä pakassa voi olla alle 25 sanaa.

## Eteneminen ja kertaus

- Jokainen sana pitää kääntää ennen kuin pakan testi avautuu.
- Testissä kysytään pakan jokainen sana. Vastausvaihtoehdot muodostetaan sanastosta.
- Väärin vastatut sanat lisätään vaikeiden sanojen kertaukseen. Kertauksessa sana poistuu listalta vasta kolmen peräkkäisen oikean muistista annetun vastauksen ja onnistuneen kirjoitustehtävän jälkeen.
- Sanan voi merkitä tai poistaa vaikeista sanoista suoraan opiskelukortilta.
- Vaikeiden sanojen kertauksessa vastataan ensin muistista ja näytetään vastaus vasta sen jälkeen. Kolmen peräkkäisen oikean vastauksen jälkeen ruotsin sana kirjoitetaan itse. Substantiivissa myös en/ett-artikkelin ja verbissä att-muodon on oltava mukana. Kirjainkoko ja ylimääräiset välilyönnit sallitaan; å, ä ja ö pitää kirjoittaa oikein.
- Väärä vastaus tai kirjoitus nollaa onnistumisputken ja palauttaa sanan kertausjonon loppuun.
- Vaikean sanan voi lisätä kertausnäkymästä myöhempään lauseharjoitteluun. Harjoituksessa sana kirjoitetaan itse ja muu lause järjestetään napauttamalla sanalaattoja.
- Lauseharjoittelussa voi avata sanasta kirjain kerrallaan vihjeen. Seuraava kirjain avautuu, kun aiemmat vihjekirjaimet on kirjoitettu oikein. Tarvittaessa koko sanan voi paljastaa.
- Tallennetut lauseharjoittelusanat, vaikeat sanat, kertausputket, testitulokset, nähdyt sanat ja läpäistyt pakat tallentuvat selaimen localStorageen.
- Testitulokset, nähdyt sanat, läpäistyt pakat ja vaikeat sanat tallentuvat selaimen localStorageen.
- Tallennus on selain- ja laitekohtainen. Selaimen tietojen tyhjentäminen poistaa myös edistymisen.

## GitHub Pages

Projektissa on GitHub Actions -työnkulku staattisen sivun julkaisuun. Varmista repositoryn **Settings → Pages → Build and deployment → Source** -kohdasta, että lähteeksi on valittu **GitHub Actions**. Onnistunut push `main`-haaraan käynnistää julkaisun automaattisesti. Jos repositoryn nimi ei ole `skogssvenska`, tarkista myös `next.config.ts`-tiedoston `basePath` ennen julkaisua.

Sivusto on julkisesti saatavilla, kun se julkaistaan. Älä lisää repositoryyn salasanoja, yksityisiä henkilötietoja tai aineistoa, jonka julkaisemiseen sinulla ei ole oikeutta.

## Myöhempi laajentaminen

Sanasto on JSON-tiedostossa ja tallennusrajapinta omassa hookissaan. Myöhemmin paikallisen tiedoston tai localStoragen voi korvata palvelulla, kuten Supabasella, kun sovellukseen lisätään palvelinpuolen datakerros ja käyttäjätilit.
