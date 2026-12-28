How to change or add a move (needs Node with Playwright, and ffmpeg; run from this folder)
1. Edit moves.js. Each move is one block, named as in the first column of clips.txt.
2. node render.cjs full 720 whisk          draws every frame. Fix the Playwright path at the top of render.cjs first.
3. bash encode.sh whisk cherry 86 sam-whisk-it   one line of clips.txt: move, background, still-picture frame, file name.
   The clips land in out/.
mascot-moves.js is the mascot code from the website plus spins, flips, grabbing hands and extra faces.
