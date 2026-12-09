# Payment Gateway

A demo payment gateway for smart locks. Scan a lock's QR code, pay for a time plan, then lock and unlock as often as you like until the timer runs out. When time ends, the lock shuts until you pay again.

> **Demo only.** The QR scan and payments are simulated. No real money moves and no real lock is controlled.

## How it works

```
Scan  →  Choose plan  →  Pay  →  Lock/Unlock + timer  →  Time over  →  Scan
(fake QR)  (30m–3h)    (popup)                          (10 s, then back)
```

1. **Scan:** tap *Scan QR code*. The app opens the first free lock.
2. **Choose a plan:** 30 min, 1 h, 2 h or 3 h (longer plans are cheaper per hour).
3. **Pay:** UPI, Card or Net banking (simulated).
4. **Use the lock:** see the countdown, toggle Lock/Unlock, or add more time.
5. **Time over:** the lock shuts automatically and the app returns to the scan page after 10 seconds.

**Key idea:** the app stores the session's end time (`endAt`), not a running counter. The timer is `endAt - now`, so refreshing the page can't reset it.

## Features

- Time-based pricing, with a separate hourly rate per lock
- Live countdown with progress bar
- Lock/Unlock works only while time remains
- Auto-lock when time ends
- Extend a running session
- Multiple locks, each with its own session
- Sessions saved in `localStorage` (survive a refresh)
- Mobile-first layout with automatic dark mode

## Tech stack

React 18 · Vite 5 · Tailwind CSS 3 · `localStorage` (no backend)

## Getting started

Requires **Node.js 18+**.

```bash
git clone https://github.com/<your-username>/timelock-pay.git
cd timelock-pay
npm install
npm run dev
```

Open the address printed in the terminal (usually `http://localhost:5173`).

| Command | Purpose |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run dev -- --host` | Same, but reachable from your phone on the same Wi-Fi |
| `npm run build` | Build for production (`dist/`) |
| `npm run preview` | Preview the production build |

## Testing

**Test payment details** (all payments are simulated, nothing real is charged, and these are fake values for testing only):

**UPI**

| Field | Example values |
|---|---|
| UPI ID | `test@upi`, `demo@okaxis`, `user@ybl`, `john@paytm` |

**Card**

| Field | Example values |
|---|---|
| Card number | `4111 1111 1111 1111` (Visa), `5555 5555 5555 4444` (Mastercard), `6011 1111 1111 1117` (Discover) |
| Name | Any name, e.g. `Test User` |
| Expiry | Any future date, e.g. `12/28` |
| CVV | Any 3 digits, e.g. `123` |

**Net banking**

| Field | Example values |
|---|---|
| Bank | Pick any bank from the list (e.g. SBI, HDFC, ICICI, Axis). No login needed. |

If a field is rejected, check the format: 16 digits for the card, `MM/YY` for expiry, 3 digits for the CVV, and `name@bank` for the UPI ID.

**Test "Time over" quickly:** after paying, press `F12`, open the Console and run:

```js
const k = 'timelock_demo_v1', a = JSON.parse(localStorage.getItem(k));
const id = Object.keys(a)[0];
a[id].endAt = Date.now() + 10000;
localStorage.setItem(k, JSON.stringify(a));
location.reload();
```

**Reset all data:** `localStorage.clear(); location.reload();`

## Project structure

```
src/
├── main.jsx          entry point
├── App.jsx           shows scan page or lock page
├── FakeQR.jsx        demo QR picture
├── storage.js        locks, plans, prices, session storage
├── styles.css        Tailwind + colour variables
└── pages/
    ├── ScanPage.jsx  scan screen
    ├── LockPage.jsx  plans, timer, lock/unlock, time over
    └── PayModal.jsx  payment popup
```

## Configuration

Edit `src/storage.js`:

| Setting | Changes |
|---|---|
| `LOCKS` | Add, remove or rename locks; set hourly `rate` |
| `PLANS` | Plan length, label and price `factor` (`price = rate × factor`) |
| `OVER_SECONDS` | How long "Time over" shows (default 10) |

Colours are CSS variables in `src/styles.css` (`--ink`, `--paper`, `--brass`, `--go`, `--stop`).

## Troubleshooting

- **"Application Control policy has blocked this file" (Windows):** `package.json` already swaps Rollup and esbuild for WebAssembly versions. If it still happens, delete `node_modules` and `package-lock.json`, run `npm install`, and keep Vite at `^5.4.11` (don't upgrade to Vite 8).
- **Page looks unstyled:** check `npm ls tailwindcss` shows 3.4.x, the colour block in `styles.css` starts with `:root`, and the config files sit next to `package.json`. Restart the dev server and hard refresh (Ctrl+Shift+R).
- **`does not provide an export named 'App'`:** use `import App from "./App.jsx";` (no curly braces).
- **Doesn't work on `localhost`:** try `http://127.0.0.1:5173` and make sure `vite.config.js` has no `server.host`.
- **Odd behaviour:** clear saved data (see Testing).

## Limitations & future work

**Limitations**
- Timer and lock state live in the browser, so a user could change their device clock. A real product needs a backend that checks `endAt` on every unlock.
- Payments and QR codes are simulated.
- Sessions are deleted after "Time over", so there is no payment history.

**Future improvements**
- Node/Express backend for prices, sessions and lock rules
- Real payment gateway (Razorpay/Stripe) with webhooks
- Login and admin dashboard
- Real lock control (MQTT/Bluetooth) and camera QR scanning

## License

MIT