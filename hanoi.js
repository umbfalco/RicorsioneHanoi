/**
 * ============================================================================
 *  ALGORITMI EXPLORER — Modulo Torre di Hanoi (hanoi.js)
 * ============================================================================
 *
 *  Questo file gestisce la simulazione animata della Torre di Hanoi.
 *
 *  COS'È LA TORRE DI HANOI?
 *  -------------------------
 *  È un rompicapo matematico inventato nel 1883 dal matematico francese
 *  Édouard Lucas. Si hanno 3 pioli (A, B, C) e N dischi di dimensione
 *  crescente impilati sul piolo A. L'obiettivo è spostare tutti i dischi
 *  dal piolo A al piolo C, rispettando due regole:
 *    1. Si può spostare solo UN disco alla volta (quello in cima al piolo).
 *    2. Un disco più grande NON può mai stare sopra uno più piccolo.
 *
 *  SOLUZIONE RICORSIVA:
 *  --------------------
 *  La soluzione elegante usa la ricorsione:
 *    - Caso base: se c'è 1 solo disco, spostalo direttamente da A a C.
 *    - Caso ricorsivo: per spostare N dischi da A a C usando B:
 *        Passo 1: sposta N-1 dischi da A a B (usando C come ausiliario)
 *        Passo 2: sposta il disco N (il più grande) da A a C
 *        Passo 3: sposta N-1 dischi da B a C (usando A come ausiliario)
 *
 *  RELAZIONE DI RICORRENZA:
 *  ------------------------
 *  T(n) = 2·T(n-1) + 1,  con T(1) = 1
 *  La soluzione è: T(n) = 2^n - 1
 *  Esempio: con 3 dischi -> 2^3 - 1 = 7 mosse.
 *  Con 8 dischi -> 2^8 - 1 = 255 mosse.
 *
 *  COMPLESSITÀ COMPUTAZIONALE:
 *  ---------------------------
 *  - Tempo: O(2^n) — cresce esponenzialmente col numero di dischi
 *  - Spazio (stack ricorsione): O(n) — profondità massima = n livelli
 *
 *  CARATTERISTICHE DI QUESTO MODULO:
 *  ---------------------------------
 *  - Animazione DOM dei dischi che si spostano tra i 3 pioli
 *  - Visualizzazione del Call Stack: blocchi colorati impilati in sincrono
 *    con le chiamate ricorsive (push/pop visivo)
 *  - Visualizzazione della Memoria: stack frames stile debugger con
 *    indirizzi fittizi decrescenti (0x7FF0, 0x7FE0, 0x7FD0...)
 *  - Contatori in tempo reale: mosse, profondità, frame attivi
 *  - Log dei passaggi: righe colorate che narrano ogni azione
 *
 *  NOTA DIDATTICA:
 *  ---------------
 *  Questo codice usa SOLO Vanilla JavaScript (niente framework).
 *  Ogni funzione è commentata con pseudocodice e spiegazioni pensate
 *  per studenti di terza/quarta superiore.
 *
 *  Autore: Laboratorio di Informatica — Classe di concorso A041
 * ============================================================================
 */

/* ==========================================================================
 *  SEZIONE 1: COSTANTI
 * ==========================================================================
 *  Le costanti definiscono valori che NON cambiano durante l'esecuzione.
 *  Usiamo 'const' per proteggere questi valori da modifiche accidentali.
 * ========================================================================== */

/**
 * Palette colori per i dischi.
 * Ogni disco (da 1 a 8) ha un colore diverso per facilitare
 * il riconoscimento visivo durante l'animazione.
 * L'indice 0 corrisponde al disco 1 (il più piccolo).
 */
const COLORI_DISCHI = [
    '#e74c3c',  // Disco 1 — Rosso
    '#e67e22',  // Disco 2 — Arancione
    '#f1c40f',  // Disco 3 — Giallo
    '#2ecc71',  // Disco 4 — Verde
    '#1abc9c',  // Disco 5 — Verde acqua
    '#3498db',  // Disco 6 — Blu
    '#9b59b6',  // Disco 7 — Viola
    '#e84393'   // Disco 8 — Rosa
];

/**
 * Palette colori per i bordi dei blocchi nel Call Stack.
 * Ogni livello di ricorsione ha un colore diverso.
 * La palette è ciclica: se si superano 8 livelli, si ricomincia dal primo.
 */
const COLORI_LIVELLI = [
    '#3498db',  // Livello 0 — Blu
    '#e74c3c',  // Livello 1 — Rosso
    '#27ae60',  // Livello 2 — Verde
    '#f39c12',  // Livello 3 — Arancione
    '#9b59b6',  // Livello 4 — Viola
    '#1abc9c',  // Livello 5 — Verde acqua
    '#e84393',  // Livello 6 — Rosa
    '#2c3e50'   // Livello 7 — Grigio scuro
];

/**
 * Dimensioni dei dischi.
 * LARGHEZZA_MINIMA_DISCO: larghezza in pixel del disco più piccolo.
 * LARGHEZZA_MASSIMA_DISCO: larghezza in pixel del disco più grande.
 * L'incremento viene calcolato dinamicamente in base al numero di dischi.
 */
const LARGHEZZA_MINIMA_DISCO = 40;
const LARGHEZZA_MASSIMA_DISCO = 200;

/**
 * Indirizzo base fittizio per la visualizzazione della memoria.
 * Simula gli indirizzi dello stack di un programma reale.
 * Lo stack cresce "verso il basso": ogni nuovo frame decrementa
 * l'indirizzo di 0x10 (16 in decimale).
 */
const INDIRIZZO_BASE_MEMORIA = 0x7FF0;
const DECREMENTO_INDIRIZZO = 0x10;


