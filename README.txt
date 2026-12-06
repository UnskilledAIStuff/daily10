DAILY 10 — INSTALLATION
Windows: extract the ZIP. Open a terminal in this folder and run:
  py -m http.server 8000 --bind 127.0.0.1
Open http://localhost:8000 in Edge or Chrome. Use the browser's Install app option or the in-app Install button if shown. Python must be installed first. Wait for the initial page to load and reload once before testing offline.
Phone: publish the contents of this folder to an HTTPS static hosting service (for example GitHub Pages). Open the HTTPS URL on the phone. Android Chrome: menu > Install app or Add to Home screen. iPhone Safari: Share > Add to Home Screen. Open once online before going offline. A plain local network HTTP address will not enable service worker offline support on a phone.
The app stores weekly completions in browser storage on each device. No account or sync. Skipped sessions do not count as complete. Keep the app visible; background timers and speech may be suspended by the operating system. Voice availability and offline speech depend on the device. No external libraries.

Version 2: locally stored looping schematic exercise GIFs. Tap an exercise name to preview it. Rest intervals show the upcoming movement. Illustrations are simplified, not professionally reviewed form instruction.

Version 4: seven AI-generated photorealistic exercise animations replace schematic GIFs; thirteen schematic animations remain. AI-generated form has not been professionally reviewed.

Version 5: dead bugs now uses a photorealistic animation. Eight human-style animations, twelve schematic animations remain.

Version 7: all 20 exercise, warm-up and cooldown animations use AI-generated photorealistic human demonstrations. GIFs are embedded in index.html for offline playback, with matching standalone assets in gifs/. Exercise form has not been professionally reviewed.

Version 8: restored the eight original full-frame animated GIFs that were mistakenly cropped. The other twelve full-frame GIFs are retained. Exercise and preview images preserve their intrinsic aspect ratio. Cache updated.

Version 10: warm-up now uses the Jumping jacks label and matching full-frame animated GIF. The warm-up remains 60 seconds. Service worker cache updated.

Version 11: optional voice coaching announces how to perform every exercise, warm-up and cooldown; rest announcements name the next movement, halfway prompts specify how to switch sides, and pausing/resetting/muting cancels speech. Written form tips appear under the demonstration. Voice availability depends on the browser and installed voices. The original workout intervals and GIFs are unchanged.

Version 12: GitHub-friendly layout. Extract this ZIP and upload its contents, not the ZIP itself. All 20 GIFs are stored once in gifs/ and referenced by app.js. The service worker precaches all assets for offline use after a successful initial online load. Use a local HTTP server or GitHub Pages; no single-file HTML preview is included. Voice coaching and workouts are unchanged.

Version 13: Voice coaching settings offer a choice of installed/browser English voices, a speech speed slider (0.75x to 1.50x, default 1.00x) and a preview button (available while the workout is stopped). The selected voice and speed are saved locally. If a voice is unavailable, the default is used. Online voices may need internet. Coaching remains opt-in via the existing checkbox. Changes apply to the next spoken cue; slow coaching may be interrupted by the next timed prompt. All GIFs and workout durations are unchanged.
