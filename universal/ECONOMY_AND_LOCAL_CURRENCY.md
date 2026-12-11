# Global Homestead Economy and Local Currency

Status: product decision / implementation specification
Target branch: universal-rebuild
Last updated: 2026-12-11

## Owner-approved product decisions

- Global Homestead will have a new, dedicated public website. The existing Roamerica production game must remain available during development and migration.
- Shopping includes both ordinary in-game purchases with earned game currency and optional real-money purchases for selected items.
- The world map uses real-world geography and properly licensed map data.
- Players use the currency associated with their selected home country or current in-game country. The game must never require precise device location to choose a country.
- In-game purchases at recognizable shops (for example, a coffee shop or grocery store) are simulated transactions paid with the player's in-game balance. They do not place real orders with, charge, or imply an affiliation with the real-world merchant.
- Core gameplay remains free. No subscription, paywall, or paid accessibility feature. Real-money purchases are optional and must not be required to earn ordinary game progress.

## Currency and country behavior

1. Store a player's home country as an ISO 3166-1 alpha-2 country code and their preferred currency as an ISO 4217 currency code.
2. Suggest a country from the account's chosen region or browser locale, then let the player confirm or change it. A manual country selector is always available. Request device location only after a player deliberately opens a location-dependent feature and explains why it is needed.
3. Format all displayed prices with locale-aware currency formatting (Intl.NumberFormat) and the selected ISO currency. Do not hard-code `$` as though it identifies one currency.
4. Keep the authoritative wallet balance and transaction ledger on the server. Use integer minor units (for example, cents where the currency has two decimal places) or a rigorously defined decimal representation; never use floating-point arithmetic for authoritative money.
5. Every transaction records player, amount, currency, transaction type, item/service, timestamp, and an idempotency key. The server validates balances and prevents duplicate or negative-value transactions.
6. A player's home-country currency is the default wallet currency. When traveling in-game, local shop prices may be displayed in the destination country's currency, with a clear converted home-wallet total and a server-controlled exchange-rate snapshot. Do not silently change a player's wallet currency.
7. Exchange rates are for game simulation only, are versioned and timestamped, and must be supplied by a permitted data source or a clearly labeled game-defined rate table. Do not imply that the game wallet is a bank account or can be redeemed for real money.
8. Jobs, wages, rent, groceries, fuel, restaurants, services, and shop catalogs use the same economy rules so that prices, receipts, budgets, and player balances remain consistent.

## Two separate purchase systems

### In-game purchases
- Players earn game currency through jobs, careers, deliveries, farming, fishing, competitions, crafting, business activity, and other gameplay.
- They spend it at in-game shops, cafes, restaurants, grocery stores, gas stations, clothing stores, furniture shops, and other locations.
- A simulated receipt updates the in-game ledger and inventory.
- Recognizable real-world business names may be used only after legal review of the specific use. Logos, product photography, trade dress, menus, and other protected assets require appropriate permission or licensing. Otherwise use original fictional businesses and assets.
- Text or imagery must not suggest that a real-world merchant accepts the game's currency or fulfills the simulated order.

### Optional real-money purchases
- Keep real-money purchases separate from the earned-currency wallet and ledger.
- Clearly identify real prices, taxes where applicable, refund rules, and purchase contents before confirmation.
- Use a secure, platform-appropriate payment provider and server-side receipt verification. Never store payment card details in the game.
- Do not sell competitive advantages, required progression, or accessibility. Keep ordinary play viable without payment.
- Launch with this system disabled until payment, tax, privacy, age, consumer-protection, and refund requirements have been reviewed and tested.

## Initial implementation sequence

1. Country/currency profile settings and locale-aware formatting.
2. Server-authoritative wallet and transaction ledger.
3. Starter shop catalog and simulated checkout/receipt.
4. Earned-currency rewards for one working job/activity.
5. Travel display and currency conversion using versioned rates.
6. Optional real-money store only after a separate security and compliance release gate.

## Release safety

- Do not merge this prototype branch into `main` or change the current Roamerica production service as part of this specification.
- Do not claim that a shop, map, payment, or economy feature is live until it is implemented, tested, and deployed.
- Preserve existing player data. Any account or wallet migration requires a backup, a reversible migration plan, and verification.
- The new Global Homestead website and production domain must be provisioned separately; no domain has been purchased or connected by this document.