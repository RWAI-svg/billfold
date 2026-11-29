# Billfold

A mobile wallet interface built with React Native, Expo and Expo Router, running in the browser.

It is an interface demo: there is no account, payment or server behind it, and every name,
company and amount is made up.

## Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/home.png" width="180" alt="Home"/><br/><sub>Home</sub></td>
    <td align="center"><img src="screenshots/card-info.png" width="180" alt="Card info"/><br/><sub>Card info</sub></td>
    <td align="center"><img src="screenshots/transactions.png" width="180" alt="Transactions"/><br/><sub>Transactions</sub></td>
    <td align="center"><img src="screenshots/send-money.png" width="180" alt="Send money"/><br/><sub>Send money</sub></td>
    <td align="center"><img src="screenshots/payment.png" width="180" alt="Payment"/><br/><sub>Payment</sub></td>
  </tr>
</table>

## Screens

| Screen | Address | What is on it |
|---|---|---|
| Home | `/home` | Card with balance, recent transactions |
| Card info | `/home-card-info` | Services, offers, shops |
| Transactions | `/home-transactions` | Income, expense and a weekly chart |
| Send money | `/home-send-money` | Contacts and a search box |
| Payment | `/home-payment` | Bill categories and companies |

Tapping moves between screens. The search boxes accept text but do not filter.

## Run

```bash
npm install
npm run build
npm run serve
```

Then open <http://localhost:8082>. `npm test` runs the checks. Only the browser version has
been tried; Android and iOS builds have not.

## How it works

- `src/screens/*.json`: each screen as shapes, text, pictures and tap areas, converted from a design file
- `src/sketch/`: draws a screen and handles taps
- `src/app/`: one route per screen
- `assets/`: pictures and icon

## Design credit

Based on **"iOS Cryptocurrency Wallet"** by **Atiqur Rahaman**
([design](https://dribbble.com/shots/10541859-Mobile-Wallet-Concept-Sketch-Freebie), [Sketch App Sources](https://www.sketchappsources.com/free-source/4346-mobile-wallet-cryptocurrency-concept-sketch-freebie-resource.html)), with a new name, colors, sample
data and pictures. The source of the design states no license: confirm with the designer before
any commercial use.

The code is under the [MIT License](./LICENSE); see [NOTICE](./NOTICE).
