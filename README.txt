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

Version 14: AI Form Coach (Beta)
- The regular workout remains available without the camera or internet after the regular assets are cached. All GIFs and voice settings are unchanged.
- To use AI: open on HTTPS (GitHub Pages) or localhost, choose front/rear camera, press Enable AI camera, and grant permission. The MediaPipe Tasks Vision 0.10.21 JavaScript/WASM and Pose Landmarker Lite model are loaded on demand from jsDelivr and Google Storage. The AI feature needs an internet connection to load; it is not included in the offline precache. No account or API key. Frames are processed in the browser, not uploaded or saved by Daily10. Browser or OS voice services may separately require internet.
- Place the camera securely, with one person in view. Follow the front/side camera placement hints. For floor exercises, use a low camera position. Do not reposition a camera while holding weights. Start the regular workout. AI analysis pauses during rests. Camera shuts down on pause, reset, workout completion or when the page is hidden. Re-enable manually after a pause or returning to the app.
- The model estimates landmarks; heuristic geometry checks are not a trained exercise-classification or medical-assessment system. No numerical form score. Feedback is limited to visible joint positions and sustained deviations. Several movements (including dead bugs, calf raises, floor press, reverse flyes, and stretching) have limited tracking rather than comprehensive corrections. It cannot verify spinal loading, grip, weight, balance, breathing, pain, or safe range of motion. Confidence gating may withhold feedback for obstructed joints or unsuitable angles. The rep counter is an estimate for selected movements only (jumping jacks, goblet squats, push-ups, floor press, overhead press, triceps extensions, curls, rows and glute bridges); holds and other exercises are not counted. The end-of-workout summary lists observed time, estimated reps where supported and spoken reminders; it is not a form rating. It is not stored. AI reminders use the selected voice and speed, when ordinary voice coaching is enabled; they do not interrupt a current spoken cue. Stop exercising if you experience pain or dizziness.
- Testing: JavaScript syntax, simulated workout transitions for all weekdays, synthetic pose geometry and confidence checks, repetition state machine and simulated camera error cleanup passed. Actual camera/model inference was not verified: the test environment blocks CDN access and browser navigation. Test on a real device before relying on the feature.

Version 15: Regular voice coaching and AI spoken posture reminders are independent, always-selectable preferences. Both use the selected voice and speed. Preview is available outside workouts and reports speech errors. A browser without speech synthesis cannot produce audio; written instructions and visual AI feedback remain available. Try the published HTTPS site in a supported browser if audio is unavailable. The camera, workout intervals, and GIFs are unchanged.

Version 16: regular voice coaching is checked by default on page load. Users may still turn it off. AI spoken reminders remain checked by default; camera activation is still opt-in.


V17 GUIDED START
Each non-rest interval waits for speech completion, then (if AI camera requested) approximate starting-position checks for 850 ms, then a 3-second countdown. Losing pose during countdown restarts setup. Manual bypass is explicit; unavailable speech requires reading and pressing Continue. Camera-off mode uses speech and countdown only. Ten minutes of timed intervals are preserved; preparation adds time. Beta checks cannot guarantee safe form.

V18 POSITION COACH
During the starting-position stage, AI spoken reminders describe the intended setup plus specific visible mismatches or missing landmarks. First reminder follows about 750 ms of stable mismatch, with at least eight seconds between setup prompts; the countdown waits for speech to finish. Separate setup reminder timing resets each interval. On-screen guidance appears near the timer and in the camera panel. Footer displays version 18. The rules cannot verify grip, load, actual floor contact, or all aspects of posture.

V19 REP TRACKING
- Choose Lite, Full (default), or Heavy in AI tracking quality before enabling the camera. The preference is saved on this device. Full and Heavy may automatically fall back to Lite after sustained slow inference. Model downloads are on demand; camera processing remains local. The indicator reports active model, measured pose checks per second and landmark visibility, not accuracy.
- Repetition estimates for 18 dynamic movements use exercise-specific joint geometry, preferred 3D world angles with image-angle fallback, smoothed measurements, stable start/target/return zones and brief occlusion recovery. Squat-to-press requires a squat and then an overhead press before returning to rack position. Dead bugs and suitcase march count each side individually. Side planks display estimated tracked hold time; stretching is timed only.
- Two similar shorter excursions can conservatively lower the target for later repetitions during that interval; those initial shorter excursions are not retroactively counted. This is a heuristic, not a clinical range-of-motion calibration. Counts may be incorrect for partial reps, obstructed limbs, nonstandard camera angles, or movement variations. Use +1 / -1 during timed dynamic exercises to correct the estimate, including when the camera is off. Counts cannot go below zero.
- Pose detection aims for up to about 30 checks per second, depending on device speed, video frame rate and browser. Frame-rate adaptation and Lite fallback prioritize responsiveness. The exact prior starting-position checks and guided countdown remain in place. No changes to exercise times, voice settings, or animations. Footer and service-worker cache are version 19.
- Verification: Node syntax and simulated counter sequences passed. Actual model downloads, camera tracking, frame rates and rep-count accuracy on real movements have not been verified; browser navigation was blocked in this environment. Compare counts against manually counted repetitions before relying on them.
