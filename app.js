// ============================================================
// APP.JS — Algoritmi Explorer
// Logica dell'applicazione: generazione array, Bubble Sort,
// Selection Sort animati e gestione eventi + menu laterale.
// Vanilla JavaScript puro — Nessuna libreria esterna.
// ============================================================

// ---------------------------------------------------------------
// 1. VARIABILI GLOBALI
// ---------------------------------------------------------------

// L'array che contiene i numeri da ordinare.
// Usiamo "let" perch? verr? riassegnato ogni volta che
// l'utente genera un nuovo array casuale.
let arrayDati = [];

// Flag booleano: indica se un algoritmo di ordinamento ?
// attualmente in esecuzione. Impedisce di avviare due
// ordinamenti contemporaneamente.
let ordinamentoInCorso = false;

// Flag booleano: quando diventa true, il ciclo dell'algoritmo
// si interrompe alla prima iterazione utile.
// Questo approccio si chiama "interruzione cooperativa".
let fermaOrdinamento = false;

// Riferimenti agli elementi del DOM (inizializzati al caricamento)
let contenitoreBarre = null;
let btnGeneraArray = null;
let btnAvviaBubbleSort = null;
let btnAvviaSelectionSort = null;
let btnFerma = null;
let sliderDimensione = null;
let sliderVelocita = null;
let valoreDimensione = null;
let valoreVelocita = null;

// Riferimenti al pannello spiegazione (contatori + log)
let logPassaggi = null;
let contatorePassata = null;
let contatoreConfronti = null;
let contatoreScambi = null;

// Contatori numerici aggiornati durante l'esecuzione.
// Servono per tenere traccia delle operazioni eseguite
// e mostrare statistiche in tempo reale allo studente.
let numeroPassata = 0;
let numeroConfronti = 0;
let numeroScambi = 0;

// ---------------------------------------------------------------
// 2. FUNZIONE generaArrayCasuale(dimensione)
// ---------------------------------------------------------------
// Scopo: popolare arrayDati con numeri interi casuali
//        compresi tra 5 e 300.
//
// Parametro:
//   dimensione ? quanti elementi deve avere l'array.
//
// Math.random() restituisce un numero decimale tra 0 (incluso)
// e 1 (escluso). Moltiplicandolo per (max - min + 1) e
// aggiungendo min, otteniamo un intero nell'intervallo [min, max].
// ---------------------------------------------------------------
function generaArrayCasuale(dimensione) {
  // Svuotiamo l'array precedente
  arrayDati = [];

  const VALORE_MINIMO = 5;
  const VALORE_MASSIMO = 300;

  for (let i = 0; i < dimensione; i++) {
    // Formula per un intero casuale tra min e max (inclusi)
    const numeroCasuale =
      Math.floor(Math.random() * (VALORE_MASSIMO - VALORE_MINIMO + 1)) +
      VALORE_MINIMO;
    arrayDati.push(numeroCasuale);
  }

  // Dopo aver generato i dati, disegniamo le barre sullo schermo
  disegnaBarre();
}

// ---------------------------------------------------------------
// 3. FUNZIONE disegnaBarre()
// ---------------------------------------------------------------
// Scopo: rappresentare graficamente ogni elemento dell'array
// come una "barra" (div) la cui altezza corrisponde al valore.
//
// innerHTML = '' rimuove tutto il contenuto precedente
// del contenitore prima di ridisegnare.
// ---------------------------------------------------------------
function disegnaBarre() {
  // Svuota il contenitore rimuovendo le barre precedenti
  contenitoreBarre.innerHTML = '';

  const dimensioneArray = arrayDati.length;

  // Calcoliamo la larghezza di ogni barra in base allo spazio
  // disponibile nel contenitore.
  const PADDING = 40;  // px di padding totale nel contenitore
  const GAP = 2;       // px di spazio tra una barra e l'altra
  const LARGHEZZA_MINIMA = 4;   // px
  const LARGHEZZA_MASSIMA = 30; // px

  let larghezzaBarra =
    (contenitoreBarre.clientWidth - PADDING) / dimensioneArray - GAP;

  // Clamp: limitiamo la larghezza tra il minimo e il massimo
  larghezzaBarra = Math.max(LARGHEZZA_MINIMA, larghezzaBarra);
  larghezzaBarra = Math.min(LARGHEZZA_MASSIMA, larghezzaBarra);

  // Per ogni valore nell'array, creiamo un elemento <div>
  for (let i = 0; i < dimensioneArray; i++) {
    const barra = document.createElement('div');
    barra.classList.add('barra');

    // L'altezza della barra corrisponde al valore numerico (in px)
    barra.style.height = arrayDati[i] + 'px';
    barra.style.width = larghezzaBarra + 'px';

    // Creiamo uno <span> con il valore numerico sopra la barra.
    // Questo permette allo studente di vedere il numero associato
    // a ciascun elemento dell'array durante l'animazione.
    const etichetta = document.createElement('span');
    etichetta.classList.add('etichettaValore');
    etichetta.textContent = arrayDati[i];
    barra.appendChild(etichetta);

    contenitoreBarre.appendChild(barra);
  }
}

