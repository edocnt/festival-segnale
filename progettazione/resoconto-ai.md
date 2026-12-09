# Resoconto del lavoro con l'AI

## Sessione 1 - 18 novembre 2026
- **Completamento dei JSON (`dati/sedi.json` e `dati/eventi.json`):** chiesto di completare le 3 sedi e i 6 eventi partendo dai record di esempio nello ZIP e dai contenuti del sito. Usati entrambi i file verificando che gli `id` originali (`1` e `4`) e i collegamenti tramite `sede_id` restassero invariati.
- **Scheda dati e diagramma Mermaid (`dati/SCHEMA.md`):** chiesti i 7 punti descrittivi e lo schema `erDiagram`. Scartati dei marcatori di citazione incollati per errore nella prima bozza e chiuso correttamente il blocco `mermaid`, verificando la resa grafica.
- **Programma generato dai dati (`programma.html`, `programma.js`, `style.css`):** chiesta la generazione delle schede tramite `fetch` con gestione dei quattro stati (caricamento, successo, elenco vuoto, errore) e fallback «Sede da definire». Aggiornata anche la media query mobile in `style.css` per mantenere l'header compatto su schermo stretto.
- **Meteo a Torino adesso (`info.html` e `meteo.js`):** chiesta l'integrazione dell'API pubblica Open-Meteo coerente con la grafica del sito, mostrando temperatura, vento, orario di rilevazione e link alla licenza CC BY 4.0.
- **Verifiche e problemi risolti:** testati tutti gli stati con Live Preview e DevTools (`Network` con stato `200`, `[]`, file rinominato, `temperatura_2m` al posto di `temperature_2m`). Durante il test sulla sede inesistente avevo modificato per errore `"id": 99` invece di `"sede_id": 99`: individuato il campo corretto in `dati/eventi.json`, verificata la comparsa di «Sede da definire» e ripristinato il valore originale.

## Sessione 2 — 1 dicembre 2026
- **Foglio di calcolo Google e pubblicazione CSV:** create le schede `sedi` ed `eventi` impostando il formato testo normale per conservare date ISO e orari, quindi pubblicate entrambe sul web in formato CSV.
- **Programma da Google Sheets (`programma.html`, `programma.js`):** integrata la libreria Papa Parse da CDN e sostituito il caricamento dei JSON locali con gli indirizzi CSV pubblicati, gestendo gli ID come stringhe.
- **Sezione facoltativa Notizie da Torino (`index.html`, `notizie.js`, `style.css`):** creata la scheda `notizie` con `CHOOSECOLS` e `IMPORTFEED` dal feed RSS di ANSA Piemonte (con attivatore orario Apps Script), pubblicata in CSV e collegata alla Home con formattazione della data in italiano, citazione della fonte e gestione isolata dell'errore.
- **Documentazione e verifiche (`dati/SCHEMA.md`):** aggiornata la scheda dati indicando il foglio Google pubblicato come sorgente e verificati tutti i casi di errore e aggiornamento su Live Preview e GitHub Pages.

## Sessione 3 — 9 dicembre 2026
- **Database relazionale su Supabase:** creato il progetto su Supabase, importate le tabelle `sedi` (con i campi estesi `luogo`, `immagine`, `immagine_alt`, `latitudine`, `longitudine`) ed `eventi` con chiavi primarie `int8`, vincolo di chiave esterna `eventi.sede_id -> sedi.id`, policy RLS di sola lettura (`SELECT`) e permessi `grant select` per `anon`.
- **Programma da Supabase (`programma.html`, `programma.js`):** sostituita la libreria Papa Parse con `@supabase/supabase-js` da CDN e collegato il caricamento delle schede alle tabelle `eventi` e `sedi`.
- **Info e luoghi dinamici e mappa Leaflet (`info.html`, `luoghi.js`, `style.css`):** generati dai dati di Supabase sia la galleria Swiper (inizializzata dopo il caricamento delle immagini), sia le schede delle sedi con l'elenco degli eventi ospitati, sia la mappa interattiva Leaflet con segnaposto e popup.
- **Documentazione e verifiche (`dati/SCHEMA.md`):** aggiornata la scheda dati al modello relazionale su Supabase e verificati modifica live, vincolo di chiave esterna, rimozione policy RLS, errore API key e pubblicazione su GitHub Pages.

