# Scheda dati — Segnale

## 1. Entità
Il modello dei dati del programma e dei luoghi comprende due entità relazionali su **Supabase** (PostgreSQL): **Sede** (`sedi`) ed **Evento** (`eventi`). (Le notizie nella Home continuano a essere caricate dalla scheda `notizie` del foglio Google pubblicato in CSV).

## 2. Campi, tipi ed esempi

### Sede (tabella `sedi` su Supabase)
- `id`: numero intero (`int8`) — identificativo univoco della sede (es. `1`)
- `nome`: testo (`text`) — denominazione della sede nel festival (es. `"Officina Nord — Sede centrale"`)
- `luogo`: testo (`text`) — nome reale del luogo ospitante (es. `"Sede centrale"`)
- `indirizzo`: testo (`text`) — indirizzo fisico a Torino (es. `"Corso Duca degli Abruzzi 24, Torino"`)
- `immagine`: testo (`text`) — percorso relativo della fotografia della sede (es. `"assets/luoghi/sede-centrale.jpg"`)
- `immagine_alt`: testo (`text`) — testo alternativo descrittivo della fotografia
- `latitudine`: numero decimale (`float8`) — coordinata geografica di latitudine (es. `45.0628`)
- `longitudine`: numero decimale (`float8`) — coordinata geografica di longitudine (es. `7.6624`)

### Evento (tabella `eventi` su Supabase)
- `id`: numero intero (`int8`) — identificativo univoco dell'evento (es. `1`)
- `titolo`: testo (`text`) — titolo dell'appuntamento (es. `"Lettere in movimento"`)
- `data`: testo (`text`) — data dell'evento in formato ISO `AAAA-MM-GG` (es. `"2026-06-12"`)
- `orario`: testo (`text`) — ora di inizio in formato `HH:MM` (es. `"10:00"`)
- `categoria`: testo (`text`) — tipologia di appuntamento (es. `"Incontro"`, `"Laboratorio"`, `"Mostra"`)
- `descrizione`: testo (`text`) — breve presentazione dell'evento
- `immagine`: testo (`text`) — percorso relativo dell'illustrazione associata (es. `"assets/lettere-in-movimento.svg"`)
- `immagine_alt`: testo (`text`) — testo alternativo descrittivo dell'immagine
- `sede_id`: numero intero (`int8`) — riferimento alla sede in cui si svolge l'evento (es. `1`)

## 3. Chiavi primarie
- In **Sede** (`sedi`), la chiave primaria è `id` (`int8`, univoco e stabile).
- In **Evento** (`eventi`), la chiave primaria è `id` (`int8`, univoco e stabile).

## 4. Relazione e vincoli
Una **Sede** può ospitare zero o più **Eventi**; ogni **Evento** si svolge in una sola **Sede**. Il collegamento è garantito a livello di database dal vincolo di chiave esterna `eventi_sede_id_fkey` su `eventi.sede_id` verso `sedi.id`, che impedisce l'inserimento di riferimenti a sedi inesistenti.

## 5. Sicurezza e permessi
Su entrambe le tabelle è attiva la **Row Level Security (RLS)** con una policy di sola lettura pubblica (`SELECT`, condizione `true`) e permesso `grant select` concesso al ruolo `anon`. Nessuna operazione di scrittura o modifica è consentita dal client web.

## 6. Chi aggiorna i dati e come
I dati risiedono nel database **Supabase**. Chi gestisce il sito modifica direttamente le righe delle tabelle `sedi` ed `eventi` dal **Table Editor** del pannello Supabase, senza dover modificare il codice né eseguire commit sulla repository Git.

## 7. Che cosa mostrano le pagine
- **`programma.html` (`programma.js`):** interroga le tabelle `eventi` e `sedi` tramite `supabase-js`, associa ogni evento alla rispettiva sede tramite `sede_id` e genera le schede del programma (mostrando «Sede da definire» in assenza di corrispondenza).
- **`info.html` (`luoghi.js`):** legge `sedi` ed `eventi` da Supabase e genera dinamicamente le slide della galleria Swiper, le schede delle sedi con il link alle indicazioni e l'elenco degli eventi ospitati, e i segnaposto sulla mappa interattiva Leaflet.

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        int8 id PK
        text nome
        text luogo
        text indirizzo
        text immagine
        text immagine_alt
        float8 latitudine
        float8 longitudine
    }
    EVENTO {
        int8 id PK
        text titolo
        text data
        text orario
        text categoria
        text descrizione
        text immagine
        text immagine_alt
        int8 sede_id FK
    }
```
