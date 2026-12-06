# Pushy Balloon

An endless balloon arcade game. Push the balloon up before it drifts into the bottom spikes, but don't push it into the top row. The distance counter goes up as long as you stay in the air.

## Play in a browser

Use Node.js 22.12 or newer:

```sh
cd web
npm ci
npm run dev
```

Open the URL Vite prints. Select **Start flight**, then press **Space**, click the playfield, or tap it to push. The game saves your longest flight in this browser when local storage is available. The web port preserves the original portrait playfield, shrinking and growing balloon, scrolling spike rows, and original PNG sprites and backgrounds.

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