/* ==========================================================================
 *  SEZIONE 2: VARIABILI GLOBALI (STATO DELL'APPLICAZIONE)
 * ==========================================================================
 *  Queste variabili tengono traccia dello stato corrente della simulazione.
 *  Vengono resettate ogni volta che si avvia una nuova simulazione.
 *
 *  NOTA per lo studente:
 *  Le variabili globali sono accessibili da tutte le funzioni del file.
 *  In un progetto grande sarebbe meglio incapsularle in un oggetto,
 *  ma qui le teniamo separate per chiarezza didattica.
 * ========================================================================== */

/** Flag: indica se un'animazione è attualmente in corso */
let animazioneHanoiInCorso = false;

/**
 * Flag di interruzione cooperativa.
 * Quando l'utente preme "Ferma", questo flag diventa true.
 * Prima di ogni mossa, la funzione ricorsiva controlla questo flag
 * e si interrompe "cooperativamente" (cioè senza forzare, ma uscendo
 * dal flusso naturale della ricorsione).
 */
let fermaAnimazioneHanoi = false;

/** Contatore delle mosse effettivamente eseguite */
let numeroDiMosse = 0;

/** Numero di mosse previste dalla formula 2^n - 1 */
let mossePreviste = 0;

/** Profondità attuale nella ricorsione (quanti frame sullo stack ora) */
let profonditaAttuale = 0;

/** Profondità massima raggiunta durante l'intera simulazione */
let profonditaMassima = 0;

/**
 * Contatore totale dei frame creati (usato per calcolare gli indirizzi
 * fittizi della memoria). Ogni nuovo frame incrementa questo contatore,
 * e l'indirizzo viene calcolato come: INDIRIZZO_BASE - contatore * 0x10.
 */
let contatoreFrameTotali = 0;


/* ==========================================================================
 *  SEZIONE 3: RIFERIMENTI DOM
 * ==========================================================================
 *  Questi riferimenti vengono inizializzati nel listener DOMContentLoaded.
 *  Li dichiariamo qui come null per documentare quali elementi ci servono.
 *
 *  PERCHÉ non usiamo document.getElementById() direttamente nelle funzioni?
 *  Perché cercare un elemento nel DOM è un'operazione lenta. Salvando
 *  il riferimento in una variabile, lo cerchiamo UNA sola volta e poi
 *  lo riusiamo velocemente ogni volta che serve.
 * ========================================================================== */

// --- Pulsanti di controllo ---
let btnAvviaHanoi = null;
let btnFermaHanoi = null;
let btnResetHanoi = null;

// --- Slider ---
let sliderNumeroDischi = null;
let sliderVelocitaHanoi = null;
let valoreNumeroDischi = null;
let valoreVelocitaHanoi = null;

// --- Pioli (contenitori dei dischi) ---
let pioloA = null;
let pioloB = null;
let pioloC = null;

// --- Pannelli di visualizzazione ---
let contenitoreCallStack = null;
let contenitoreMemoria = null;

// --- Contatori nell'interfaccia ---
let contatoreMosse = null;
let contatoreMossePreviste = null;
let contatoreProfondita = null;
let contatoreProfonditaMax = null;
let contatoreFrameAttivi = null;

// --- Log dei passaggi ---
let logPassaggiHanoi = null;


/* ==========================================================================
 *  SEZIONE 4: FUNZIONI AUSILIARIE
 * ==========================================================================
 *  Funzioni di supporto usate dalle funzioni principali.
 * ========================================================================== */

/**
 * attendi(ms) — Funzione di pausa asincrona.
 *
 * PSEUDOCODICE:
 *   1. Crea una nuova Promise
 *   2. Dentro la Promise, avvia un timer con setTimeout
 *   3. Quando il timer scade, risolvi la Promise
 *   4. Ritorna la Promise (il chiamante può usare await per aspettare)
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   JavaScript è single-threaded: non può "dormire" come in altri linguaggi.
 *   Per creare una pausa senza bloccare l'interfaccia, usiamo le Promise
 *   con setTimeout. La keyword 'await' mette in pausa SOLO la funzione
 *   corrente, mentre il browser continua a rispondere ai click dell'utente.
 *
 * @param {number} ms — Millisecondi di attesa (1000 ms = 1 secondo)
 * @returns {Promise} — Una Promise che si risolve dopo 'ms' millisecondi
 */
function attendi(ms) {
    return new Promise(function (resolve) {
        setTimeout(resolve, ms);
    });
}


/**
 * aggiornaContatoriHanoi() — Aggiorna i contatori visibili nell'interfaccia.
 *
 * PSEUDOCODICE:
 *   1. Scrivi il valore di 'numeroDiMosse' nel contatore mosse
 *   2. Scrivi il valore di 'mossePreviste' nel contatore mosse previste
 *   3. Scrivi il valore di 'profonditaAttuale' nel contatore profondità
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   I contatori sono elementi <span> nell'HTML il cui testo viene
 *   aggiornato in tempo reale. Usiamo la proprietà 'textContent'
 *   che è sicura (non interpreta HTML, evitando rischi di injection).
 */
function aggiornaContatoriHanoi() {
    if (contatoreMosse) {
        contatoreMosse.textContent = numeroDiMosse;
    }
    if (contatoreMossePreviste) {
        contatoreMossePreviste.textContent = mossePreviste;
    }
    if (contatoreProfondita) {
        contatoreProfondita.textContent = profonditaAttuale;
    }
}


/**
 * aggiornaInfoMemoria() — Aggiorna i contatori relativi alla memoria.
 *
 * PSEUDOCODICE:
 *   1. Scrivi il numero di frame attualmente nello stack nel contatore
 *   2. Scrivi la profondità massima raggiunta
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   La "profondità dello stack" ci dice quante funzioni sono attualmente
 *   "in sospeso" (chiamate ma non ancora terminate). In un debugger reale,
 *   vedresti una lista di stack frames simile a quella che mostriamo qui.
 */
function aggiornaInfoMemoria() {
    if (contatoreFrameAttivi) {
        contatoreFrameAttivi.textContent = profonditaAttuale;
    }
    if (contatoreProfonditaMax) {
        contatoreProfonditaMax.textContent = profonditaMassima;
    }
}


