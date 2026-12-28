How to change or add a move (needs Node and ffmpeg; run everything from this folder)
0. First time only: npm install playwright && npx playwright install chromium
1. Edit moves.js. Each move is one block, named as in the first column of clips.txt.
2. node render.cjs sheet 240 whisk         quick check: 12 small stills across the loop, in frames/sheet-whisk.
3. node render.cjs full 720 whisk          draws every frame.
4. bash encode.sh whisk cherry 86 sam-whisk-it   one line of clips.txt: move, background, still-picture frame, file name.
   The clips land in out/. Copy the ones you want to keep into Mascot/Animations.
mascot-moves.js is the mascot code from the website plus spins, flips, grabbing hands and extra faces.
