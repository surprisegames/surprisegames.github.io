# The Night Train: design handoff

Approved by Matt (14–15.12.2026) in the SurpriseGames project. Design reference only, not the game.

- `prototype.html`: playable prototype (one file, fonts embedded). `?demo=7&view=arrive|chapter|journal|ticket` jumps to a screen.
- `chapters.json`: story 1, 30 chapters (stations 1–30), choices (suspect points), unique ticket teases, clues, 3 endings, engine rules.
- `chapters-return.json`: story 2 "The Return Journey", 30 new cities (Grand Tour stations 31–60, or the second journey). Rule: no text is ever shown twice in the same form.
- `rules-A4.png`: approved one-page rules. `sample-round.png`: approved round.
- `city-style-options.png`: Matt chose **C** (dark city silhouette with lit windows behind the arrival sign).
- `layouts-*.png`: prototype in the 4 layouts.
- `sim.py`: amount splitting + simulation (101,000 journeys, 0 errors).
- Palette: #2a0a14, #4a1424, #1c060d, copper #f0b192 / #c0704f, paper #f8e6dc, ink #3a0e1b. Fonts: Playfair Display, Cormorant Garamond, Caveat, Inter.

## Second journey: The Time Train (Matt chose B, 17.12.2026)
- `time-train.json`: 30 chapters in the story.js format plus `year` and `diff` (then/now difference the player taps on the split arrival scene). Suspects K/P/S. 0 duplicate texts across both stories.
- `second-journey-options.png`: option B is the chosen look.
- `chapters-return.json` is shelved, not to be built.
