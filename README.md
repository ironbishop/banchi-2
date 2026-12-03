# Banchi 2

Un piccolo gioco per browser: sei la maestra di una quinta elementare e devi
**spostare i banchi per separare i bambini che chiacchierano**.

## Regole

- La classe è vista dall'alto: tre file di banchi rivolte verso la LIM.
- I banchi dello **stesso colore** (e simbolo) sono di bambini vivaci.
  Due di loro chiacchierano se sono **nella stessa fila** e tra loro **non c'è un altro banco**:
  una casella vuota non basta. Su file diverse non chiacchierano.
- Un ostacolo (pilastro, armadio, cestino, pianta) tra due banchi li separa.
- I banchi color legno sono di bambini tranquilli.
- Si trascina un banco (con il mouse o con il dito) in una casella libera. I banchi non si ruotano,
  non si sovrappongono e non vanno nelle caselle da cui la LIM non si vede (a righe).
- Obiettivo: zero chiacchiere con il minor numero di mosse.

Ci sono 8 livelli di difficoltà crescente. Ogni classe è generata a caso, ma ha
sempre una soluzione. L'indirizzo (`?livello=3&classe=12345`) identifica la classe,
quindi si può condividere.

## Sviluppo

JavaScript puro (moduli ES) + SVG, senza dipendenze né build.

```sh
npm start      # server locale su http://localhost:8000
npm test       # test della logica (node --test)
```

- `js/core.js`: regole, livelli e generazione casuale (senza DOM)
- `js/game.js`: disegno della pianta, trascinamento e interfaccia
- `tests/`: test delle regole e della risolvibilità dei livelli

Pubblicazione: GitHub Pages dal branch `main`, cartella principale.