/* ==========================================================================
 *  SEZIONE 5: GENERAZIONE DEI DISCHI
 * ==========================================================================
 *  Crea gli elementi DOM che rappresentano i dischi e li posiziona
 *  tutti sul piolo A (stato iniziale del problema).
 * ========================================================================== */

/**
 * generaDischi(numeroDischi) — Crea i dischi e li impila sul piolo A.
 *
 * PSEUDOCODICE:
 *   1. Svuota il contenuto di tutti e 3 i pioli (A, B, C)
 *   2. Calcola l'incremento di larghezza tra un disco e il successivo:
 *      - Se c'è 1 solo disco, larghezza = 120px (valore medio)
 *      - Altrimenti: incremento = (LARGHEZZA_MAX - LARGHEZZA_MIN) / (n - 1)
 *   3. Per ogni disco da 'numeroDischi' (il più grande) fino a 1:
 *      a. Crea un elemento <div> con classe 'disco'
 *      b. Imposta data-dimensione = numero del disco
 *      c. Calcola la larghezza proporzionale
 *      d. Imposta il colore di sfondo dalla palette COLORI_DISCHI
 *      e. Crea uno <span> con il numero del disco come etichetta
 *      f. Aggiungi il disco al piolo A
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   I pioli usano CSS 'flex-direction: column-reverse', quindi il primo
 *   elemento aggiunto appare in BASSO (come in un vero piolo fisico).
 *   Aggiungiamo i dischi dal più grande al più piccolo, così il più
 *   grande finisce alla base e il più piccolo in cima.
 *
 * @param {number} numeroDischi — Quanti dischi creare (da 1 a 8)
 */
function generaDischi(numeroDischi) {
    // Passo 1: svuota i 3 pioli
    if (pioloA) pioloA.innerHTML = '';
    if (pioloB) pioloB.innerHTML = '';
    if (pioloC) pioloC.innerHTML = '';

    // Passo 2: calcola l'incremento di larghezza
    let incrementoLarghezza = 0;
    if (numeroDischi > 1) {
        incrementoLarghezza =
            (LARGHEZZA_MASSIMA_DISCO - LARGHEZZA_MINIMA_DISCO) / (numeroDischi - 1);
    }

    // Passo 3: crea i dischi dal più grande (n) al più piccolo (1)
    for (let numeroDisco = numeroDischi; numeroDisco >= 1; numeroDisco--) {

        // 3a. Crea l'elemento <div> per il disco
        const disco = document.createElement('div');
        disco.classList.add('disco');

        // 3b. Imposta l'attributo data-dimensione per identificare il disco
        disco.dataset.dimensione = numeroDisco;

        // 3c. Calcola la larghezza proporzionale alla dimensione
        let larghezzaDisco;
        if (numeroDischi === 1) {
            larghezzaDisco = 120; // Caso speciale: un solo disco
        } else {
            larghezzaDisco = LARGHEZZA_MINIMA_DISCO +
                (numeroDisco - 1) * incrementoLarghezza;
        }

        // Applica le dimensioni e lo stile
        disco.style.width = larghezzaDisco + 'px';
        disco.style.height = '28px';
        disco.style.borderRadius = '14px';

        // 3d. Colore di sfondo dalla palette
        disco.style.backgroundColor = COLORI_DISCHI[numeroDisco - 1];

        // 3e. Crea l'etichetta con il numero del disco
        const etichetta = document.createElement('span');
        etichetta.classList.add('etichettaDisco');
        etichetta.textContent = numeroDisco;
        disco.appendChild(etichetta);

        // 3f. Aggiungi il disco al piolo A
        if (pioloA) pioloA.appendChild(disco);
    }
}


/* ==========================================================================
 *  SEZIONE 6: LOG DEI PASSAGGI
 * ==========================================================================
 *  Il log mostra una cronologia testuale di ogni azione eseguita.
 *  Ogni riga ha un pallino colorato che indica il tipo di evento.
 * ========================================================================== */

/**
 * aggiungiPassaggioHanoi(tipo, messaggio) — Aggiunge una riga al log.
 *
 * PSEUDOCODICE:
 *   1. Crea un <div> con classe 'rigaLog' e la classe del tipo
 *   2. Crea un pallino <span> colorato
 *   3. Crea un <span> per il testo del messaggio
 *   4. Assembla e aggiungi al log
 *   5. Auto-scroll verso il basso
 *
 * @param {string} tipo — 'logInizio', 'logMossa', 'logRicorsione',
 *                         'logCasoBase', 'logFine'
 * @param {string} messaggio — Testo HTML descrittivo
 */
function aggiungiPassaggioHanoi(tipo, messaggio) {
    if (!logPassaggiHanoi) return;

    // Crea la riga del log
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
    logPassaggiHanoi.appendChild(riga);

    // Auto-scroll verso il basso
    logPassaggiHanoi.scrollTop = logPassaggiHanoi.scrollHeight;
}


/* ==========================================================================
 *  SEZIONE 7: CALL STACK VISIVO
 * ==========================================================================
 *  Il Call Stack mostra visivamente le chiamate ricorsive attive.
 *  Ogni chiamata a risolviHanoi() aggiunge un blocco colorato;
 *  quando la funzione ritorna, il blocco viene rimosso con animazione.
 *
 *  ANALOGIA PER LO STUDENTE:
 *  Immagina una pila di piatti: ogni volta che chiami una funzione,
 *  metti un piatto in cima (push). Quando la funzione finisce,
 *  togli il piatto in cima (pop). Il piatto in cima è sempre
 *  la funzione attualmente in esecuzione.
 * ========================================================================== */

