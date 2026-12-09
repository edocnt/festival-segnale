const statoSedi = document.getElementById('stato-sedi');
const galleriaSedi = document.getElementById('galleria-sedi');
const slidesSedi = document.getElementById('slides-sedi');
const grigliaSedi = document.getElementById('griglia-sedi');
const contenitoreMappa = document.getElementById('contenitore-mappa');

const SUPABASE_URL = 'https://rzrphsemelucsjpsgapx.supabase.co';
const SUPABASE_KEY = 'sb_publishable_IddvV2_Put993xIKVP3q2A_2fmYNPIT';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

function formattaDataBreve(dataIso) {
  const data = new Date(`${dataIso}T12:00:00`);
  if (Number.isNaN(data.getTime())) {
    return dataIso;
  }
  return data.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
  });
}

function creaSlideSede(sede) {
  const slide = document.createElement('div');
  slide.className = 'swiper-slide';

  const immagine = document.createElement('img');
  immagine.src = sede.immagine;
  immagine.alt = sede.immagine_alt;

  const didascalia = document.createElement('p');
  didascalia.className = 'slide-caption';

  const luogoStrong = document.createElement('strong');
  luogoStrong.textContent = sede.luogo;

  didascalia.append(
    luogoStrong,
    document.createTextNode(` — ${sede.indirizzo} — ${sede.nome} nel festival immaginario.`)
  );

  slide.append(immagine, didascalia);
  return slide;
}

function creaSchedaSede(sede, eventiDellaSede) {
  const articolo = document.createElement('article');
  articolo.className = 'venue-card';

  const eyebrow = document.createElement('p');
  eyebrow.className = 'eyebrow';
  eyebrow.textContent = sede.luogo;

  const titolo = document.createElement('h3');
  titolo.textContent = sede.nome;

  const indirizzo = document.createElement('p');
  indirizzo.className = 'venue-address';
  indirizzo.textContent = sede.indirizzo;

  const linkIndicazioni = document.createElement('a');
  linkIndicazioni.className = 'venue-directions';
  linkIndicazioni.href = `https://maps.google.com/?q=${encodeURIComponent(sede.indirizzo)}`;
  linkIndicazioni.target = '_blank';
  linkIndicazioni.rel = 'noopener';
  linkIndicazioni.textContent = 'Indicazioni stradali';

  const sottotitoloEventi = document.createElement('h4');
  sottotitoloEventi.className = 'venue-events-title';
  sottotitoloEventi.textContent = 'Appuntamenti ospitati';

  articolo.append(eyebrow, titolo, indirizzo, linkIndicazioni, sottotitoloEventi);

  if (eventiDellaSede.length === 0) {
    const nessunEvento = document.createElement('p');
    nessunEvento.className = 'venue-empty';
    nessunEvento.textContent = 'Nessun evento ospitato in questa sede.';
    articolo.appendChild(nessunEvento);
  } else {
    const lista = document.createElement('ul');
    lista.className = 'venue-events-list';

    eventiDellaSede.forEach((evento) => {
      const voce = document.createElement('li');
      const titoloStrong = document.createElement('strong');
      titoloStrong.textContent = evento.titolo;
      voce.append(
        titoloStrong,
        document.createTextNode(` — ${formattaDataBreve(evento.data)}, ore ${evento.orario}`)
      );
      lista.appendChild(voce);
    });

    articolo.appendChild(lista);
  }

  return articolo;
}

function inizializzaMappaLeaflet(datiSedi) {
  const sediConCoordinate = datiSedi.filter(
    (sede) => typeof sede.latitudine === 'number' && typeof sede.longitudine === 'number'
  );

  if (sediConCoordinate.length === 0) {
    return;
  }

  contenitoreMappa.hidden = false;

  const mappa = L.map('mappa-sedi', {
    scrollWheelZoom: false,
  }).setView([45.0465, 7.6528], 12);

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  }).addTo(mappa);

  const punti = [];

  sediConCoordinate.forEach((sede) => {
    const coordinate = [sede.latitudine, sede.longitudine];
    punti.push(coordinate);

    const popup = document.createElement('div');
    const luogo = document.createElement('strong');
    luogo.textContent = sede.luogo;
    popup.append(
      luogo,
      document.createElement('br'),
      document.createTextNode(sede.nome),
      document.createElement('br'),
      document.createTextNode(sede.indirizzo)
    );

    L.marker(coordinate).addTo(mappa).bindPopup(popup);
  });

  if (punti.length > 1) {
    mappa.fitBounds(punti, { padding: [40, 40] });
  }
}

async function caricaLuoghi() {
  try {
    const [rispostaSedi, rispostaEventi] = await Promise.all([
      db.from('sedi').select('*').order('id', { ascending: true }),
      db.from('eventi').select('*').order('id', { ascending: true }),
    ]);

    if (rispostaSedi.error || rispostaEventi.error) {
      throw new Error('Errore nel caricamento delle sedi');
    }

    const datiSedi = rispostaSedi.data || [];
    const datiEventi = rispostaEventi.data || [];

    if (datiSedi.length === 0) {
      galleriaSedi.hidden = true;
      contenitoreMappa.hidden = true;
      grigliaSedi.innerHTML = '';
      statoSedi.hidden = false;
      statoSedi.textContent = 'Nessuna sede disponibile.';
      return;
    }

    // 1. Popola le slide della galleria prima di avviare Swiper
    slidesSedi.innerHTML = '';
    datiSedi.forEach((sede) => {
      slidesSedi.appendChild(creaSlideSede(sede));
    });

    galleriaSedi.hidden = false;

    new Swiper('#galleria-sedi', {
      loop: false,
      navigation: {
        nextEl: '.swiper-button-next',
        prevEl: '.swiper-button-prev',
      },
      a11y: {
        prevSlideMessage: 'Slide precedente',
        nextSlideMessage: 'Slide successiva',
      },
    });

    // 2. Genera le schede delle sedi con gli eventi ospitati
    grigliaSedi.innerHTML = '';
    datiSedi.forEach((sede) => {
      const eventiSede = datiEventi.filter((evento) => evento.sede_id === sede.id);
      grigliaSedi.appendChild(creaSchedaSede(sede, eventiSede));
    });

    // 3. Crea la mappa Leaflet dopo l'arrivo dei dati
    inizializzaMappaLeaflet(datiSedi);

    statoSedi.textContent = '';
    statoSedi.hidden = true;
  } catch (errore) {
    galleriaSedi.hidden = true;
    contenitoreMappa.hidden = true;
    grigliaSedi.innerHTML = '';
    statoSedi.hidden = false;
    statoSedi.textContent = 'Le informazioni sulle sedi non sono disponibili.';
  }
}

caricaLuoghi();
