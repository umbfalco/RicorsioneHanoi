<div align="center">

# AlgoritmiExplorer

**Web App didattica per visualizzare e comprendere gli algoritmi**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=flat&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/Licenza-Uso_Didattico-green?style=flat)]()
[![BES/DSA](https://img.shields.io/badge/Accessibilit%C3%A0-BES%2FDSA-blue?style=flat)]()

Classe di concorso **A-041** &mdash; A.S. 2025/2026

[**Demo Ordinamento**](https://umbfalco.github.io/AlgoritmiExplorer/index.html) &nbsp;&bull;&nbsp; [**Demo Torre di Hanoi**](https://umbfalco.github.io/AlgoritmiExplorer/hanoi.html)

</div>

---

## Descrizione

**AlgoritmiExplorer** permette agli studenti di terza e quarta superiore di osservare in tempo reale il funzionamento degli algoritmi attraverso animazioni interattive, log passo-passo e strumenti di analisi della complessit&agrave; computazionale.

> Nessun framework esterno &mdash; solo **HTML5**, **CSS3** e **Vanilla JavaScript**.
> Interfaccia conforme alle linee guida **BES/DSA** (font ad alta leggibilit&agrave;, contrasto elevato, interlinea aumentata).

**Realizzato da:** Prof. **Umberto Falcomat&agrave;**

---

## Pagine dell'applicazione

| Pagina | Contenuto | Link |
|:------:|-----------|:----:|
| **index.html** | Bubble Sort e Selection Sort animati con barre colorate, log dei passaggi, contatori in tempo reale e legenda visiva | [Apri](index.html) |
| **hanoi.html** | Torre di Hanoi con animazione dei dischi, Call Stack visivo, visualizzazione memoria (stack frames con indirizzi fittizi) | [Apri](hanoi.html) |
| docs.html | Documentazione tecnica &mdash; Architettura, funzioni, complessit&agrave; Big-O | [Apri](docs.html) |
| valutazione.html | Rubrica di valutazione delle competenze &mdash; Piano della Prova di Laboratorio | [Apri](valutazione.html) |

---

## Struttura del progetto

```
AlgoritmiExplorer/
|-- index.html            Pagina principale: Bubble Sort e Selection Sort
|-- hanoi.html            Torre di Hanoi con ricorsione animata
|-- app.js                Logica ordinamenti + gestione eventi
|-- hanoi.js              Logica Torre di Hanoi + Call Stack + Memoria
|-- style.css             Stili CSS3 con accessibilita BES/DSA
|-- docs.html             Documentazione tecnica
|-- valutazione.html      Rubrica competenze ministeriali
+-- README.md             Questo file
```

---

## Funzionalit&agrave; principali

| Funzionalit&agrave; | Dettaglio |
|---|---|
| **Bubble Sort e Selection Sort** | Animazioni con evidenziazione di confronti, scambi e posizioni definitive |
| **Torre di Hanoi** | Animazione a 3 fasi (sale, vola, scende) dei dischi tra i pioli |
| **Call Stack visivo** | Blocchi colorati per livello di ricorsione con badge Attiva / Completata |
| **Visualizzazione Memoria** | Stack frames stile debugger con indirizzi esadecimali fittizi |
| **Confronto complessit&agrave;** | Tabella comparativa O(n&sup2;) vs O(2&#8319;) |
| **Log dei passaggi** | Cronologia con pallini colorati per ogni azione dell'algoritmo |
| **Contatori in tempo reale** | Mosse, confronti, scambi, profondit&agrave; ricorsione |

---

## Accessibilit&agrave; BES/DSA

- Font **Arial / sans-serif** ad alta leggibilit&agrave;
- Interlinea minima **1.6**, spaziatura caratteri **0.05em**
- Sfondo crema **#fdfbf7** (non bianco accecante)
- Contrasto elevato conforme **WCAG 4.5:1**
- Navigazione da tastiera con **focus visibile**
- Attributi **ARIA** su tutti i controlli interattivi

---

<div align="center">

**A.S. 2025/2026** &mdash; Laboratorio di Informatica &mdash; Prof. Umberto Falcomat&agrave;

</div>
