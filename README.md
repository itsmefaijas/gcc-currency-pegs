# GCC Currency Pegs

An offline currency converter for the Gulf. Five Gulf currencies (and the Jordanian dinar) are fixed to the US dollar, so their cross rates never change: this page converts between them with no internet and no API key.

**Live demo:** https://itsmefaijas.github.io/gcc-currency-pegs/

## Features

- AED, SAR, QAR, RO (Omani rial), BHD, JOD and USD at their official pegs
- Converted amount to every currency at once
- KWD, PHP, EGP, EUR and GBP with today's rate that you type (saved on your device)
- Exchange-fee box to estimate what a bank or exchange house will really pay
- Correct decimals per currency (3 for RO, BHD, KWD, JOD)
- Type the amount as a **sum** (for example `250 + 120`)
- **Ready reckoner** table for round amounts, printable for a shop counter
- **Sending money home**: how much to pay so a set amount arrives, after the % fee and a fixed fee
- **Compare exchange houses**: type each one's rate and fee and see which gives your family the most

## Peg rates (units per 1 USD)

| Currency | Rate |
|---|---|
| UAE dirham (AED) | 3.6725 |
| Saudi riyal (SAR) | 3.75 |
| Qatari riyal (QAR) | 3.64 |
| Omani rial (RO) | 0.3845 |
| Bahraini dinar (BHD) | 0.376 |
| Jordanian dinar (JOD) | 0.709 |

The Kuwaiti dinar follows an undisclosed basket, so it is treated as floating.

## Use it in code

```js
const Pegs = require('./pegs.js');
Pegs.convert(1, 'OMR', 'AED');               // { value: 9.55, rate: 9.5514..., decimals: 2 }
Pegs.convert(1, 'OMR', 'KWD', { KWD: 0.307 }); // needs a rate for floating currencies
```

## Run locally

Open `index.html` in a browser. Tests: `node --test` (Node 18+).

## Note

Rates are official pegs, not the buy/sell rates a bank offers. Not financial advice.

## License

MIT © Faijas · AutoTechServe
