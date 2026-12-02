# Simple Chat

A free, private video-meeting app for small groups. One HTML file, no server of your own, nothing to pay for: video and audio go directly between the participants' browsers (WebRTC), and a free Firebase project is used only to introduce them to each other and to carry the chat.

You host your own copy, so you control who can use it. Meetings are protected by a meeting ID plus a password, and the password is never stored anywhere readable (see [Security and privacy](#security-and-privacy)).

Repository: <https://github.com/fruiz500/simple-chat>

## Features

- Group meetings (comfortable up to about 4 to 6 people), with a meeting ID and a real password
- Lecture mode: one presenter (or a few) sends, everyone else only watches, with chat, raise hand, reactions and captions
- Video, audio, screen sharing (on computers), text chat and file sharing (drag a file into the chat)
- Works on phones and tablets in the browser, with a layout for portrait screens
- Camera switching (for example a USB document camera or an overhead camera for teaching)
- Background blur, darkening, lightening or replacement with your own picture
- Use a phone or tablet as an extra camera: a camera-only link, with a QR code to scan
- Enlarge any picture, and move the strip of small pictures to any side of the screen
- Captions and a shareable text transcript (each person's browser transcribes their own voice)
- Raise hand and quick reactions
- Save the chat as a text file
- Record the meeting to a file on your own computer
- No accounts, no installation for the people you invite: they open a link

## What you need

- A Google account (free)
- A computer with [Node.js](https://nodejs.org/) installed, only for the one-time deployment
- About 15 minutes

Everything below uses the free Firebase "Spark" plan. No credit card is needed.

## Installation

### 1. Get the code

```
git clone https://github.com/fruiz500/simple-chat.git
cd simple-chat
```

(Or download the ZIP from GitHub and unpack it.) The folder contains:

| File | Purpose |
| --- | --- |
| `public/index.html` | The whole app |
| `public/tailwind.css`, `fontawesome-subset.css`, `fa-solid-subset.woff2`, `qrcode.js` | Styling, icons and QR code, served with the app |
| `public/` (other files) | Icons, `manifest.webmanifest` and `sw.js`, which let phones install the app |
| `firestore.rules` | Security rules for the database |
| `firebase.json` | Tells the Firebase tool what to deploy |
| `worker/` | Optional Cloudflare Worker for a TURN relay (see [Setting up a TURN relay](#setting-up-a-turn-relay)) |
| `LICENSE` | GNU GPL v3 |

### 2. Create a Firebase project

1. Go to <https://console.firebase.google.com/> and sign in.
2. Click **Create a project** (or **Add project**), give it a name, and decline Google Analytics when asked (the app does not need it).
3. Wait for the project to be created.

### 3. Turn on anonymous sign-in

People who join are signed in anonymously, with no accounts.

1. In the left menu open **Build, then Authentication** (on some console versions it is just **Authentication**). Click **Get started** if asked.
2. Open the **Sign-in method** tab.
3. Click **Anonymous**, switch it **Enable**, and **Save**.

### 4. Create the database

1. In the left menu open **Build, then Firestore Database**, and click **Create database**.
2. Choose the **Standard edition** in **native mode** if you are asked to pick an edition or a mode, pick any location near you, and start in **production mode** (the rules from this repository replace the defaults in step 7).

> **Pitfall: "Datastore mode".** If the console says the project "is set up to use Cloud Firestore in Datastore mode", this project already has a Datastore database and cannot use Firestore this way. Create a new Firebase project (step 2) instead and use that one.

### 5. Register a web app and copy its settings

1. On the project's home page click the **web** icon `</>` ("Add app"), give the app a nickname, and register it. Skip the Firebase Hosting checkbox on this screen.
2. The console shows a block of code containing `const firebaseConfig = { ... }`. Keep that page open, or find it again under **Project settings, General, Your apps**.
3. Open `public/index.html` in a text editor and find this block near the top of the script:

   ```js
   const firebaseConfig = {
       apiKey: "PASTE_apiKey",
       authDomain: "PASTE_authDomain",
       projectId: "PASTE_projectId",
       storageBucket: "PASTE_storageBucket",
       messagingSenderId: "PASTE_messagingSenderId",
       appId: "PASTE_appId"
   };
   ```

   Replace each `PASTE_...` value with the matching value from the console, keeping the quotation marks.

   These values identify your project but do not give anyone control of it. They are visible in any page served from your site by design. What actually protects your data is the rules in step 7.

### 6. Install the Firebase tool and sign in

```
npm install -g firebase-tools
firebase login
```

In the `simple-chat` folder, connect the folder to your project:

```
firebase use --add
```

Choose your project from the list and give it any alias, for example `default`.

### 7. Deploy

```
firebase deploy --only hosting,firestore:rules
```

When it finishes, the tool prints a **Hosting URL** like `https://your-project.web.app`. Open it in two browser windows (or on your computer and your phone), create a meeting in one, and join it from the other with the ID and password.

The first time, your browser asks for permission to use the camera and the microphone. Allow both.

### Optional: a shorter web address

The default address is built from the project ID, which may be long. To get a shorter one:

1. In the console open **Build, then Hosting**, then **Add another site**, and choose a name, for example `mychat`. The address becomes `https://mychat.web.app`.
2. In `firebase.json` add `"site": "mychat"` inside the `"hosting"` block:

   ```json
   "hosting": {
     "site": "mychat",
     "public": "public",
     "ignore": ["firebase.json", "**/.*", "**/node_modules/**"]
   },
   ```

3. Run `firebase deploy --only hosting` again.

Site names are shared by everyone on Firebase, so pick something unlikely to be taken.

### Updating later

After editing `public/index.html`, run `firebase deploy --only hosting`. Phones and browsers sometimes keep the old version for a while: reload the page, or clear the site's data, if a change does not show up.

## Using it

1. Open your site, type your name, and click **Create New Meeting**. Leave the password blank to get a random one, or type your own.
2. The box at the top right shows the meeting ID and password, and has **Copy invite link**. The link contains the ID and password, so whoever opens it joins directly. It hides itself after a few seconds; move the mouse into the top-right corner to bring it back (on a phone, tap the "Meeting Room" box at top left).
3. Send the link to the people you want, by any channel you trust. Anyone with the link, or with the ID and password, can join.
4. The bottom bar has Mute, Video, Camera (if you have more than one), Effects, Chat, Share Screen and **More**. More holds reactions, Raise hand, Captions, Save transcript, Save chat and Record.

### Lecture mode (one to many)

Tick **Lecture (others only watch)**, next to the **Create New Meeting** button, before you click it. (The box only appears when you are creating a meeting; people who join follow the meeting itself.) You become the presenter. The people you invite are viewers: they connect only to you, receive your picture and sound, and send nothing, so their cameras and microphones are never asked for. They can still use Chat, Raise hand, Reactions and Captions, and you see their hands and reactions on their small pictures. A viewer sees only the presenter, with no picture of themselves.

**Letting a viewer speak.** Hover over a viewer's small picture (on a phone, it is always shown) and click its microphone button (a crossed-out microphone means the viewer is muted; a green one means the viewer can speak). The viewer sees "The presenter invites you to speak" and must click **Start speaking** before the microphone opens, so nobody is ever turned on without knowing. The presenter hears the viewer directly, and the presenter's computer mixes the voice into the sound sent to the other viewers, so the whole class hears. The speaker hears only the presenter, so there is no echo. One viewer speaks at a time. Click the button again (or the viewer clicks **Stop**) to end the turn.

- **Invite link:** the usual **Copy invite link** works. **Show QR code (viewers)** shows a code students can scan from a projector.
- **A phone as a document camera** works as before (**Copy camera-only link** or **Show QR code (camera-only)**). In a lecture, that device presents too, and the viewers see it as well as you.
- **Another presenter:** anyone who opens the link with `&present=1` added at the end presents as well. Your own address bar already has it, so do not show your address bar to the class.
- **What it costs you:** your computer compresses your picture once per viewer and uploads one copy per viewer. To keep this manageable the app sends smaller pictures (about 480p for a camera, 720p for a shared screen or a document camera) at 15 frames a second, shares an upload budget of about 6 Mbps among the viewers, and prefers H.264, which many computers encode in hardware. The status line at the top left shows how many are connected, your upload rate, and "computer overloaded" in red if your computer cannot keep up. Roughly 10 to 20 viewers is a realistic range on a modern computer, but this depends on your computer, so try it first with a few phones.
- **Not included:** viewers cannot speak or show their cameras. Questions go through chat, raised hands and captions. For a large audience, use a broadcast service instead.

### Using a phone or tablet as a second camera

In the meeting box click **Copy camera-only link** (or **Show QR code** and scan it). Open it on the phone or tablet and tap **Join**. That device sends only its camera, preferring the rear one, with no microphone and no sound, so there is no echo. Everyone else sees its picture enlarged automatically. Use the thumbtack on any picture to enlarge or reduce it for yourself, and the arrows button on the enlarged picture to move the small pictures to another side.

### Installing the app on a phone

On Android, open your Simple Chat address in Chrome, open the menu and choose **Install app** (or **Add to Home screen**). It then opens full screen from an icon, like any app. It is the same page, so it still needs an internet connection, and it picks up updates automatically. On an iPhone, use Safari's Share button and **Add to Home Screen**.

### Speaker highlight

A green ring appears around whoever is talking. Anyone who finds it distracting can choose **Speaker highlight: turn off** under More. The choice is remembered on that device. The ring stays on for under a second after the voice stops, so short pauses between words do not make it blink.

### Captions and transcript

Each person chooses **Captions: turn on** under More. Their own browser then transcribes their voice and sends the text to the others, and everyone's page keeps all the lines it receives. **Save transcript** writes a text file with times and speaker names, which you can give to an AI assistant to produce minutes. Transcription needs a browser that supports it (Chrome and Edge do; Firefox does not transcribe, but still shows others' captions). In Chrome the audio is processed by Google's speech service, which participants should know.

### Recording

**Record** under More saves a video of the meeting, as you see it, on your own computer. Nothing is uploaded. Everyone sees a red REC mark on the recorder's picture. Stop the recording before closing the tab; leaving the meeting also stops and saves it. Check that your computer handles long recordings before relying on it.

## Settings you may want to change

All of them are near the top of the script in `public/index.html`.

- **TURN relay (`TURN_WORKER`).** Needed when someone behind a strict firewall cannot connect. See [Setting up a TURN relay](#setting-up-a-turn-relay) below.
- **Background effects files.** They load from a public CDN (`SEG_BASE`). To serve them yourself, copy the folder of the npm package `@mediapipe/selfie_segmentation` (version 0.1.1675465747) into `public/mediapipe/` and set `SEG_BASE = 'mediapipe/'`.
- **Other libraries.** Tailwind CSS (built once, only the classes the app uses), a small subset of Font Awesome icons and the QR-code library are served from your own site (`tailwind.css`, `fontawesome-subset.css`, `fa-solid-subset.woff2`, `qrcode.js`), so they cannot go missing. Only the Firebase SDK still loads from Google's CDN. The app needs an internet connection anyway, for Firebase and for the video itself.
- **`appId`.** This is only the name of the top-level folder inside Firestore (`zoom-clone`). If you change it, change it in `firestore.rules` too.

## Setting up a TURN relay

Most connections work with the free STUN servers already in the code. Some networks (universities, companies, some mobile carriers, wifi that keeps devices apart) block direct connections, and then people see "Could not connect" on a picture. The fix is a TURN relay, which forwards the (still encrypted) video for those people only. Everyone else keeps connecting directly, and a small relay icon on a picture shows which connections go through the relay. Relayed video is capped at 500 kbps to keep the traffic down.

This section uses [Cloudflare's TURN service](https://developers.cloudflare.com/realtime/turn/). A small Cloudflare Worker keeps your TURN key secret and gives each browser credentials that expire after 24 hours, so nothing secret goes into `index.html`. The Worker code is in the `worker` folder of this repository.

**Cost.** Check Cloudflare's [current pricing](https://developers.cloudflare.com/realtime/pricing/) before relying on the relay. At the time of writing, Cloudflare's TURN page says relayed traffic is free only when used with their SFU (which Simple Chat does not use), and otherwise costs $0.05 per GB. At the 500 kbps cap that is roughly 0.2 GB per relayed person per hour. Direct connections cost nothing. Look at the usage page in the dashboard after your first relayed calls.

You need a free Cloudflare account and [Node.js](https://nodejs.org) (LTS version) on your computer.

### 1. Create a TURN key

In the Cloudflare dashboard, open **Realtime** (also called Calls), then **TURN Server**, and create a TURN app. The page shows two values. Copy both somewhere private right away; the second may be shown only once:

- **Turn Token ID**: a 32-character code that names the key. Not secret.
- **API Token**: the key's secret. Treat it like a password.

This "API Token" is not the same as the account API tokens under My Profile, API Tokens. You do not need one of those.

### 2. Configure the Worker

Open `worker/wrangler.toml` and set `ALLOWED_ORIGINS` to the address of your app, for example:

```toml
ALLOWED_ORIGINS = "https://your-project.web.app"
```

Use the exact address, starting with `https://` and with no slash at the end. To allow several addresses (for example a custom domain, or `http://localhost:5000` for testing), separate them with commas and no spaces. The Worker refuses requests from any other address, so other sites cannot use your relay.

### 3. Sign in and store the two values

In a terminal, in the `worker` folder:

```
npx wrangler login
npx wrangler secret put TURN_KEY_ID
npx wrangler secret put TURN_KEY_SECRET
```

Run the two `secret put` commands one at a time. Each one prompts "Enter a secret value" (Wrangler calls every stored value a secret):

- for `TURN_KEY_ID`, paste the **Turn Token ID**;
- for `TURN_KEY_SECRET`, paste the **API Token**.

Pasting the wrong value at a prompt is the most common mistake; see the checks in step 5.

### 4. Deploy the Worker

```
npx wrangler deploy
```

The first time, Wrangler asks you to choose a `workers.dev` subdomain (any name you like). It then prints the Worker's address, such as `https://simple-chat-worker.your-name.workers.dev`. A new address can take a few minutes to start working.

### 5. Check the Worker

Open your app in Chrome, open the console (Command-Option-J on a Mac, Ctrl-Shift-J on Windows), and paste:

```js
fetch('https://simple-chat-worker.your-name.workers.dev').then(r => r.text()).then(console.log)
```

You should see a list of `turn:` addresses with a username and credential. If instead you see:

| Reply | Meaning |
| --- | --- |
| `{"error":"TURN credential error","status":404}` | `TURN_KEY_ID` is wrong, or belongs to a key you deleted. Store the Turn Token ID again. |
| `{"error":"TURN credential error","status":401}` (or 403) | `TURN_KEY_SECRET` does not match the key. Store the API Token again. |
| `Forbidden`, or a CORS error | The page's address is not in `ALLOWED_ORIGINS`. |

After changing a stored value, run `npx wrangler deploy` again.

### 6. Point the app at the Worker

In `public/index.html`, near the top of the script, set:

```js
const TURN_WORKER = 'https://simple-chat-worker.your-name.workers.dev';
```

Then `firebase deploy --only hosting`. When someone joins a meeting, the app fetches fresh credentials from the Worker. If the Worker cannot be reached, the app carries on with STUN only and writes "TURN unavailable" in the console.

**Testing the relay.** To see a relayed connection without a strict network, join from a phone on cellular data with wifi off, or check `chrome://webrtc-internals` during a call: a candidate type of `relay` on either side of the selected pair means the call goes through the relay. Do not leave a forced-relay setting (`iceTransportPolicy: 'relay'`) in the deployed file: it sends every call through the relay.

**Other providers.** Any TURN service works. If a provider gives you a fixed username and password instead of a Worker, add an entry with `urls`, `username` and `credential` to `STUN_SERVERS` instead. Those values are then visible to anyone who opens the page, so prefer a provider with a monthly cap or short-lived credentials.

## Security and privacy

- **Media.** Video and audio go directly between browsers over encrypted WebRTC connections. They do not pass through Firebase or any server of yours. A TURN relay, if you add one, only forwards encrypted data.
- **Password.** The password is not stored. The room's database address is a SHA-256 hash of the meeting ID and the password together, so you cannot find the room without knowing both. The rules let a client open a room by its exact address but not list rooms.
- **What the database holds.** For each meeting: the hashed address, participants' display names, the connection setup messages, and the chat text. Chat and signaling stay in the database after the meeting; you can delete old data from the Firebase console at any time. Shared files travel directly between browsers and are not stored.
- **No host controls.** A person who has the ID and password can join, and the app has no host or "waiting room" control to remove people. Treat the invite link like a key and start a new meeting if it leaks.
- **Abuse and costs.** The Spark plan stops working at its daily quota instead of billing you. Anyone who has your site's configuration could in theory write junk to your database until the quota runs out. To limit that, restrict the browser API key to your site's address in the Google Cloud Console (APIs & Services, Credentials), and consider enabling Firebase App Check. Do not upgrade to the pay-as-you-go plan unless you set a budget alert.
- **Free-plan limits (at the time of writing).** Firestore: 50,000 reads and 20,000 writes per day; Hosting: about 360 MB of transfer per day (check the Firebase pricing page for current numbers). Video does not count against these, because it does not go through Firebase.

## Limitations

- Every participant connects to every other one (a "mesh"), so each person uploads one copy of their video per other participant. Beyond about 6 people, quality drops quickly on ordinary connections. This is not a replacement for a conference server. Lecture mode removes the connections between viewers, but the presenter's computer still compresses and uploads one copy per viewer.
- Screen sharing is not possible from phone browsers. A workaround is to mirror the phone screen to a computer (for example with AirPlay on a Mac) and share that window.
- Background effects use a segmentation model that is good, not perfect, around hair and fast movements, and they use noticeable CPU on old computers and phones.
- Speech recognition, recording formats (.webm in most browsers) and some effects differ between browsers. Chrome and Edge are the best tested.
- There is no host role: anyone can start or stop their own captions or recording, and nobody can remove anyone.

## Troubleshooting

| Message or symptom | Cause and fix |
| --- | --- |
| "Paste your Firebase config into the file" | The `PASTE_...` values are still in `index.html`, or your browser is showing an old cached copy. Fill them in, redeploy and reload. |
| `auth/invalid-api-key` | A value in `firebaseConfig` was copied wrongly. |
| `auth/operation-not-allowed` or sign-in errors | Anonymous sign-in is not enabled (step 3). |
| "Missing or insufficient permissions" | The rules were not deployed, or `appId` and the rules disagree. Run `firebase deploy --only firestore:rules`. |
| Console says the project is in Datastore mode | Create a new Firebase project (step 4). |
| People join but "Could not connect" | A network is blocking direct connections. [Add a TURN server](#setting-up-a-turn-relay). |
| An Android phone always connects through the relay, even on the same wifi | Android 17 blocks apps from the local network unless allowed. Open Settings, Apps, Chrome, Permissions, Nearby devices, and choose Allow. Then reload the page. |
| Two devices on the same wifi connect through the relay, or not at all | The router or mesh system keeps wireless devices apart. Turn off "client isolation" or "AP isolation", put both devices on the same network name and mesh node, or use a phone hotspot. |
| No sound from someone | The browser needs a click on the page before it plays sound, or the microphone is muted or blocked in the browser's site settings. |
| Screen sharing only offers browser windows (macOS) | The browser is not allowed to record the screen. Open System Settings (System Preferences on older macOS), Privacy & Security, Screen Recording, tick your browser, then quit it fully (Command-Q) and reopen it. |
| Camera or microphone blocked | Allow them in the browser's site settings for your address, and reload. |
| A change does not appear on a phone | Reload, or clear the site data; phones cache aggressively. |

## Credits and third-party software

Simple Chat loads the [Firebase JS SDK](https://github.com/firebase/firebase-js-sdk) (Apache-2.0) and [MediaPipe Selfie Segmentation](https://github.com/google-ai-edge/mediapipe) (Apache-2.0) from public CDNs at run time. It includes, in `public/`, a stylesheet generated with [Tailwind CSS](https://tailwindcss.com/) (MIT), a subset of [Font Awesome Free](https://fontawesome.com/) (icons CC BY 4.0, font SIL OFL 1.1, code MIT) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) by Kazuhiko Arase (MIT, license text in the file header). Voice transcription uses the browser's built-in Web Speech API.

This project was written with the help of AI assistants.

## License

Copyright (C) 2026 Francisco Ruiz

Simple Chat is free software: you can redistribute it and/or modify it under the terms of the GNU General Public License as published by the Free Software Foundation, either version 3 of the License, or (at your option) any later version.

This program is distributed in the hope that it will be useful, but WITHOUT ANY WARRANTY; without even the implied warranty of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the GNU General Public License for more details.

You should have received a copy of the GNU General Public License along with this program (see [LICENSE](LICENSE)). If not, see <https://www.gnu.org/licenses/>.
