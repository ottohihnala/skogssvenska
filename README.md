# SkogsSvenska

Käytännön ruotsia arkeen ja maa- ja metsätalouden ammattilaisille. Sovellus on Next.js-, TypeScript- ja Tailwind CSS -pohjainen, ja sen 140 sanan ja lauseen sisältö luetaan paikallisista JSON-tiedostoista. Tietokantaa tai kirjautumista ei tarvita.

Sanasto etenee kolmella kielitasolla (A2, B1 ja B2) ja kattaa yleiskielen, metsä- ja maatalouden sekä vakuutukset. Käyttäjä voi hakea sanoja suomeksi tai ruotsiksi, rajata kortit aiheittain tai kielitason mukaan, valita itselleen uusia sanoja harjoituslistalle ja harjoitella valitsemiaan sanoja sanatestissä.

## Vaatimukset

- Node.js 20.9 tai uudempi
- npm

## Asennus ja käynnistys

```bash
cd "$HOME/Oton vibekoodit/skogssvenska"
npm install
npm run dev
```

Avaa [http://localhost:3000](http://localhost:3000). Tuotantoversion voi tarkistaa komennoilla:

```bash
npm run build
npm start
```

## Sisällön muokkaaminen

- Oppimiskortit: `data/cards.json`
- A2–B2-sanasto: `data/vocabulary.json`
- Kategoriat: `data/categories.json`
- Tietotyypit: `types/learning-card.ts`
- Henkilökohtaisen harjoituslistan tallennus selaimeen: `hooks/use-study-list.ts`

Oppimiskortit sisältävät suomenkielisen lauseen, ruotsinnoksen, ääntämisohjeen ja esimerkkilauseen. Erilliset sanastokortit sisältävät sanan, ruotsinnoksen ja ääntämisohjeen. Kortin `category`-kenttä kertoo aihealueen ja `level`-kenttä kielitason.

Lisää lausekortti `data/cards.json`-tiedostoon uutena korttina ja anna sille yksilöllinen `id`, kategoria, kielitaso, aihe, suomenkielinen lause, ruotsinnos, ääntämisohje ja halutessasi esimerkki. Yksittäiset sanat lisätään `data/vocabulary.json`-tiedostoon oman tasonsa ja kategoriansa ryhmään. Sanastesti käyttää kortteja ja sanoja automaattisesti.

## Sanastesti

Oppimiskortista voi lisätä sanan omalle harjoituslistalle tai poistaa sen listalta. Lista tallennetaan selaimen paikalliseen tallennustilaan, joten se säilyy sivun sulkemisen jälkeen samalla selaimella ja laitteella.

Etusivun sanastesti arpoo enintään kymmenen kysymystä valituista aiheista ja kielitasoista. Aiheeksi voi valita myös omat harjoiteltavat sanat. Valitse suomenkielistä sanaa tai lausetta vastaava ruotsinkielinen vaihtoehto; saat palautteen heti ja tuloksen kierroksen lopuksi. Ääntämisohjeet näytetään vastauksen jälkeen. Testitulosta ei tallenneta.

## Julkaiseminen GitHub Pagesilla maksutta

GitHub Pages julkaisee staattisen sivun maksutta GitHub Free -tilillä, kun repository on julkinen. Sivusto on julkisesti avattavissa linkillä, vaikka käyttäisit sitä vain itse. Älä lisää sovellukseen salasanoja tai yksityisiä henkilötietoja.

Jos olet jo luonut tyhjän GitHub-repositoryn nimellä `skogssvenska`, aseta etäosoite ensimmäisellä kerralla ja lähetä projektin tiedostot:

```bash
cd "$HOME/Oton vibekoodit/skogssvenska"
git add .
git commit -m "Build SkogsSvenska MVP"
git branch -M main
git remote add origin https://github.com/KAYTTAJANIMI/skogssvenska.git
git push -u origin main
```

Korvaa `KAYTTAJANIMI` omalla GitHub-käyttäjänimelläsi. Jos etäosoite on jo määritetty, älä aja `git remote add` -komentoa uudelleen. Myöhemmissä päivityksissä riittävät komennot `git add .`, `git commit -m "Kuvaus muutoksesta"` ja `git push`.

Ota julkaisu käyttöön GitHubissa:

1. Avaa repositoryn **Settings → Pages**.
2. Valitse **Build and deployment → Source → GitHub Actions**.
3. Odota, että repositoryn **Actions**-välilehdellä *Deploy SkogsSvenska to GitHub Pages* -työnkulku valmistuu.
4. Avaa osoite `https://KAYTTAJANIMI.github.io/skogssvenska/`.

Jokainen onnistunut push `main`-haaraan rakentaa ja julkaisee uuden version automaattisesti. Staattinen vienti sopii sovelluksen nykyisiin ominaisuuksiin; se ei käytä Next.js-palvelimen reittejä tai tietokantaa.

Kaikki sisältö on mukana repositoryssa JSON-tiedostoina, joten ympäristömuuttujia tai tietokantaa ei tarvita. GitHub Pages -version omat harjoituslistat tallentuvat edelleen vain kyseisen selaimen paikalliseen tallennustilaan.

## Laajennettavuus

`data/` toimii tarkoituksella erillään käyttöliittymästä. Kun sovellus siirtyy Supabaseen, lisää sisältöä lukeva data-kerros, jonka kautta käyttöliittymä saa saman `LearningCard`-tietotyypin mukaiset kortit. Nykyisiä komponentteja tai näkymiä ei tällöin tarvitse sitoa suoraan tietokannan toteutukseen.
