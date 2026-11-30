# Neha & Sabarish's wedding invitation

A responsive React + Vite app with the original invitation artwork and a single RSVP form. Responses go to Google Sheets through Google Apps Script. There is no application server or database to host.

## Run locally

Use Node.js 22.12 or newer.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To verify the app:

```sh
npm test
npm run build
npm run preview
```

## Connect Google Sheets

The app defaults to the Apps Script URL previously used by this site. The URL is public configuration, not a credential. To use a new sheet, or update the receiver:

1. Open the response spreadsheet in Google Sheets (or create a blank sheet).
2. Open **Extensions → Apps Script** and paste the contents of [`Code.gs`](<wedding-site (1)/apps-script/Code.gs>).
3. Choose **Deploy → New deployment → Web app**, execute as **Me**, and allow access to **Anyone**. Authorize the spreadsheet access. For an existing deployment, choose **Manage deployments → Edit → New version → Deploy** to preserve its URL.
4. If the URL changed, copy `.env.example` to `.env.local` and set `VITE_RSVP_SCRIPT_URL` to the `/exec` URL. Restart Vite after changing it.
5. For GitHub Pages, set the repository Actions variable `VITE_RSVP_SCRIPT_URL` to the same URL, then run the deployment workflow. Vite embeds this setting at build time.

Each response adds one row with the name, attendance choice, additional guest count, guest names, and submission time. The receiver serializes writes, validates fields, and protects formula-like input. The existing response summary is retained. The browser only shows success after the receiver returns `{ "ok": true }`; there is no preview mode that pretends a response was saved.

Use the public `/exec` deployment, not `/dev`, and keep access set to **Anyone** so guests can submit without signing in. Google redirects the JSON response to `script.googleusercontent.com`; the client follows that redirect. If confirmation fails, check deployment permissions and the Apps Script execution log. A lost connection after a save can leave an unconfirmed row, so check the sheet before repeatedly submitting the same response.

To obtain an Excel workbook, open the Google Sheet and choose **File → Download → Microsoft Excel (.xlsx)**.

## Deploy

The existing GitHub Pages workflow now installs dependencies, runs the form/receiver tests, builds React, and uploads only `dist/`. Pull requests run validation without deploying. Pushes to `main` deploy through the existing Pages setup; select **GitHub Actions** as the Pages source in repository settings.

Relative asset paths support both `/WeddingSite/` and a custom domain. The original artwork remains in `wedding-site (1)/img/`; only images imported by React are included in the build. `src/App.jsx` contains the invitation and form components, `src/styles.css` contains responsive styling, and `src/rsvp.js` handles validation and submission.

## Envelope animation

`src/EnvelopeIntro.jsx` and `src/envelope.css` recreate the original burgundy envelope, gold palm seal, script lettering, and corner foliage as separate layers. Clicking or pressing Enter/Space releases the seal, opens the flap, and lifts the invitation. The visible card then moves and scales into the exact position of the middle section's card as the envelope fades, completing in about 3.5 seconds. The destination stays hidden until the transfer finishes. On mobile, the underlying page positions the card in view before the transfer. Reduced-motion preferences use a brief fade without moving or scrolling the card. The page remains inaccessible to keyboard navigation until opening finishes, then focus moves to the invitation heading without changing the scroll position. Scroll locking and timers are cleaned up when the intro unmounts; resizing during the transfer immediately reveals the responsive destination.

Generated foliage and seal assets, with the final prompts and provenance, are in [`src/assets/envelope/`](src/assets/envelope/README.md). The original `envelope.png` is preserved as the reference.