// ---------------------------------------------------------------
// 4. FUNZIONE attendi(ms)
// ---------------------------------------------------------------
// Scopo: creare una pausa asincrona di "ms" millisecondi.
//
// Restituiamo una Promise che si risolve dopo il timeout.
// Usando "await attendi(ms)" dentro una funzione async,
// il codice si "ferma" per ms millisecondi senza bloccare
// il browser (a differenza di un ciclo while).
// ---------------------------------------------------------------
function attendi(ms) {
  return new Promise(function (resolve) {
    setTimeout(resolve, ms);
  });
}

// ---------------------------------------------------------------
// 5. FUNZIONI PER IL PANNELLO SPIEGAZIONE
// ---------------------------------------------------------------
// Queste funzioni gestiscono il pannello sotto le barre:
//   - resettaPannelloPassaggi(): azzera contatori e log
//   - aggiornaContatori(): aggiorna i numeri visualizzati
//   - aggiungiPassaggio(tipo, messaggio): aggiunge una riga
//     colorata al log per descrivere cosa sta facendo l'algoritmo.
//
// Il pannello aiuta lo studente a "leggere" l'algoritmo
// passo per passo, associando ogni azione a un colore.
// ---------------------------------------------------------------

/**
 * resettaPannelloPassaggi()
 * Azzera tutti i contatori e svuota il log dei passaggi.
 * Viene chiamata all'inizio di ogni nuovo ordinamento.
 */
function resettaPannelloPassaggi() {
  numeroPassata = 0;
  numeroConfronti = 0;
  numeroScambi = 0;

  if (contatorePassata) contatorePassata.textContent = '0';
  if (contatoreConfronti) contatoreConfronti.textContent = '0';
  if (contatoreScambi) contatoreScambi.textContent = '0';

  if (logPassaggi) logPassaggi.innerHTML = '';
}

/**
 * aggiornaContatori()
 * Sincronizza i valori numerici con gli elementi nel DOM.
 * Chiamata dopo ogni incremento di passata/confronti/scambi.
 */
function aggiornaContatori() {
  if (contatorePassata) contatorePassata.textContent = numeroPassata;
  if (contatoreConfronti) contatoreConfronti.textContent = numeroConfronti;
  if (contatoreScambi) contatoreScambi.textContent = numeroScambi;
}

/**
 * aggiungiPassaggio(tipo, messaggio)
 * Aggiunge una riga colorata al log dei passaggi.
 *
 * @param {string} tipo - Classe CSS che determina il colore del pallino.
 *   Valori possibili: 'logInizio', 'logPassata', 'logConfronto',
 *   'logScambio', 'logNoScambio', 'logMinimo', 'logOrdinata', 'logFine'
 *
 * @param {string} messaggio - Testo HTML della riga (può contenere
 *   tag <span class="evidenziato"> per evidenziare i numeri).
 *
 * Dopo l'inserimento, il log scrolla automaticamente verso il basso
 * così lo studente vede sempre l'ultima azione eseguita.
 */
