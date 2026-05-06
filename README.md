# OMS Mobile

A React Native mobile app for managing orders, built with Expo. Connects to the [OrderManagement ASP.NET Core API](/backend) backed by PostgreSQL.

## Features

- Browse all orders with status badges and pull-to-refresh
- View full order detail including line items and total
- Create a new order with multiple items
- Edit an existing order — customer name, status, and items
- Delete an order with confirmation

## Tech stack

| Layer | Library |
|---|---|
| Framework | Expo SDK 54 / React Native 0.81 |
| Navigation | React Navigation 7 (native stack) |
| HTTP client | Axios |
| Language | TypeScript |

---

## Prerequisites

- **Node.js** 20+
- **npm** 10+
- **Expo Go** app installed on your iPhone (free on the App Store)
- The **OrderManagement backend** running and reachable on your local network (see below)

---

## Backend setup

The mobile app talks to an ASP.NET Core API on port `5000`. Before starting the mobile app:

1. Make sure Docker is running and the PostgreSQL container is up.
2. Open `appsettings.json` in the backend project and confirm the Kestrel endpoint is bound to all interfaces:

```json
"Kestrel": {
  "Endpoints": {
    "Http": { "Url": "http://0.0.0.0:5000" }
  }
}
```

3. Start the backend (F5 in Visual Studio, or `dotnet run` in the project folder).
4. Verify it is listening on all interfaces — not just localhost:

```bash
netstat -ano | findstr ":5000"
# Should show  0.0.0.0:5000  LISTENING
# Not          127.0.0.1:5000
```

---

## Mobile app setup

### 1. Clone and install dependencies

```bash
git clone <your-repo-url>
cd oms-mobile
npm install
```

### 2. Configure the API URL

Copy the example env file and fill in your machine's local IP address:

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder:

```
EXPO_PUBLIC_API_BASE_URL=http://192.168.1.x:5000
```

To find your machine's local IP:

```bash
# Windows
ipconfig
# Look for "IPv4 Address" under your Wi-Fi adapter

# macOS / Linux
ifconfig | grep "inet "
```

> Your iPhone and your PC must be on the **same Wi-Fi network**.

### 3. Start the dev server

```bash
npx expo start --clear
```

A QR code will appear in the terminal.

---

## Running on your iPhone with Expo Go

1. Open the **Camera** app on your iPhone and point it at the QR code.  
   Alternatively, open **Expo Go** → tap **Scan QR Code**.
2. The app will bundle and launch on your phone (first load takes ~30 seconds).
3. Any time you save a file the app hot-reloads automatically.

**Shake your iPhone** inside Expo Go to open the developer menu (reload, inspect errors, etc.).

---

## Project structure

```
oms-mobile/
├── src/
│   ├── api/
│   │   ├── client.ts          # Axios instance (reads EXPO_PUBLIC_API_BASE_URL)
│   │   └── orders.ts          # GET / POST / PUT / DELETE wrappers
│   ├── navigation/
│   │   └── AppNavigator.tsx   # Stack navigator, screen registration
│   ├── screens/
│   │   ├── OrderListScreen.tsx    # Screen 1 — order list with pull-to-refresh
│   │   ├── OrderDetailScreen.tsx  # Screen 2 — order detail + delete
│   │   ├── CreateOrderScreen.tsx  # Screen 3 — create order form
│   │   └── EditOrderScreen.tsx    # Screen 4 — edit order form
│   └── types/
│       └── index.ts           # Shared TypeScript types and interfaces
├── .env                       # Local env vars (git-ignored)
├── .env.example               # Template — copy to .env and fill in your IP
└── App.tsx                    # Entry point
```

---

## API endpoints used

| Method | Endpoint | Screen |
|---|---|---|
| GET | `/api/orders` | Order List |
| GET | `/api/orders/:id` | Order Detail |
| POST | `/api/orders` | Create Order |
| PUT | `/api/orders/:id` | Edit Order |
| DELETE | `/api/orders/:id` | Order Detail |

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Failed to load orders" on launch | Check `.env` IP matches your machine's Wi-Fi IP |
| App loads but API calls fail | Backend may be binding only to `127.0.0.1` — see backend setup above |
| QR code scan does nothing | Ensure iPhone and PC are on the same Wi-Fi (not a guest network) |
| Stale data after editing | Pull down to refresh, or navigate away and back |
| Metro bundler errors after `npm install` | Run `npx expo start --clear` to reset the cache |
