# Pushy Balloon

An endless balloon arcade game. Push the balloon up before it drifts into the bottom spikes, but don't push it into the top row. The distance counter goes up as long as you stay in the air.

## Play in a browser

Use Node.js 22.12 or newer:

```sh
cd web
npm ci
npm run dev
```

Open the URL Vite prints. Flight begins immediately and restarts automatically when the balloon pops, just as in the original. Press **Space**, click, or tap to push. The web port uses the original 320 × 568 portrait playfield, sprites, and backgrounds. It saves your longest flight locally without adding an onscreen record.

The balloon grows when pushed, but cannot grow indefinitely. On longer flights, birds cross the playfield, the spike rows narrow the gap, and periodic winds change how quickly the balloon drifts.

Run `npm test` for the simulation tests and `npm run build` to produce a static site in `web/dist/`. Run `npm run preview` to preview that build.

## Run as an iOS app

The Capacitor project uses the same built web game and has no separate gameplay code. On macOS with Xcode 26 or newer:

```sh
cd web
npm ci
npm run build
npx cap sync ios
npx cap open ios
```

Select the **App** scheme and an iPhone simulator, then click **Run**. For a physical device, configure your development team and signing in Xcode. Rebuild the web game and run `npx cap sync ios` after changing it. The original Objective-C project is separate and is not needed to build this port.