function aggiungiPassaggio(tipo, messaggio) {
  if (!logPassaggi) return;

  // Creiamo la riga del log
  const riga = document.createElement('div');
  riga.classList.add('rigaLog', tipo);

  // Pallino colorato a sinistra
  const pallino = document.createElement('span');
  pallino.classList.add('pallinoLog');

  // Testo descrittivo a destra
  const testo = document.createElement('span');
  testo.classList.add('testoLog');
  testo.innerHTML = messaggio;

  riga.appendChild(pallino);
  riga.appendChild(testo);
  logPassaggi.appendChild(riga);

  // Auto-scroll verso il basso per mostrare l'ultima riga
  logPassaggi.scrollTop = logPassaggi.scrollHeight;
}

// ---------------------------------------------------------------
// 5. FUNZIONE async avviaBubbleSort()
// ---------------------------------------------------------------
// BUBBLE SORT ? Complessit?:
//   Caso peggiore: O(n?)  ? array ordinato al contrario
//   Caso migliore: O(n)   ? array gi? ordinato (grazie al flag)
//   Spazio: O(1)          ? ordinamento "in place"
//
// L'idea: si confrontano coppie di elementi adiacenti e,
// se sono nell'ordine sbagliato, si scambiano.
// Si ripete fino a quando non servono pi? scambi.
//
// Ottimizzazione: se in un'intera passata non avviene nessuno
// scambio, l'array ? gi? ordinato e possiamo fermarci.
// ---------------------------------------------------------------
async function avviaBubbleSort() {
  // Se un ordinamento ? gi? in corso, non ne avviamo un altro
  if (ordinamentoInCorso) {
    return;
  }

  ordinamentoInCorso = true;
  fermaOrdinamento = false;

  // Disabilitiamo i controlli durante l'esecuzione
  btnGeneraArray.disabled = true;
  sliderDimensione.disabled = true;

  const n = arrayDati.length;

  // --- Ciclo esterno ---
  // Ad ogni iterazione i, l'elemento pi? grande "galleggia"
  // verso la fine dell'array (da qui il nome "Bubble Sort").
  for (let i = 0; i < n - 1; i++) {
    // Flag di ottimizzazione: se nessuno scambio avviene
    // in questa passata, l'array ? gi? ordinato.
    let scambioAvvenuto = false;

    // --- Ciclo interno ---
    // Confrontiamo coppie adiacenti. Non serve arrivare fino
    // alla fine perch? gli ultimi i elementi sono gi? ordinati.
    for (let j = 0; j < n - i - 1; j++) {
      // Controlliamo se l'utente ha premuto "Ferma"
      if (fermaOrdinamento) {
        ordinamentoInCorso = false;
        btnGeneraArray.disabled = false;
        sliderDimensione.disabled = false;
        return;
      }

      // Prendiamo tutte le barre attualmente nel DOM
      const barre = contenitoreBarre.querySelectorAll('.barra');

      // Evidenziamo le due barre che stiamo confrontando
      barre[j].classList.add('confronto');
      barre[j + 1].classList.add('confronto');

      // Aspettiamo per far vedere l'animazione
      const velocita = Number.parseInt(sliderVelocita.value, 10);
      await attendi(velocita);

      // Se l'elemento corrente ? maggiore del successivo,
      // li scambiamo (ordinamento crescente)
      if (arrayDati[j] > arrayDati[j + 1]) {
        // Scambio con variabile temporanea (tecnica classica)
        const temporaneo = arrayDati[j];
        arrayDati[j] = arrayDati[j + 1];
        arrayDati[j + 1] = temporaneo;

        // Aggiornamento visivo delle altezze
        barre[j].style.height = arrayDati[j] + 'px';
        barre[j + 1].style.height = arrayDati[j + 1] + 'px';

        // Aggiorniamo anche le etichette numeriche sopra le barre,
        // cosi' lo studente vede i numeri "spostarsi" insieme alle barre.
        const etichettaJ = barre[j].querySelector('.etichettaValore');
        const etichettaJ1 = barre[j + 1].querySelector('.etichettaValore');
        if (etichettaJ) etichettaJ.textContent = arrayDati[j];
        if (etichettaJ1) etichettaJ1.textContent = arrayDati[j + 1];

        // Classe "scambio" per effetto visivo arancione
        barre[j].classList.add('scambio');
        barre[j + 1].classList.add('scambio');

        scambioAvvenuto = true;
      }

      // Rimuoviamo le classi di evidenziazione
      barre[j].classList.remove('confronto', 'scambio');
      barre[j + 1].classList.remove('confronto', 'scambio');
    }

    // L'elemento in posizione (n - i - 1) ? nella posizione
    // definitiva: lo segniamo come "ordinata" (verde)
    const barreAggiornate = contenitoreBarre.querySelectorAll('.barra');
    barreAggiornate[n - i - 1].classList.add('ordinata');

    // Se non c'? stato nessuno scambio, l'array ? gi? ordinato
    if (!scambioAvvenuto) {
      break;
    }
  }

  // Segniamo tutte le barre come ordinate (verde)
  const barreFinali = contenitoreBarre.querySelectorAll('.barra');
  for (const barraFinale of barreFinali) {
    barraFinale.classList.add('ordinata');
  }

  // Ripristiniamo lo stato e riabilitiamo i controlli
  ordinamentoInCorso = false;
  btnGeneraArray.disabled = false;
  sliderDimensione.disabled = false;
}

