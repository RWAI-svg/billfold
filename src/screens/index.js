// The screens, by route name.
export const START_SCREEN = "home";
export const SCREENS = {
  "home": { name: "Home", load: () => require('./home.json') },
  "home-card-info": { name: "Home--Card Info", load: () => require('./home-card-info.json') },
  "home-transactions": { name: "Home--Transactions", load: () => require('./home-transactions.json') },
  "home-send-money": { name: "Home--Send Money", load: () => require('./home-send-money.json') },
  "home-payment": { name: "Home--Payment", load: () => require('./home-payment.json') },
};
