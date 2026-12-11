# Banchi 2

Un piccolo gioco per browser: sei la maestra di una quinta elementare e devi
**spostare i banchi per separare i bambini che chiacchierano**.

## Regole

- La classe è vista dall'alto. Nei primi due livelli i banchi sono a ferro di cavallo
  (singolo e doppio), poi in tre file rivolte verso la LIM.
- I banchi dello **stesso colore** (e simbolo) sono di bambini vivaci.
  Due di loro chiacchierano se sono **nella stessa fila** e tra loro **non c'è un altro banco**:
  una casella vuota non basta. Su file diverse non chiacchierano.
- Un ostacolo tra due banchi li separa: pilastro, armadio, cestino, pianta o la sedia
  dell'insegnante di sostegno (una sola per classe, girata di lato rispetto alle sedie degli alunni).
- I banchi color legno sono di bambini tranquilli.
- Si trascina un banco (con il mouse o con il dito) in una casella libera. I banchi non volano:
  scivolano sul pavimento e si fermano contro gli altri banchi, le sedie, gli ostacoli, la cattedra e i muri.
- Tra una fila e l'altra un banco con la sua sedia non passa: per cambiare fila serve il posto libero
  proprio davanti o dietro. Davanti alla prima fila, a sinistra della cattedra, c'è spazio per spostarsi di lato.
- Nel ferro di cavallo i banchi sui lati guardano verso il centro: un banco che arriva su un lato
  si gira da solo. Chiacchierano i vicini lungo la U, anche nell'angolo; chi è di fronte, no.
- Per il resto i banchi non si ruotano e non vanno nelle caselle da cui la LIM non si vede (a righe).
- Scopo: zero chiacchiere con il minor numero di mosse. L'obiettivo indicato è il numero di
  mosse di una soluzione trovata dal generatore: si può fare meglio?

Ci sono 10 livelli di difficoltà crescente. Ogni classe è generata partendo da una classe
già sistemata e mescolandola con mosse lecite, quindi ha sempre una soluzione; le classi
troppo facili per il livello vengono scartate. In corridoio, ogni tanto, passa qualcuno. L'indirizzo (`?livello=3&classe=12345`) identifica la classe,
quindi si può condividere.

La classe, la disposizione e i nomi dei bambini sono tutti inventati:
nessun riferimento a persone, scuole o luoghi reali.

## Lingue

Italiano (originale), inglese, francese, spagnolo, portoghese, cinese e arabo: la lingua
segue le preferenze del browser (se nessuna corrisponde, inglese) e si può forzare con
`?lang=fr` nell'indirizzo. Le traduzioni sono state generate con l'IA, e la finestra
"Aiuto" lo dice. In arabo l'interfaccia va da destra a sinistra; la pianta resta uguale.

## Come app

Il gioco si può installare sul telefono, sul tablet o sul computer: nel menu del browser
scegli «Installa app» o «Aggiungi a schermata Home». Si apre a schermo intero, in orizzontale,
senza le barre del browser, e funziona anche senza rete.

## Sviluppo

JavaScript puro (moduli ES) + SVG, senza dipendenze né build.

```sh
npm start      # server locale su http://localhost:8000
npm test       # test della logica (node --test)
```

- `js/core.js`: regole, livelli e generazione casuale (senza DOM)
- `js/game.js`: disegno della pianta, trascinamento e interfaccia
- `js/corridor.js`: chi passa in corridoio (solo decorazione)
- `js/i18n.js`: traduzioni
- `manifest.webmanifest`, `sw.js`, `icons/`: installazione come app e gioco senza rete
- `tests/`: test delle regole e della risolvibilità dei livelli

Pubblicazione: GitHub Pages dal branch `main`, cartella principale.
