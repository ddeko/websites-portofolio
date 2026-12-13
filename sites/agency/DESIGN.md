# Trayek: design notes

Fictional brand and motion studio in Kemang, Jakarta. *Trayek* is the Indonesian word for a
public-transport route (and the permit an angkot needs to run one).

## Concepts considered
| | Idea | Anchor | O/F/Fe/P |
|---|---|---|---|
| A. Place | The site is an angkot route: every chapter is a stop, every stop repaints the whole page in a Jakarta transit livery | Jakartans read angkot by colour and route number before words | 4 / 5 / 4 / 2 |
| B. Material | Everything is a keyframe on a timeline, the page is a dope sheet | motion design tooling | 3 / 4 / 3 / 4 |
| C. Formal | One variable typeface whose width axis is the only hierarchy | kinetic type | 3 / 3 / 5 / 4 |

Picked A, stole C for the type system (Archivo, width axis carries hierarchy and motion).

## Concept card
- Idea: a studio site you ride; each chapter is a stop and the whole page changes livery.
- Metaphor: Jakarta angkot, Metromini, Kopaja and busway liveries, route boards, conductors.
- Signature: livery change (one global palette on `<html>`, set by the chapter in view),
  plus the hero headline whose letters stretch and swell on the width axis like a sign painted on
  a passing bus (idle wave, pointer proximity, scroll speed).
- Emotion: loud, cheerful, in control.
- Motion verb: pull in, pull away (horizontal, expo in-out, a bus leaving the stop).
- Screenshot: the orange hero with the stretched headline and the route board.

## System
- Liveries (ground / ink / accent): aspal #ebeae4/#141414, mikrolet #57b8e8/#0a1824,
  metromini #f5822a/#170d05, kopaja #127a43/#fff, busway #1f3fa0/#fff, malam #0f1013/#f1f0ea.
- Type: Archivo variable (wdth 62 to 125, wght 100 to 900). Display wide and heavy, labels
  condensed uppercase (route board voice), text at width 100.
- Shape: square blocks; pills only for route badges and buttons.
- Hovers: nav letters slide sideways; CTAs flood from the left; work images peel their
  livery duotone off sideways to true colour; the cursor ring grows into a route placard with the
  project preview.
- Reduced motion / no JS: each chapter paints its own livery statically; no wave, no smooth
  scroll, no cursor follower, no view transition.
- Imagery: Unsplash placeholders via Picsum, unified by a livery duotone.
