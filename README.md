# AIVIS — advertising site and presentation

A one-page site in Uzbek (default), Russian and English, plus a 12-slide presentation (PDF) for **AIVIS**,
an Android app that helps blind, deaf and speech-impaired people with AI.

Live address (after publishing): https://mice2600.github.io/aivis/

## Fact sheet (every claim on the site and in the PDF comes from here)

Source: the app project `E:\Programs\aivis` (Flutter). Checked in the code, not taken from the original web mock.

| Fact | Value | Where in the app |
|---|---|---|
| Modes | 7: See (describe), Read, Ask, Find, Walking companion (guard), Hear, Speak | `lib/screens/` |
| Sign language | **not built**, planned | — |
| Languages | Uzbek, Russian, English | `lib/i18n.dart` |
| Ready phrases (Speak) | 12 | `lib/i18n.dart` |
| Text sizes | 3; default is "Large" (index 1) | `lib/app_state.dart` |
| High contrast | black background, yellow `#FFE600` and white | `lib/widgets.dart` |
| Button height | at least 64 px | `lib/widgets.dart` |
| Walking companion | interval 5 / 8 / 12 / 20 s, default 8; on danger it speaks and gives 2 strong vibrations 180 ms apart; the screen stays on | `lib/screens/guard.dart`, `lib/app_state.dart` |
| Camera picture | 720p (`ResolutionPreset.high`), sent only when a button is pressed or while the walking companion runs | `lib/devices.dart` |
| AI | Anthropic Claude Messages API; models Claude Opus 5.5 (default), Sonnet 5.5, Haiku 5.5 | `lib/ai.dart` |
| API key | entered by the user, stored only on the phone (shared_preferences) | `lib/app_state.dart` |
| Speech to text | the phone's own service (usually Google) | `lib/devices.dart` |
| Voice | the phone's text-to-speech; Uzbek may need a voice such as RHVoice | `lib/app_state.dart` |
| History | last 100 answers | `lib/app_state.dart` |
| Tests | 54 automated widget tests (every screen, 3 languages, high contrast, extra-large text) | `test/app_test.dart` |
| APK | about 19 MB (arm64), test build | `AIVIS-arm64.apk` |

**Status (stated honestly on the site and slide 11):**
- Ready: the Android app with 7 modes, 3 languages, history, settings; Claude connection with plain-word errors; 54 tests.
- In testing: **not yet tested on a real phone**; **no request with a real key has been sent to Claude yet**; Uzbek speech recognition and voice depend on the phone.
- Not yet: sign language; Google Play / iPhone; vision without internet; free use without a key.

**What is an example, not a real result:** the answers on the app screenshots, in the "Close your eyes" scenes and on
slides 5–7 were written by hand to show the idea (the site says so next to them and in the footer). The people in the
photos were made with AI (said in the footer). The app screens themselves are real (taken from a web build of the app).

## The live demo

`public/app/` is the real AIVIS app built for the web (`flutter build web --base-href /aivis/app/` in E:\Programs\aivis,
then copied without the `canvaskit` folder, which loads from Google's CDN). It is also the iPhone version: Safari,
Share, Add to Home Screen. Without a key it runs in its demo mode (sample pictures, answers written in advance).
Older notes: visitors can use Hear and Speak
without a key; the vision modes need their own Claude key, which stays in their browser. Built from a scratch copy of
the app with one extra header that Anthropic requires for calls from a web page; the app project itself was not changed.

## Contact details

Edit `src/site.mjs`:

```js
contact: { email: '', phone: '', telegram: '' },
apkUrl: '',
```

While all three contact fields are empty, the contact block is not shown. `apkUrl` adds an "APK" button when filled.

## Commands

```
npm install
node tools/build.mjs                                     # -> dist/
MSYS_NO_PATHCONV=1 node tools/serve.mjs dist 4174 /aivis/ # http://localhost:4174/aivis/
node tools/pdf.mjs uz ru en                              # PDFs + slide JPGs + long JPGs (server must run)
node tools/shots.mjs scratch/shots en 390 844            # section pictures + overflow check
node tools/check.mjs                                     # clicks every interactive part
node tools/publish.mjs                                   # first publish (needs `gh auth login`)
node tools/deploy.mjs                                    # later updates of the live site
```

`tools/images.py` makes the web pictures from the generated photos (`scratch/gen`) and app screenshots (`scratch/app`).

## Files

- `src/i18n.mjs` — every sentence in 3 languages; `src/page.mjs` — the page; `src/deck.mjs` — the slides
- `src/style.css`, `src/app.js` — site look and behaviour; `src/deck.css` — slide look
- `exports/` (not in git) — PDFs, light PDFs, slide JPGs, long JPGs, pictures