/**
 * aggiungiChiamataStack(n, origine, destinazione, ausiliario, livello)
 * Aggiunge un blocco al Call Stack visivo.
 *
 * PSEUDOCODICE:
 *   1. Crea un <div> con classe 'bloccoChiamata'
 *   2. Imposta il colore del bordo sinistro in base al livello
 *   3. Inserisci il testo con nome funzione e parametri
 *   4. Inserisci IN CIMA al contenitore (prepend = push sullo stack)
 *   5. Anima l'ingresso (opacity 0 -> 1)
 *   6. Aggiorna i contatori di profondità
 *   7. Incrementa il contatore totale dei frame
 *
 * @param {number} n — Numero di dischi per questa chiamata
 * @param {string} origine — Piolo di origine
 * @param {string} destinazione — Piolo di destinazione
 * @param {string} ausiliario — Piolo ausiliario
 * @param {number} livello — Livello di profondità (0 = prima chiamata)
 */
function aggiungiChiamataStack(n, origine, destinazione, ausiliario, livello) {
    if (!contenitoreCallStack) return;

    // Crea il blocco
    const blocco = document.createElement('div');
    blocco.classList.add('bloccoChiamata');

    // Colore del bordo sinistro — ciclico sulla palette
    blocco.style.borderLeftColor = COLORI_LIVELLI[livello % COLORI_LIVELLI.length];

    // Contenuto HTML con nome funzione, livello e stato
    blocco.innerHTML =
        '<span class="nomeChiamata">risolviHanoi(' +
        n + ', ' + origine + ', ' + destinazione + ', ' + ausiliario +
        ')</span>' +
        '<span class="statoChiamata attiva">&#9654; Attiva</span>' +
        '<span class="livelloChiamata">Lv.' + livello + '</span>';

    // Inserisci in cima — inizia invisibile per animazione
    blocco.style.opacity = '0';
    blocco.style.transform = 'translateY(-10px)';
    contenitoreCallStack.prepend(blocco);

    // Dopo un brevissimo delay, rendi visibile (CSS transition)
    setTimeout(function () {
        blocco.style.opacity = '1';
        blocco.style.transform = 'translateY(0)';
    }, 10);

    // Aggiorna i contatori di profondità
    profonditaAttuale++;
    if (profonditaAttuale > profonditaMassima) {
        profonditaMassima = profonditaAttuale;
    }

    // Incrementa il contatore totale dei frame creati
    contatoreFrameTotali++;
}


/**
 * rimuoviChiamataStack() — Rimuove il blocco in cima al Call Stack.
 *
 * PSEUDOCODICE:
 *   1. Prendi il primo figlio del contenitore (blocco in cima)
 *   2. Se non esiste, esci
 *   3. Aggiungi la classe 'inUscita' per animazione fade-out
 *   4. Dopo 300ms, rimuovi dal DOM
 *   5. Decrementa la profondità attuale
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   Non rimuoviamo il blocco immediatamente: prima aggiungiamo una classe CSS
 *   che attiva un'animazione di dissolvenza. Solo DOPO che l'animazione è
 *   finita (300ms), rimuoviamo fisicamente l'elemento con removeChild.
 */
function rimuoviChiamataStack() {
    if (!contenitoreCallStack) return;

    const bloccoInCima = contenitoreCallStack.firstElementChild;
    if (!bloccoInCima) return;

    // Cambia il badge di stato da "Attiva" a "Completata"
    // cosi' lo studente vede che questa chiamata ha finito il suo lavoro
    const badgeStato = bloccoInCima.querySelector('.statoChiamata');
    if (badgeStato) {
        badgeStato.textContent = '\u2714 Completata';
        badgeStato.classList.remove('attiva');
        badgeStato.classList.add('completata');
    }

    // Dopo un breve delay (lo studente vede il verde), animazione di uscita
    setTimeout(function () {
        bloccoInCima.classList.add('inUscita');
    }, 200);

    // Dopo la durata dell'animazione di uscita, rimuovi dal DOM
    setTimeout(function () {
        if (bloccoInCima.parentNode) {
            bloccoInCima.remove();
        }
    }, 500);

    // Decrementa la profondità corrente
    profonditaAttuale--;
}


/* ==========================================================================
 *  SEZIONE 8: VISUALIZZAZIONE MEMORIA
 * ==========================================================================
 *  Simula la memoria dello stack (RAM) mostrando gli "stack frame".
 *  Ogni frame ha:
 *    - Un indirizzo fittizio esadecimale (es. 0x7FE0)
 *    - Il nome della funzione
 *    - Le variabili locali con i loro valori
 *
 *  ANALOGIA PER LO STUDENTE:
 *  Quando una funzione viene chiamata, il computer riserva una porzione
 *  di memoria ("stack frame") per le sue variabili locali. Questa area
 *  viene liberata quando la funzione termina. Lo stack cresce verso il
 *  basso (indirizzi decrescenti), ecco perché gli indirizzi diminuiscono.
 * ========================================================================== */

/**
 * aggiungiFrameMemoria(n, origine, destinazione, ausiliario, livello)
 * Aggiunge un frame alla visualizzazione della memoria.
 *
 * PSEUDOCODICE:
 *   1. Crea un <div> con classe 'frameMemoria'
 *   2. Calcola l'indirizzo fittizio: base - (contatoreFrameTotali - 1) * 0x10
 *   3. Formatta come stringa esadecimale ("0x7FE0")
 *   4. Costruisci il contenuto HTML con indirizzo, funzione, variabili
 *   5. Inserisci in cima con prepend
 *   6. Anima l'ingresso
 *
 * @param {number} n — Numero di dischi
 * @param {string} origine — Piolo di origine
 * @param {string} destinazione — Piolo di destinazione
 * @param {string} ausiliario — Piolo ausiliario
 * @param {number} livello — Livello di ricorsione
 */
