const statoProgramma = document.getElementById('stato-programma');
const grigliaEventi = document.getElementById('griglia-eventi');

const URL_EVENTI_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vThOq6bTwwCuZQgiw9RIEbUrGALL7nR7BrVe9egGx7oxaQfliZcY56KxsOQ9x9isNV_HyrLmUonE73Q/pub?gid=886006701&single=true&output=csv';

const URL_SEDI_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vThOq6bTwwCuZQgiw9RIEbUrGALL7nR7BrVe9egGx7oxaQfliZcY56KxsOQ9x9isNV_HyrLmUonE73Q/pub?gid=0&single=true&output=csv';

function formattaData(dataIso) {
  const data = new Date(`${dataIso}T12:00:00`);
  if (Number.isNaN(data.getTime())) {
    return dataIso;
  }
  const testoData = data.toLocaleDateString('it-IT', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  return testoData.charAt(0).toUpperCase() + testoData.slice(1);
}

function creaSchedaEvento(evento, mappaSedi) {
  const articolo = document.createElement('article');
  articolo.className = 'event-card';

  const immagine = document.createElement('img');
  immagine.src = evento.immagine;
  immagine.alt = evento.immagine_alt;
  immagine.width = 900;
  immagine.height = 600;

  const corpo = document.createElement('div');
  corpo.className = 'event-body';

  const meta = document.createElement('p');
  meta.className = 'event-meta';
  meta.textContent = `${formattaData(evento.data)} · ${evento.orario} · ${evento.categoria}`;

  const titolo = document.createElement('h3');
  titolo.textContent = evento.titolo;

  const descrizione = document.createElement('p');
  descrizione.textContent = evento.descrizione;

  const luogo = document.createElement('p');
  luogo.className = 'event-place';
  const etichettaSede = document.createElement('strong');
  etichettaSede.textContent = 'Sede: ';
  const chiaveSede = String(evento.sede_id ?? '').trim();
  const nomeSede = mappaSedi.get(chiaveSede) || 'Sede da definire';
  luogo.append(etichettaSede, document.createTextNode(nomeSede));

  corpo.append(meta, titolo, descrizione, luogo);
  articolo.append(immagine, corpo);

  return articolo;
}

function analizzaCsv(testoCsv) {
  const risultato = Papa.parse(testoCsv, {
    header: true,
    skipEmptyLines: true,
  });

  if (risultato.errors && risultato.errors.length > 0 && risultato.data.length === 0) {
    throw new Error('Errore nella lettura del CSV');
  }

  return risultato.data;
}

async function caricaProgramma() {
  try {
    const [rispostaEventi, rispostaSedi] = await Promise.all([
      fetch(URL_EVENTI_CSV),
      fetch(URL_SEDI_CSV),
    ]);

    if (!rispostaEventi.ok || !rispostaSedi.ok) {
      throw new Error('Errore nel caricamento dei fogli CSV');
    }

    const [testoEventi, testoSedi] = await Promise.all([
      rispostaEventi.text(),
      rispostaSedi.text(),
    ]);

    const datiEventi = analizzaCsv(testoEventi).filter(
      (evento) => evento.titolo && evento.titolo.trim() !== ''
    );
    const datiSedi = analizzaCsv(testoSedi);

    if (datiEventi.length === 0) {
      grigliaEventi.innerHTML = '';
      statoProgramma.hidden = false;
      statoProgramma.textContent = 'Nessun evento in programma.';
      return;
    }

    const mappaSedi = new Map(
      datiSedi.map((sede) => [String(sede.id ?? '').trim(), sede.nome])
    );

    grigliaEventi.innerHTML = '';
    datiEventi.forEach((evento) => {
      grigliaEventi.appendChild(creaSchedaEvento(evento, mappaSedi));
    });

    statoProgramma.textContent = '';
    statoProgramma.hidden = true;
  } catch (errore) {
    grigliaEventi.innerHTML = '';
    statoProgramma.hidden = false;
    statoProgramma.textContent = 'Il programma non è disponibile.';
  }
}

caricaProgramma();
