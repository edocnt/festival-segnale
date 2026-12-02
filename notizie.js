const riquadroNotizie = document.getElementById('riquadro-notizie');

const URL_NOTIZIE_CSV =
  'https://docs.google.com/spreadsheets/d/e/2PACX-1vThOq6bTwwCuZQgiw9RIEbUrGALL7nR7BrVe9egGx7oxaQfliZcY56KxsOQ9x9isNV_HyrLmUonE73Q/pub?gid=1323886542&single=true&output=csv';

function formattaDataNotizia(testoData) {
  if (!testoData) {
    return '';
  }

  let data = new Date(testoData.trim());

  // Gestisce anche il formato italiano gg/mm/aaaa hh:mm:ss prodotto da Google Fogli
  if (Number.isNaN(data.getTime())) {
    const matchIt = testoData.trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    if (matchIt) {
      const [, giorno, mese, anno] = matchIt;
      data = new Date(`${anno}-${mese.padStart(2, '0')}-${giorno.padStart(2, '0')}T12:00:00`);
    }
  }

  if (Number.isNaN(data.getTime())) {
    return testoData.trim();
  }

  return data.toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

async function caricaNotizie() {
  try {
    const risposta = await fetch(URL_NOTIZIE_CSV);

    if (!risposta.ok) {
      throw new Error('Risposta non valida dal foglio notizie');
    }

    const testoCsv = await risposta.text();
    const risultato = Papa.parse(testoCsv, {
      header: true,
      skipEmptyLines: true,
    });

    const notizieValide = (risultato.data || [])
      .filter((voce) => voce.titolo && voce.titolo.trim() !== '' && voce.link && voce.link.trim() !== '')
      .slice(0, 5);

    if (notizieValide.length === 0) {
      throw new Error('Nessuna notizia disponibile');
    }

    riquadroNotizie.innerHTML = '';

    const lista = document.createElement('ul');
    lista.className = 'news-list';

    notizieValide.forEach((notizia) => {
      const elemento = document.createElement('li');

      const dataSpan = document.createElement('span');
      dataSpan.className = 'news-date';
      dataSpan.textContent = formattaDataNotizia(notizia.data);

      const collegamento = document.createElement('a');
      collegamento.href = notizia.link.trim();
      collegamento.target = '_blank';
      collegamento.rel = 'noopener';
      collegamento.textContent = notizia.titolo.trim();

      elemento.append(dataSpan, collegamento);
      lista.appendChild(elemento);
    });

    riquadroNotizie.appendChild(lista);
  } catch (errore) {
    riquadroNotizie.innerHTML = '';
    const messaggioErrore = document.createElement('p');
    messaggioErrore.className = 'weather-error';
    messaggioErrore.textContent =
      'Le notizie non sono disponibili al momento. Riprova più tardi.';
    riquadroNotizie.appendChild(messaggioErrore);
  }
}

caricaNotizie();