function aggiungiFrameMemoria(n, origine, destinazione, ausiliario, livello) {
    if (!contenitoreMemoria) return;

    // Crea il frame
    const frame = document.createElement('div');
    frame.classList.add('frameMemoria');

    // Calcola l'indirizzo fittizio (contatoreFrameTotali è già incrementato)
    const indiceFrame = contatoreFrameTotali - 1;
    const indirizzo = INDIRIZZO_BASE_MEMORIA - indiceFrame * DECREMENTO_INDIRIZZO;

    // Formatta in esadecimale maiuscolo
    const indirizzoEsadecimale = '0x' + indirizzo.toString(16).toUpperCase();

    // Costruisci il contenuto HTML del frame
    frame.innerHTML =
        '<div class="indirizzoFrame">' + indirizzoEsadecimale + '</div>' +
        '<div class="nomeFunzioneFrame">risolviHanoi()</div>' +
        '<div class="variabiliFrame">n=' + n + ' | orig=' + origine +
        ' | dest=' + destinazione + ' | aus=' + ausiliario + '</div>';

    // Inserisci in cima con animazione
    frame.style.opacity = '0';
    frame.style.transform = 'translateY(-10px)';
    contenitoreMemoria.prepend(frame);

    setTimeout(function () {
        frame.style.opacity = '1';
        frame.style.transform = 'translateY(0)';
    }, 10);
}


/**
 * rimuoviFrameMemoria() — Rimuove il frame più recente dalla memoria.
 *
 * PSEUDOCODICE:
 *   1. Prendi il primo figlio del contenitore memoria
 *   2. Aggiungi la classe 'inUscita' (sfondo rosso scuro — flash)
 *   3. Dopo 300ms, rimuovi dal DOM
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   Quando una funzione termina, il suo stack frame viene "deallocato"
 *   (cioè la memoria viene liberata). L'animazione in rosso rappresenta
 *   visivamente questa liberazione: la memoria "lampeggia" in rosso
 *   prima di scomparire.
 */
function rimuoviFrameMemoria() {
    if (!contenitoreMemoria) return;

    const frameInCima = contenitoreMemoria.firstElementChild;
    if (!frameInCima) return;

    // Animazione di uscita (flash rosso)
    frameInCima.classList.add('inUscita');

    setTimeout(function () {
        if (frameInCima.parentNode) {
            frameInCima.remove();
        }
    }, 300);
}


/* ==========================================================================
 *  SEZIONE 9: ANIMAZIONE SPOSTAMENTO DISCHI
 * ========================================================================== */

/**
 * spostaDiscoAnimato(nomeOrigine, nomeDestinazione)
 * Sposta il disco in cima al piolo di origine verso il piolo di destinazione,
 * con animazione visiva a 3 fasi che simula il movimento reale:
 *
 *   Fase 1 - SALE:   il disco si solleva sopra il piolo di origine
 *   Fase 2 - VOLA:   il disco si sposta orizzontalmente verso il piolo destinazione
 *   Fase 3 - SCENDE: il disco scende nella posizione finale sul piolo destinazione
 *
 * COME FUNZIONA (per lo studente):
 *   1. Leggiamo la posizione attuale del disco sullo schermo con getBoundingClientRect()
 *   2. Togliamo il disco dal flusso normale e lo rendiamo "fixed" (posizione assoluta sullo schermo)
 *   3. Lo spostiamo in alto (sopra tutti i pioli) con una transizione CSS
 *   4. Lo spostiamo orizzontalmente sopra il piolo di destinazione
 *   5. Lo spostiamo in basso nella posizione di arrivo
 *   6. Lo rimettiamo nel flusso normale del DOM (appendChild)
 *
 * NOTA TECNICA:
 *   getBoundingClientRect() restituisce le coordinate di un elemento
 *   relative alla finestra del browser (viewport). Usiamo queste coordinate
 *   per posizionare il disco con position:fixed durante il volo.
 *
 * @param {string} nomeOrigine — 'A', 'B' o 'C'
 * @param {string} nomeDestinazione — 'A', 'B' o 'C'
 */
