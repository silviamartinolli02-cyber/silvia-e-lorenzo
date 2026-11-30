# Silvia e Lorenzo — 5 giugno 2027

Sito statico per GitHub Pages. URL previsto: https://silviamartinolli02-cyber.github.io/silvia-e-lorenzo/

## Pubblicazione
GitHub Settings → Pages → Deploy from a branch → main → / (root).

## Invio privato a Telegram
Il sito non usa un database. La cartella `telegram` contiene la funzione da pubblicare sul proprio account Cloudflare Workers Free. Non caricare token o dati degli invitati nel repository.

1. Creare un Worker con `telegram/worker.mjs` e impostare `ALLOWED_ORIGIN` a `https://silviamartinolli02-cyber.github.io`.
2. Aggiungere come **segreti** `TELEGRAM_BOT_TOKEN` e `TELEGRAM_CHAT_ID`.
3. Pubblicare il Worker e copiare il suo indirizzo HTTPS in `config.js`, come valore di `window.RSVP_ENDPOINT`.
4. Aprire @presenzeslbot e premere Avvia, poi verificare un invio di prova.

La schermata di ringraziamento compare solo dopo la conferma di Telegram. In caso di connessione interrotta dopo la consegna potrebbe arrivare un duplicato: il riferimento nel messaggio permette di riconoscerlo.

Non attivare la condivisione del nuovo QR finché la ricezione su Telegram non è verificata. La versione precedente del sito resta disponibile.
