# Digital Heroes Order Tracker

A two-screen Expo React Native order tracker built for the Digital Heroes mobile developer task.

## Features

- Orders list fetched through a mock API URL
- Pull-to-refresh with loading, empty, and error states
- Colored status chips for every order status
- Order detail screen with an animated vertical status timeline
- Offline handling with in-session cached orders, an offline banner, automatic retry, and manual refresh
- Demo error button for Loom recording
- Visible footer credit linked to `https://digitalheroesco.com`

## Mock API

Seed data lives in `mock-api/orders.json` with 8 orders.

For submission, publish this repo publicly on GitHub, then set:

```bash
EXPO_PUBLIC_ORDERS_API_URL=https://raw.githubusercontent.com/<your-username>/digital-heroes-order-tracker/main/mock-api/orders.json
```

The app currently falls back to the local seeded JSON while the placeholder GitHub URL is still unchanged, which keeps local development smooth before the public repo exists.

## Run Locally

```bash
npm install
npm start
```

Then open the project in Expo Go, an Android emulator, or an iOS simulator.

## Build

For an Expo-hosted preview:

```bash
npx expo publish
```

For an Android build with EAS:

```bash
npx eas build -p android --profile preview
```

## Demo Checklist

1. Open the orders list and pull to refresh.
2. Tap an order to show the detail timeline animation.
3. Tap `Demo Error` to deliberately trigger the error/offline cache state.
4. Turn off the emulator or device network, pull to refresh, and show the offline banner.
5. Turn the network back on and show the app refresh recovering state.

## Submission Fields

- Public GitHub repo: `https://github.com/<your-username>/digital-heroes-order-tracker`
- Mock API URL: `https://raw.githubusercontent.com/<your-username>/digital-heroes-order-tracker/main/mock-api/orders.json`
- Expo/APK link: add after publishing or EAS build
- Loom demo: add after recording
- Live URL: add Expo web or published preview URL