async function spostaDiscoAnimato(nomeOrigine, nomeDestinazione) {
    // Trova i pioli nel DOM
    const pioloOrigine = document.getElementById('piolo' + nomeOrigine);
    const pioloDestinazione = document.getElementById('piolo' + nomeDestinazione);

    if (!pioloOrigine || !pioloDestinazione) return;

    // Prendi il disco in cima al piolo di origine
    const disco = pioloOrigine.lastElementChild;
    if (!disco) return;

    // Leggi il numero del disco
    const numeroDisco = disco.dataset.dimensione;

    // Leggi la velocita' dallo slider
    const velocita = Number.parseInt(sliderVelocitaHanoi.value, 10);

    // Durata di ogni fase dell'animazione (in ms)
    // Usiamo 1/3 della velocita' scelta, con un minimo di 200ms
    // per garantire che l'animazione sia visibile
    const durataFase = Math.max(Math.floor(velocita / 3), 200);

    // Convertiamo in secondi per la proprieta' CSS transition
    const durataCss = (durataFase / 1000) + 's';

    // --- SALVA le dimensioni originali del disco ---
    // generaDischi() imposta width, height, borderRadius e backgroundColor
    // come stili inline. Dobbiamo salvarli PRIMA del volo e ripristinarli DOPO,
    // altrimenti il disco perde le sue dimensioni e collassa nel piolo.
    const larghezzaOriginale = disco.style.width;
    const altezzaOriginale = disco.style.height;

    // --- PREPARAZIONE: calcola le coordinate ---
    // getBoundingClientRect() restituisce la posizione dell'elemento
    // sullo schermo (left, top, width, height)
    const rectDisco = disco.getBoundingClientRect();
    const rectPioloDestinazione = pioloDestinazione.getBoundingClientRect();

    // Posizione iniziale del disco (dove si trova ora)
    const inizioLeft = rectDisco.left;
    const inizioTop = rectDisco.top;

    // Larghezza e altezza del disco (servono per centrarlo)
    const larghezzaDisco = rectDisco.width;
    const altezzaDisco = rectDisco.height;

    // Posizione Y "in alto" — sopra il piolo, 60px sopra l'area dei pioli
    const areaPioli = document.querySelector('.hanoiAreaPioli');
    const rectArea = areaPioli
        ? areaPioli.getBoundingClientRect()
        : { top: 100 };
    const quotaVolo = rectArea.top - 20;

    // Posizione X di destinazione — centrato sopra il piolo destinazione
    const destinazioneLeft =
        rectPioloDestinazione.left +
        (rectPioloDestinazione.width / 2) -
        (larghezzaDisco / 2);

    // Posizione Y di destinazione — calcoliamo dove atterrera' il disco
    // Contiamo quanti dischi ci sono gia' sul piolo destinazione
    const dischiSulDestinazione = pioloDestinazione.children.length;
    // Ogni disco occupa circa 32px (28px altezza + 4px margine)
    const altezzaImpilata = dischiSulDestinazione * 32;
    // Il disco atterra sopra la pila esistente, partendo dal fondo del piolo
    const destinazioneTop =
        rectPioloDestinazione.bottom - altezzaImpilata - altezzaDisco - 10;

    // --- FASE 0: Glow iniziale (evidenzia il disco che sta per muoversi) ---
    disco.classList.add('discoAttivo');
    await attendi(Math.min(durataFase, 150));
    disco.classList.remove('discoAttivo');

    // --- ESTRAI il disco dal flusso e rendilo "fixed" ---
    // Salviamo la larghezza originale (perche' position:fixed la resetta)
    disco.style.width = larghezzaDisco + 'px';
    disco.style.height = altezzaDisco + 'px';

    // Posizioniamo il disco ESATTAMENTE dove si trovava prima
    disco.classList.add('discoInVolo');
    disco.style.transition = 'left ' + durataCss + ' ease-in-out, top ' + durataCss + ' ease-in-out';
    disco.style.left = inizioLeft + 'px';
    disco.style.top = inizioTop + 'px';

    // Forza il browser a "registrare" la posizione iniziale
    // prima di applicare la transizione (trucco: forzare il reflow)
    disco.offsetHeight;

    // --- FASE 1: SALE — il disco si solleva sopra i pioli ---
    disco.style.top = quotaVolo + 'px';
    await attendi(durataFase);

    // --- FASE 2: VOLA — si sposta orizzontalmente sopra la destinazione ---
    disco.style.left = destinazioneLeft + 'px';
    await attendi(durataFase);

    // --- FASE 3: SCENDE — il disco cala nella posizione finale ---
    disco.style.top = destinazioneTop + 'px';
    await attendi(durataFase);

    // --- REINSERISCI il disco nel DOM del piolo destinazione ---
    // Rimuoviamo lo stato di volo e RIPRISTINIAMO le dimensioni originali
    // (quelle impostate da generaDischi). Se usassimo '' cancelleremmo
    // gli stili inline originali e il disco perderebbe la sua forma.
    disco.classList.remove('discoInVolo');
    disco.style.left = '';
    disco.style.top = '';
    disco.style.width = larghezzaOriginale;
    disco.style.height = altezzaOriginale;
    disco.style.transition = '';

    // appendChild sposta automaticamente l'elemento dal vecchio genitore
    pioloDestinazione.appendChild(disco);

    // Effetto bounce di atterraggio
    disco.classList.add('discoSpostato');

    // Aggiorna contatore mosse
    numeroDiMosse++;
    aggiornaContatoriHanoi();

    // Aggiungi riga nel log
    aggiungiPassaggioHanoi(
        'logMossa',
        'Sposta disco <span class="evidenziato evMossa">' + numeroDisco +
        '</span> da <strong>' + nomeOrigine +
        '</strong> a <strong>' + nomeDestinazione + '</strong>'
    );

    // Attendi la fine del bounce, poi pulisci
    await attendi(400);
    disco.classList.remove('discoSpostato');
}


/* ==========================================================================
 *  SEZIONE 10: FUNZIONE RICORSIVA PRINCIPALE
 * ==========================================================================
 *
 *  SPIEGAZIONE DETTAGLIATA DELLA RICORSIONE:
 *  ==========================================
 *
 *  La ricorsione è una tecnica in cui una funzione CHIAMA SÉ STESSA
 *  per risolvere un problema più piccolo. Funziona così:
 *
 *  1. CASO BASE (condizione di uscita):
 *     Se c'è 1 solo disco (n === 1), semplicemente spostalo.
 *     SENZA il caso base, la funzione si chiamerebbe all'infinito!
 *
 *  2. CASO RICORSIVO (n > 1):
 *     Per spostare N dischi da A a C usando B come ausiliario:
 *       - Passo 1: Sposta i primi N-1 dischi da A -> B (usando C)
 *       - Passo 2: Sposta il disco N (il piu' grande) da A -> C
 *       - Passo 3: Sposta i N-1 dischi da B -> C (usando A)
 *
 *  RELAZIONE DI RICORRENZA:
 *  ========================
 *  T(1) = 1
 *  T(n) = 2 · T(n-1) + 1
 *       = 2^n - 1           (somma geometrica)
 *
 *  COMPLESSITÀ:
 *    - Tempo: O(2^n)
 *    - Spazio stack: O(n)
 * ========================================================================== */

/**
 * risolviHanoi(n, origine, destinazione, ausiliario, livello)
 * Risolve ricorsivamente il problema della Torre di Hanoi.
 *
 * @param {number} n — Numero di dischi da spostare
 * @param {string} origine — Piolo di partenza ('A', 'B' o 'C')
 * @param {string} destinazione — Piolo di arrivo
 * @param {string} ausiliario — Piolo di appoggio temporaneo
 * @param {number} livello — Profondità della ricorsione
 */
