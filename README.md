# Blackjack

A two-deck, single-player game with hit and stand controls.

## Run locally

Use Node.js 22.12+ and npm.

```sh
npm ci
npm run dev
```

Use `npm run build` for a production build. Open with `?lang=tr` for Turkish.

[Main component](src/components/lab/blackjack/Blackjack.svelte)

## Credits

The dealing and card motion are a Svelte adaptation of [beUI Card Dealer](https://beui.dev/components/blocks/card-dealer) by Saurabh Chauhan, copyright 2026. See the [MIT notice](src/components/lab/blackjack/BEUI-LICENSE.txt). Game rules and scoring are in [blackjack.ts](src/components/lab/blackjack/blackjack.ts).
