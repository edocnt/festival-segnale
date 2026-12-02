# Scheda dati — Segnale

## 1. Entità
Il modello dei dati del programma comprende due entità: **Sede** ed **Evento**. (Il foglio di calcolo include inoltre una scheda di servizio `notizie` che importa dal feed RSS di ANSA Piemonte i campi `titolo`, `link` e `data` per la sezione nella Home).

## 2. Campi, tipi ed esempi

### Sede (scheda `sedi` del foglio Google)
- `id`: testo (valore numerico) — identificativo univoco della sede (es. `"1"`)
- `nome`: testo — denominazione della sede nel festival (es. `"Officina Nord — Sede centrale"`)
- `indirizzo`: testo — indirizzo fisico a Torino (es. `"Corso Duca degli Abruzzi 24, Torino"`)

### Evento (scheda `eventi` del foglio Google)
- `id`: testo (valore numerico) — identificativo univoco dell'evento (es. `"1"`)
- `titolo`: testo — titolo dell'appuntamento (es. `"Lettere in movimento"`)
- `data`: testo — data dell'evento in formato ISO `AAAA-MM-GG` (es. `"2026-06-12"`)
- `orario`: testo — ora di inizio in formato `HH:MM` (es. `"10:00"`)
- `categoria`: testo — tipologia di appuntamento (es. `"Incontro"`, `"Laboratorio"`, `"Mostra"`)
- `descrizione`: testo — breve presentazione dell'evento
- `immagine`: testo — percorso relativo dell'illustrazione associata (es. `"assets/lettere-in-movimento.svg"`)
- `immagine_alt`: testo — testo alternativo descrittivo dell'immagine
- `sede_id`: testo (valore numerico) — riferimento alla sede in cui si svolge l'evento (es. `"1"`)

## 3. Chiavi primarie
- In **Sede**, la chiave primaria è `id` (univoco nell'entità e stabile).
- In **Evento**, la chiave primaria è `id` (univoco nell'entità e stabile).

## 4. Relazione
Una **Sede** può ospitare zero o più **Eventi**; ogni **Evento** si svolge in una sola **Sede**. Il collegamento avviene tramite la chiave esterna `Evento.sede_id` che fa riferimento a `Sede.id`.

## 5. Quantità
I dati attuali contengono **6 eventi** (scheda `eventi`) distribuiti su **3 sedi** (scheda `sedi`).

## 6. Chi aggiorna i dati e come
I dati si trovano in un **foglio di calcolo Google** pubblicato sul web in formato CSV. Chi gestisce il sito modifica direttamente le righe delle schede `eventi` e `sedi` sul foglio Google, senza dover modificare il codice o eseguire nuovi commit sulla repository Git (in `dati/` restano i file JSON come copia di archivio).

## 7. Che cosa mostra la pagina
La pagina `programma.html` scarica tramite `fetch` gli indirizzi CSV pubblicati delle schede `eventi` e `sedi`, li analizza con la libreria **Papa Parse**, collega ogni evento alla rispettiva sede incrociando `Evento.sede_id` con `Sede.id` e genera dinamicamente le sei schede degli appuntamenti (mostrando «Sede da definire» se `sede_id` non trova corrispondenza).

## Schema Evento–Sede

```mermaid
erDiagram
    SEDE ||--o{ EVENTO : ospita
    SEDE {
        string id
        string nome
        string indirizzo
    }
    EVENTO {
        string id
        string titolo
        string data
        string orario
        string categoria
        string descrizione
        string immagine
        string immagine_alt
        string sede_id
    }
```