async function risolviHanoi(n, origine, destinazione, ausiliario, livello) {

    // ---- CONTROLLO INTERRUZIONE COOPERATIVA ----
    if (fermaAnimazioneHanoi) return;

    // ---- PUSH SULLO STACK ----
    aggiungiChiamataStack(n, origine, destinazione, ausiliario, livello);
    aggiungiFrameMemoria(n, origine, destinazione, ausiliario, livello);
    aggiornaContatoriHanoi();
    aggiornaInfoMemoria();

    // =================================================================
    //  CASO BASE: n === 1 (un solo disco da spostare)
    // =================================================================
    if (n === 1) {
        aggiungiPassaggioHanoi(
            'logCasoBase',
            'Caso base: n=1 -> sposta disco 1 da ' + origine + ' a ' + destinazione
        );

        await spostaDiscoAnimato(origine, destinazione);

        // ---- POP DALLO STACK ----
        rimuoviChiamataStack();
        rimuoviFrameMemoria();
        aggiornaContatoriHanoi();
        aggiornaInfoMemoria();

        return;  // La ricorsione si "srotola" da qui
    }

    // =================================================================
    //  CASO RICORSIVO: n > 1
    // =================================================================

    // ---- PASSO 1: Sposta n-1 dischi da ORIGINE ad AUSILIARIO ----
    aggiungiPassaggioHanoi(
        'logRicorsione',
        'Passo 1: sposta ' + (n - 1) + ' dischi da ' + origine +
        ' a ' + ausiliario + ' usando ' + destinazione
    );
    await risolviHanoi(n - 1, origine, ausiliario, destinazione, livello + 1);

    if (fermaAnimazioneHanoi) return;

    // ---- PASSO 2: Sposta il disco N da ORIGINE a DESTINAZIONE ----
    aggiungiPassaggioHanoi(
        'logMossa',
        'Passo 2: sposta disco ' + n + ' da ' + origine + ' a ' + destinazione
    );
    await spostaDiscoAnimato(origine, destinazione);

    if (fermaAnimazioneHanoi) return;

    // ---- PASSO 3: Sposta n-1 dischi da AUSILIARIO a DESTINAZIONE ----
    aggiungiPassaggioHanoi(
        'logRicorsione',
        'Passo 3: sposta ' + (n - 1) + ' dischi da ' + ausiliario +
        ' a ' + destinazione + ' usando ' + origine
    );
    await risolviHanoi(n - 1, ausiliario, destinazione, origine, livello + 1);

    // ---- POP DALLO STACK ----
    rimuoviChiamataStack();
    rimuoviFrameMemoria();
    aggiornaContatoriHanoi();
    aggiornaInfoMemoria();
}


/* ==========================================================================
 *  SEZIONE 11: FUNZIONI DI CONTROLLO
 * ========================================================================== */

/**
 * avviaHanoi() — Avvia la simulazione della Torre di Hanoi.
 *
 * PSEUDOCODICE:
 *   1. Se animazione già in corso, esci
 *   2. Imposta i flag di stato
 *   3. Disabilita i controlli
 *   4. Resetta tutti i contatori
 *   5. Calcola mosse previste (2^n - 1)
 *   6. Svuota i pannelli visivi
 *   7. Rigenera i dischi
 *   8. Lancia la ricorsione con await
 *   9. Mostra messaggio di completamento/interruzione
 *  10. Riabilita i controlli
 */
async function avviaHanoi() {
    if (animazioneHanoiInCorso) return;

    animazioneHanoiInCorso = true;
    fermaAnimazioneHanoi = false;

    // Disabilita i controlli
    if (sliderNumeroDischi) sliderNumeroDischi.disabled = true;
    if (sliderVelocitaHanoi) sliderVelocitaHanoi.disabled = true;
    if (btnAvviaHanoi) btnAvviaHanoi.disabled = true;

    // Resetta i contatori
    numeroDiMosse = 0;
    profonditaAttuale = 0;
    profonditaMassima = 0;
    contatoreFrameTotali = 0;

    // Calcola mosse previste
    const numeroDischi = Number.parseInt(sliderNumeroDischi.value, 10);
    mossePreviste = Math.pow(2, numeroDischi) - 1;
    aggiornaContatoriHanoi();

    // Svuota i pannelli
    if (contenitoreCallStack) contenitoreCallStack.innerHTML = '';
    if (contenitoreMemoria) contenitoreMemoria.innerHTML = '';
    if (logPassaggiHanoi) logPassaggiHanoi.innerHTML = '';

    // Rigenera i dischi
    generaDischi(numeroDischi);

    // Messaggio di inizio
    aggiungiPassaggioHanoi(
        'logInizio',
        'Avvio Torre di Hanoi con <strong>' + numeroDischi +
        '</strong> dischi — Mosse previste: <strong>' + mossePreviste + '</strong>'
    );

    // Lancia la ricorsione!
    await risolviHanoi(numeroDischi, 'A', 'C', 'B', 0);

    // Messaggio finale
    if (fermaAnimazioneHanoi) {
        aggiungiPassaggioHanoi(
            'logFine',
            'Interrotto dopo ' + numeroDiMosse + ' mosse.'
        );
    } else {
        aggiungiPassaggioHanoi(
            'logFine',
            'Completato! ' + numeroDiMosse +
            ' mosse eseguite (previste: ' + mossePreviste + ').'
        );
    }

    // Riabilita i controlli
    if (sliderNumeroDischi) sliderNumeroDischi.disabled = false;
    if (sliderVelocitaHanoi) sliderVelocitaHanoi.disabled = false;
    if (btnAvviaHanoi) btnAvviaHanoi.disabled = false;
    animazioneHanoiInCorso = false;
}


/**
 * fermaHanoi() — Interrompe la simulazione in corso.
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   Non possiamo "uccidere" una funzione in esecuzione in JavaScript.
 *   Usiamo un approccio "cooperativo": impostiamo un flag,
 *   e la funzione risolviHanoi controlla questo flag PRIMA di ogni mossa.
 *   È come alzare una bandierina che dice "fermati appena puoi".
 */
function fermaHanoi() {
    fermaAnimazioneHanoi = true;
}