// ---------------------------------------------------------------
// 6. FUNZIONE fermaEsecuzione()
// ---------------------------------------------------------------
// Scopo: segnalare all'algoritmo di fermarsi impostando
// il flag che verrà controllato ad ogni iterazione.
// ---------------------------------------------------------------
function fermaEsecuzione() {
  fermaOrdinamento = true;
}

// ---------------------------------------------------------------
// 7. FUNZIONE async avviaSelectionSort()
// ---------------------------------------------------------------
// SELECTION SORT — Complessità:
//   Caso peggiore: O(n²) — sempre n(n-1)/2 confronti
//   Caso migliore: O(n²) — non c'è ottimizzazione come nel Bubble
//   Spazio: O(1)         — ordinamento "in place"
//   Stabile? NO          — può invertire l'ordine di elementi uguali
//
// L'idea: ad ogni passata, si cerca l'elemento più piccolo
// nella parte non ancora ordinata dell'array e lo si scambia
// con il primo elemento non ordinato.
//
// Differenza con Bubble Sort: qui si fa UN SOLO scambio per
// ogni passata del ciclo esterno, mentre il Bubble Sort può
// farne molti. Tuttavia il numero di CONFRONTI è sempre n².
//
// Pseudocodice:
//   per i da 0 a n-2:
//       minimoIndice ? i
//       per j da i+1 a n-1:
//           se array[j] < array[minimoIndice]:
//               minimoIndice ? j
//       scambia array[i] con array[minimoIndice]
// ---------------------------------------------------------------
async function avviaSelectionSort() {
  // Se un ordinamento è già in corso, non ne avviamo un altro
  if (ordinamentoInCorso) {
    return;
  }

  ordinamentoInCorso = true;
  fermaOrdinamento = false;

  // Disabilitiamo i controlli durante l'esecuzione
  btnGeneraArray.disabled = true;
  sliderDimensione.disabled = true;

  const n = arrayDati.length;

  // --- Ciclo esterno ---
  // Ad ogni iterazione i, troviamo il minimo nella parte
  // non ordinata (da i a n-1) e lo posizioniamo in i.
  for (let i = 0; i < n - 1; i++) {

    // Controlliamo se l'utente ha premuto "Ferma"
    if (fermaOrdinamento) {
      // Puliamo eventuali classi di evidenziazione residue
      const barrePulizia = contenitoreBarre.querySelectorAll('.barra');
      for (const barraPulita of barrePulizia) {
        barraPulita.classList.remove('confronto', 'scambio', 'minimoCorrente');
      }
      ordinamentoInCorso = false;
      btnGeneraArray.disabled = false;
      sliderDimensione.disabled = false;
      return;
    }

    // Inizializziamo minimoIndice con la posizione corrente.
    // "minimoIndice" tiene traccia dell'indice dell'elemento
    // più piccolo trovato finora nella parte non ordinata.
    let minimoIndice = i;

    // Evidenziamo la barra in posizione i come "minimo corrente"
    let barre = contenitoreBarre.querySelectorAll('.barra');
    barre[i].classList.add('minimoCorrente');

    // --- Ciclo interno ---
    // Scorriamo tutti gli elementi dopo la posizione i
    // per trovare quello con il valore più piccolo.
    for (let j = i + 1; j < n; j++) {

      // Controlliamo se l'utente ha premuto "Ferma"
      if (fermaOrdinamento) {
        // Puliamo le classi di evidenziazione
        const barrePulizia = contenitoreBarre.querySelectorAll('.barra');
        for (const barraPulita of barrePulizia) {
          barraPulita.classList.remove('confronto', 'scambio', 'minimoCorrente');
        }
        ordinamentoInCorso = false;
        btnGeneraArray.disabled = false;
        sliderDimensione.disabled = false;
        return;
      }

      // Aggiorniamo i riferimenti alle barre nel DOM
      barre = contenitoreBarre.querySelectorAll('.barra');

      // Evidenziamo la barra j che stiamo confrontando
      barre[j].classList.add('confronto');

      // Aspettiamo per far vedere l'animazione del confronto
      const velocita = Number.parseInt(sliderVelocita.value, 10);
      await attendi(velocita);

      // Se l'elemento in j è più piccolo del minimo attuale,
      // aggiorniamo minimoIndice e spostiamo l'evidenziazione
      if (arrayDati[j] < arrayDati[minimoIndice]) {
        // Rimuoviamo la classe "minimoCorrente" dal vecchio minimo
        barre[minimoIndice].classList.remove('minimoCorrente');

        // Aggiorniamo l'indice del minimo
        minimoIndice = j;

        // Evidenziamo il nuovo minimo trovato
        barre[minimoIndice].classList.add('minimoCorrente');
      }

      // Rimuoviamo l'evidenziazione del confronto da j
      barre[j].classList.remove('confronto');
    }

    // --- Scambio ---
    // Scambiamo l'elemento in posizione i con il minimo trovato,
    // ma solo se il minimo non è già in posizione i
    if (minimoIndice !== i) {
      barre = contenitoreBarre.querySelectorAll('.barra');

      // Evidenziamo entrambe le barre coinvolte nello scambio
      barre[i].classList.add('scambio');
      barre[minimoIndice].classList.add('scambio');

      // Pausa per mostrare l'animazione dello scambio
      const velocita = Number.parseInt(sliderVelocita.value, 10);
      await attendi(velocita);

      // Scambio nell'array con variabile temporanea
      const temporaneo = arrayDati[i];
      arrayDati[i] = arrayDati[minimoIndice];
      arrayDati[minimoIndice] = temporaneo;

      // Aggiornamento visivo: altezze delle barre
      barre[i].style.height = arrayDati[i] + 'px';
      barre[minimoIndice].style.height = arrayDati[minimoIndice] + 'px';

      // Aggiornamento visivo: etichette numeriche sopra le barre
      const etichettaI = barre[i].querySelector('.etichettaValore');
      const etichettaMin = barre[minimoIndice].querySelector('.etichettaValore');
      if (etichettaI) etichettaI.textContent = arrayDati[i];
      if (etichettaMin) etichettaMin.textContent = arrayDati[minimoIndice];

      // Rimuoviamo le classi di scambio e minimo
      barre[i].classList.remove('scambio', 'minimoCorrente');
      barre[minimoIndice].classList.remove('scambio', 'minimoCorrente');
    } else {
      // Se il minimo era già in posizione i, togliamo solo la classe
      barre = contenitoreBarre.querySelectorAll('.barra');
      barre[i].classList.remove('minimoCorrente');
    }

    // L'elemento in posizione i è ora nella posizione definitiva:
    // lo segniamo come "ordinata" (verde)
    barre = contenitoreBarre.querySelectorAll('.barra');
    barre[i].classList.add('ordinata');
  }

  // L'ultimo elemento è automaticamente nella posizione giusta
  const barreFinali = contenitoreBarre.querySelectorAll('.barra');
  barreFinali[n - 1].classList.add('ordinata');

  // Ripristiniamo lo stato e riabilitiamo i controlli
  ordinamentoInCorso = false;
  btnGeneraArray.disabled = false;
  sliderDimensione.disabled = false;
}

