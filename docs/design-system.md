# CallCrew design system (2026 revamp)

Light "daylight" pages with "after-hours" night bands. Bold, never loud.

## Palette
| Token | Value | Use |
| --- | --- | --- |
| paper | `#F2F0E9` | Page background |
| card | `#FBFAF6` | Scene cards |
| ink | `#0E1116` | Text, primary buttons, night bands, the call console |
| ink-2 / ink-3 | `#454A52` / `#5F636A` | Body / meta text (AA on paper) |
| accent (signal cobalt) | `#2B44F0` | Live dots, timecodes, the *emergency* word, focus rings |
| accent-hi | `#93A2FF` | Accent on night surfaces (AI speaker, waveform) |

One accent, used as a signal, never as a fill.

## Type (self-hosted in `assets/fonts`)
- Display: **Instrument Serif** 400 + italic, tight leading (0.88–0.95), italic accent word.
- Body/UI: **Hanken Grotesk** variable 400–700. Tabular numerals for phone numbers, prices and timers.

## Motif: the call line
- Every section opens with a **timecode cue** (`00:00 ∿── LABEL`): the page reads like one call, from answer to text.
- Waveforms (CSS bars, `transform: scaleY` only) mark live audio: hero console, scene card, closing CTA.
- A hairline "line" with a waveform burst and a travelling dot sits under the hero.

## Hero demo
- Plain HTML + CSS; `assets/site.js` (deferred, ~5 KB) only toggles classes on a timeline (~12 steps per 27 s loop) and a 1 s timer.
- Pauses off-screen, on hidden tabs and with the Pause button. Reduced motion or Save-Data shows the finished call as a still frame. Without JS the still frame shows too.
- Script is based on the demo agent's triage flow and its real owner-SMS template; generic roles only.

## Rhythm
- Container 1240px, gutters 20/40px. Sections 96px (mobile) to 160px (desktop).
- Radii: 28px console and tiers, 26px cards, pills fully round. No browser-default controls (custom FAQ accordion, pause button).
- Always-visible call CTA: sticky nav button on desktop, bottom dock under 900px.