/**
 * resetHanoi() — Riporta la simulazione allo stato iniziale.
 *
 * PSEUDOCODICE:
 *   1. Se animazione in corso, fermala prima
 *   2. Attendi 350ms per dare tempo all'animazione di fermarsi
 *   3. Svuota call stack, memoria e log
 *   4. Resetta tutti i contatori
 *   5. Rigenera i dischi nella posizione iniziale
 *
 * SPIEGAZIONE PER LO STUDENTE:
 *   Il delay di 350ms è necessario perché fermaHanoi() imposta solo un flag.
 *   La funzione ricorsiva ha bisogno di un po' di tempo per "accorgersi"
 *   del flag e terminare.
 */
function resetHanoi() {
    if (animazioneHanoiInCorso) {
        fermaHanoi();
    }

    setTimeout(function () {
        // Svuota i pannelli
        if (contenitoreCallStack) contenitoreCallStack.innerHTML = '';
        if (contenitoreMemoria) contenitoreMemoria.innerHTML = '';
        if (logPassaggiHanoi) logPassaggiHanoi.innerHTML = '';

        // Resetta le variabili globali
        numeroDiMosse = 0;
        mossePreviste = 0;
        profonditaAttuale = 0;
        profonditaMassima = 0;
        contatoreFrameTotali = 0;
        animazioneHanoiInCorso = false;
        fermaAnimazioneHanoi = false;

        aggiornaContatoriHanoi();
        aggiornaInfoMemoria();

        // Rigenera i dischi
        const numeroDischi = Number.parseInt(sliderNumeroDischi.value, 10);
        generaDischi(numeroDischi);

        // Riabilita i controlli
        if (sliderNumeroDischi) sliderNumeroDischi.disabled = false;
        if (sliderVelocitaHanoi) sliderVelocitaHanoi.disabled = false;
        if (btnAvviaHanoi) btnAvviaHanoi.disabled = false;
    }, 350);
}


/* ==========================================================================
 *  SEZIONE 12: MENU LATERALE
 * ========================================================================== */

/**
 * gestisciMenuLaterale() — Aggiunge i listener per il menu laterale.
 * Identica alla versione in app.js per coerenza nell'esperienza utente.
 */
function gestisciMenuLaterale() {
    const menuLaterale = document.getElementById('menuLaterale');
    const btnApriMenu = document.getElementById('btnApriMenu');
    const btnChiudiMenu = document.getElementById('btnChiudiMenu');
    const overlayMenu = document.getElementById('overlayMenu');

    if (btnApriMenu) {
        btnApriMenu.addEventListener('click', function () {
            menuLaterale.classList.add('aperto');
            overlayMenu.classList.add('attivo');
        });
    }

    if (btnChiudiMenu) {
        btnChiudiMenu.addEventListener('click', function () {
            menuLaterale.classList.remove('aperto');
            overlayMenu.classList.remove('attivo');
        });
    }

    if (overlayMenu) {
        overlayMenu.addEventListener('click', function () {
            menuLaterale.classList.remove('aperto');
            overlayMenu.classList.remove('attivo');
        });
    }
}


/* ==========================================================================
 *  SEZIONE 13: INIZIALIZZAZIONE (DOMContentLoaded)
 * ==========================================================================
 *  Questo listener si attiva quando tutto l'HTML è stato caricato.
 *  È il punto di ingresso dell'applicazione.
 * ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {

    // --- Pulsanti di controllo ---
    btnAvviaHanoi = document.getElementById('btnAvviaHanoi');
    btnFermaHanoi = document.getElementById('btnFermaHanoi');
    btnResetHanoi = document.getElementById('btnResetHanoi');

    // --- Slider e span valori ---
    sliderNumeroDischi = document.getElementById('sliderNumeroDischi');
    sliderVelocitaHanoi = document.getElementById('sliderVelocitaHanoi');
    valoreNumeroDischi = document.getElementById('valoreNumeroDischi');
    valoreVelocitaHanoi = document.getElementById('valoreVelocitaHanoi');

    // --- I 3 pioli ---
    pioloA = document.getElementById('pioloA');
    pioloB = document.getElementById('pioloB');
    pioloC = document.getElementById('pioloC');

    // --- Pannelli di visualizzazione ---
    contenitoreCallStack = document.getElementById('contenitoreCallStack');
    contenitoreMemoria = document.getElementById('contenitoreMemoria');

    // --- Contatori ---
    contatoreMosse = document.getElementById('contatoreMosse');
    contatoreMossePreviste = document.getElementById('contatoreMossePreviste');
    contatoreProfondita = document.getElementById('contatoreProfondita');
    contatoreProfonditaMax = document.getElementById('contatoreProfonditaMax');
    contatoreFrameAttivi = document.getElementById('contatoreFrameAttivi');

    // --- Log dei passaggi ---
    logPassaggiHanoi = document.getElementById('logPassaggiHanoi');

    // --- Event listener pulsanti ---
    if (btnAvviaHanoi) {
        btnAvviaHanoi.addEventListener('click', avviaHanoi);
    }
    if (btnFermaHanoi) {
        btnFermaHanoi.addEventListener('click', fermaHanoi);
    }
    if (btnResetHanoi) {
        btnResetHanoi.addEventListener('click', resetHanoi);
    }

    // --- Event listener slider ---
    if (sliderNumeroDischi) {
        sliderNumeroDischi.addEventListener('input', function () {
            const nuovoValore = Number.parseInt(sliderNumeroDischi.value, 10);
            if (valoreNumeroDischi) {
                valoreNumeroDischi.textContent = nuovoValore;
            }
            if (!animazioneHanoiInCorso) {
                generaDischi(nuovoValore);
            }
        });
    }

    if (sliderVelocitaHanoi) {
        sliderVelocitaHanoi.addEventListener('input', function () {
            const nuovoValore = Number.parseInt(sliderVelocitaHanoi.value, 10);
            if (valoreVelocitaHanoi) {
                valoreVelocitaHanoi.textContent = nuovoValore + ' ms';
            }
        });
    }

    // --- Inizializzazione ---
    gestisciMenuLaterale();
    generaDischi(3);
});
