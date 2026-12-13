# Terang (fictional) - design notes

Idea:        On the equator every day is twelve hours long; Terang's whole business is moving that
             daylight into the night. The site runs on one clock: the hour of the sun over Indonesia.
Metaphor:    a solar day on the equator (sunrise 06:00, noon overhead, sunset 18:00, storage at night).
Signature:   the sun-path dial in the home hero. Drag the sun (or use the arrow keys) and the page
             palette, the irradiance shader, the generation counters, battery state and the island
             map terminator all follow the same hour.
Emotion:     bright, optimistic, measured. A control room that happens to be outdoors.
Motion verb: rise from the horizon (reveals clip up from a baseline, buttons fill from the bottom
             like a sunrise, page transitions are a sunrise circle from the bottom edge).
Screenshot:  the dial at 10:30 with the sun mid-arc, counters ticking, the archipelago lit west of
             the terminator.

Driver: `hour` (0..24, WIB). Sources: real Jakarta time on first visit (clamped to daylight so the
first frame is bright), sessionStorage to carry the day across pages, the dial, and an idle clock
running at 60x (one simulated minute per second, pausable). Reduced motion: clock paused, no GL,
content static, the dial still works instantly.

Palette (by role, interpolated across the day, ink fixed for AA):
- ground  dawn #F7ECE6 / noon #F5F8FB / dusk #F6E7DC ; night #101A2F
- tile    white at 72% over ground
- ink     #0E1D35 (night #EEF1F7)
- muted   #46546D (night #AAB4C9)
- signal  #1747C8 cobalt, the only text-level accent
- sun     #E8613F dawn, #F5B400 noon, #E3772A dusk (never text)

Type: Archivo variable (wdth 62..125) for everything; the hero headline width follows irradiance
(condensed at dawn, full width at noon). JetBrains Mono for live data only.

Grid: 12 columns, gutter clamp(16px, 2vw, 28px). Radius: 16px on tiles and media, pill on controls.
Layout families used on home: dial hero (poster), bento data, index list (solutions), asymmetric
pair (projects), statement, footer finale.
