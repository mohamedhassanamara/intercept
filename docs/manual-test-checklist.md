# Manual device checklist

Run these checks on a physical iOS and Android device using a development build. Mark each item after confirming the expected result. Permission prompts may differ by platform.

| # | Check | Expected result |
| ---: | --- | --- |
| 1 | Complete first-run setup with a quit date, daily cigarette count, and pack price. | Setup completes and the Today screen shows the saved quit time and baseline. |
| 2 | Close and relaunch the app after setup. | Settings and progress remain intact. |
| 3 | Check the smoke-free timer, cigarettes avoided, and money saved. | Values update from the quit time and configured smoking details. |
| 4 | Log a slip with a cigarette count, trigger, and plan. | The slip appears in the log; the timer does not reset and the smoke-free percentage adjusts. |
| 5 | Complete the slip flow with optional fields left blank. | The flow remains usable and records the slip without a crash. |
| 6 | Start an SOS session and follow the breathing phase. | The paced breathing guidance runs, with haptic feedback at phase changes when enabled by the device. |
| 7 | Use the color Stroop game during the focus phase. | Answers can be selected and the session continues to the next phase. |
| 8 | Switch the focus game to Numbers and answer several rounds. | Number prompts are readable and answer feedback works without relying on color. |
| 9 | Hold and release the ride anchor during breathing and voice phases. | The anchor responds to touch and gives its release warning; it rests during the focus game. |
| 10 | Finish a full SOS session. | Completion is recorded once as a resisted craving. |
| 11 | Start and finish another SOS session, including a rapid tap on completion if possible. | Each completed session adds only one resisted craving. |
| 12 | Open the voice-note settings and grant microphone permission when prompted. | The app can record and save a voice note. |
| 13 | Deny microphone permission, then revisit voice-note setup. | The app handles denial without crashing and explains or exposes a way to retry through settings. |
| 14 | Play the saved voice note in the SOS voice phase, then relaunch and try again. | Playback works and the saved recording remains available after relaunch. |
| 15 | Open a milestone detail card and follow its source link. | The card shows its source and the link opens the corresponding public-health page. |
| 16 | Take a milestone selfie after granting camera permission. | The front camera opens, a selfie can be captured, and the photo remains associated with the milestone. |
| 17 | Deny camera permission and try the selfie action again. | The app handles denial without crashing and does not leave a broken or inaccessible camera screen. |
| 18 | Configure and enable a danger-window reminder; allow notifications when prompted. | The reminder is scheduled locally for the configured time, and tapping a delivered reminder opens SOS. |
| 19 | Navigate the main screens and SOS with VoiceOver (iOS) or TalkBack (Android). | Controls have understandable labels and roles, text remains readable, and core actions can be completed without relying on color alone. |