// ---------------------------------------------------------------
// 8. FUNZIONE gestisciMenuLaterale()
// ---------------------------------------------------------------
// Scopo: gestire l'apertura e la chiusura del menu laterale
// di navigazione, includendo un overlay scuro per mobile.
// ---------------------------------------------------------------
function gestisciMenuLaterale() {
  const menuLaterale = document.getElementById('menuLaterale');
  const btnApriMenu = document.getElementById('btnApriMenu');
  const btnChiudiMenu = document.getElementById('btnChiudiMenu');
  const overlayMenu = document.getElementById('overlayMenu');

  // Apri il menu aggiungendo la classe "aperto"
  btnApriMenu.addEventListener('click', function () {
    menuLaterale.classList.add('aperto');
    overlayMenu.classList.add('attivo');
  });

  // Chiudi il menu rimuovendo la classe "aperto"
  btnChiudiMenu.addEventListener('click', function () {
    menuLaterale.classList.remove('aperto');
    overlayMenu.classList.remove('attivo');
  });

  // Chiudi il menu anche cliccando sull'overlay scuro
  overlayMenu.addEventListener('click', function () {
    menuLaterale.classList.remove('aperto');
    overlayMenu.classList.remove('attivo');
  });
}

// ---------------------------------------------------------------
// 9. EVENT LISTENERS
// ---------------------------------------------------------------
// DOMContentLoaded si attiva quando l'HTML è stato completamente
// caricato dal browser. È il momento sicuro per cercare gli
// elementi nel DOM con getElementById.
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', function () {
  // Inizializziamo i riferimenti DOM
  contenitoreBarre = document.getElementById('contenitoreBarre');
  btnGeneraArray = document.getElementById('btnGeneraArray');
  btnAvviaBubbleSort = document.getElementById('btnAvviaBubbleSort');
  btnAvviaSelectionSort = document.getElementById('btnAvviaSelectionSort');
  btnFerma = document.getElementById('btnFerma');
  sliderDimensione = document.getElementById('sliderDimensione');
  sliderVelocita = document.getElementById('sliderVelocita');
  valoreDimensione = document.getElementById('valoreDimensione');
  valoreVelocita = document.getElementById('valoreVelocita');

  // Inizializziamo i riferimenti al pannello spiegazione
  logPassaggi = document.getElementById('logPassaggi');
  contatorePassata = document.getElementById('contatorePassata');
  contatoreConfronti = document.getElementById('contatoreConfronti');
  contatoreScambi = document.getElementById('contatoreScambi');

  // --- Listener: Genera Array ---
  btnGeneraArray.addEventListener('click', function () {
    const dimensione = Number.parseInt(sliderDimensione.value, 10);
    generaArrayCasuale(dimensione);
  });

  // --- Listener: Avvia Bubble Sort ---
  btnAvviaBubbleSort.addEventListener('click', function () {
    avviaBubbleSort();
  });

  // --- Listener: Avvia Selection Sort ---
  btnAvviaSelectionSort.addEventListener('click', function () {
    avviaSelectionSort();
  });

  // --- Listener: Ferma ---
  btnFerma.addEventListener('click', function () {
    fermaEsecuzione();
  });

  // --- Listener: Slider Dimensione ---
  // L'evento "input" si attiva ogni volta che il valore cambia
  sliderDimensione.addEventListener('input', function () {
    valoreDimensione.textContent = sliderDimensione.value;
    const dimensione = Number.parseInt(sliderDimensione.value, 10);
    generaArrayCasuale(dimensione);
  });

  // --- Listener: Slider Velocità ---
  sliderVelocita.addEventListener('input', function () {
    valoreVelocita.textContent = sliderVelocita.value;
  });

  // --- Inizializzazione menu laterale ---
  gestisciMenuLaterale();

  // --- Generazione iniziale ---
  // All'avvio creiamo un array di 20 elementi
  generaArrayCasuale(20);
});
