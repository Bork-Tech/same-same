# Same Same: project handoff

Last updated 28 December 2026.

**For the person:** if your AI tool can open this repo, it will find what it needs by itself. In a normal AI chat, paste or upload this file, say what you want to work on, and upload the files it names when the AI asks for them.

**For the AI:** this is the state of the project and the brand in short. You have none of the earlier chat. If you can open the repo, `AGENTS.md` has the working rules and `docs/DESIGN.md` has the design details. Ask for a file rather than redrawing or guessing what is in it.

## What this is

Two friends are starting matcha pop-ups at parties and events, as a side business. They needed a logo, a mascot, a brand kit and a website that look super modern and slick. First versions of all four are made, plus a set of mascot animations.

## Where things stand

| Thing | State |
|---|---|
| Name "Same Same" | Likely, not confirmed. A quick web search found no matcha business using it. No trademark, domain or social handle check has been done. |
| Logo, mascot, brand kit | Made. No final sign-off from the two friends yet. |
| Mascot names | Sam and Sammy, picked by Tylor. The two friends have not signed off yet. |
| Animations | 13 made. Not on the website or in the brand kit yet, and neither uses the names yet. |
| Website | Made. There is a preview at https://bork-tech.github.io/same-same/, but it hasn't launched. Contact details are fake. |
| Drinks menu | Not final. Recipes are still being tested. |

## Still to do

1. **Check the website on a real phone.** The first version showed a white page on an Android phone. It was rebuilt to load without waiting for the font and to skip heavy 3D on phones. It works on a simulated phone, but nobody has confirmed it on the real one.
2. **Get the friends' decision** on the name, logo, mascots, and the names Sam and Sammy. Their personalities were made up too.
3. **Check the name is free:** trademark, web domain, Instagram.
4. **Replace the fake contact details** (`hello@samesame.example`, `@samesame.example`).
5. **Get the real menu,** plus which milks they use and the real color of the sesame foam. The pictures use guesses.
6. **Confirm the copy that was made up:** the "We bring" and "You bring" lists (including a plug socket nearby), the event types, the three steps, the drink descriptions and the sample replies in the brand kit.
7. **Decide how bookings arrive.** The form only writes a message to copy or email. A form service or booking tool would be needed to send it.
8. **Launch the site:** `AGENTS.md` lists the steps. The preview asks search engines to stay away, and that has to come out first.
9. **Add Sam and Sammy to the website and brand kit:** their names, and any animations worth using.

## The brand

**Idea: same, same, but different.** Everything comes in twos, and one is a little different. The word "same" appears twice at the same height, once narrow and once wide. The background splits where the words meet, green on the left and a second color on the right. When the split moves, one word squeezes as the other stretches. That is the whole look, so don't add other decoration.

**Mascots: "the Sames."** One character twice, with the same face. **Sam** is the tall narrow one, with a green matcha cap and a bamboo whisk: careful, serious about the drink, slow to notice things. **Sammy** is the short wide one, with a pink cap: jumps first, thinks later, loves naps and snacks. Tylor picked the names on 27 December 2026. Their signature move is trading shapes: the caps keep their colors and the bodies swap. They exist in shiny 3D, flat color and one color.

**Symbol:** a flat bar over a wavy bar, meaning "similar to". Use it only when things are too small for the mascots or the name.

**Colors**

| Name | Hex | Use |
|---|---|---|
| Matcha | `#9CC93F` | Always the first color |
| Cherry | `#FF9DBB` | Default second color |
| Ink | `#142008` | All text and lettering |
| Milk | `#FBFCF4` | Backgrounds, and text on ink |
| Sesame | `#E6CC98` | Other second color |
| Ube | `#B79CFF` | Other second color |
| Mango | `#FFB938` | Other second color |

Use matcha plus one second color at a time. The 3D mascot caps are deliberately deeper (`#6FAE16` and `#FF749F`) so they stand out on these backgrounds.

**Font:** Google Sans Flex, free on Google Fonts. Headings are heavy (800 to 900), wide and rounded (the ROND setting at 100). The narrow half of a pair uses width 25 to 50. Body text is weight 450, 16 to 17 px.

**Voice:** short, dry, friendly.

**Rules**
- Never shorten the name to "SS".
- Don't tilt the logo, recolor its letters, or set both words at the same width.
- Don't invent prices, reviews, clients, sourcing or claims such as "ceremonial" or "organic".
- Avoid gradients, emoji and generic bordered card layouts.

## The animations

13 looping clips of Sam and Sammy, 3.6 to 6 seconds each, square, no sound. They are in `Mascot/Animations`, each as a video, a GIF and a see-through sticker (animated WebP). `Mascot/Animations/Page/index.html` shows them all.

| File name | What happens |
|---|---|
| `sam-whisk-it` | Sam whisks a bowl of matcha, then lifts the whisk happily |
| `sam-whisk-toss` | Sam throws the whisk, catches it and twirls |
| `sam-sesame-sneeze` | Sesame lands on Sam's cap and a sneeze blasts it off |
| `sammy-big-flip` | Two hops, then a full somersault |
| `sammy-first-sip` | Sammy finishes an iced matcha in one go |
| `sammy-power-nap` | Sammy sleeps until the snore bubble pops |
| `together-dance-break` | They sway and spin, at 120 beats a minute |
| `together-high-five` | Sammy jumps too low, then makes it |
| `together-stack-up` | Sammy lands on Sam's head and they wobble |
| `together-cheers` | They clink cups, splash and sip |
| `together-peekaboo` | Sammy hides behind Sam but is too wide |
| `together-cherry-catch` | Sammy catches a pair of cherries on the head |
| `together-trade-shapes` | The signature move: bodies swap, caps keep their colors |

Solo Sam clips are on cherry pink, solo Sammy clips are on matcha green, and clips of both use the green and pink split. If music is added to the dance, start it 0.25 seconds in so the dips land on the beat. A few overlaps last a frame or two, such as the straw brushing Sammy's eye.

To change or add a move, use `Source/animations`. Its `README.txt` has the steps, and each move is one block in `moves.js`.

## The drinks

| Drink | Status |
|---|---|
| Matcha with oat milk and sesame cold foam | Real, being tested |
| Hojicha (roasted green tea) with cherry | Real, being tested |
| Classic matcha latte, ube, mango | Filler, made up for the design |

## The website

One page, plain HTML, CSS and JavaScript, no framework. In order: opening screen, mascots, drinks, events, booking form, footer.

- **Opening screen:** two glasses in front of the giant stretching name. Dragging moves the split, and a picker changes the second drink and color.
- **Computers** get live 3D glasses and mascots. **Phones** get pictures of the glasses and a video of the mascots, with a button to load the live mascots.
- **To edit it,** use `Source/site/index.html`. Contact details, drinks, events, steps and lists sit together at the top of its script, under `EDIT HERE`. One line is one drink.
- `Website/index.html` is the finished copy, with the pictures packed inside it. It is large, so don't paste it into a chat. Make changes in `Source/site`, which also runs as it is, then run `python3 Source/scripts/build_site.py` to remake the finished copy.

Keep these when changing it, because they are the white-page fix:
- The font must never hold up the page.
- Phones must not start 3D by themselves.
- If 3D fails, the picture version must stay on screen.

## What's in the repo

| Folder or file | What it holds |
|---|---|
| `START HERE.txt` | Which file to use for what, for non-designers |
| `HANDOFF.md` | This file |
| `README.md` | The front page of the repo, for people |
| `index.html` | The front page of the preview links |
| `AGENTS.md`, `CLAUDE.md` | Instructions that AI tools read by themselves |
| `docs/DESIGN.md` | The design guide, for a designer |
| `docs/images` | Pictures of the whole website, on a computer and a phone |
| `Mascot/Together` | Both characters: still, animated, profile picture. `sames-lockup` is the main logo, with the name |
| `Mascot/Green alone`, `Mascot/Pink alone` | Sam alone and Sammy alone, in 3D, flat and one color |
| `Mascot/Animations` | The 13 moves: `Page`, `Videos`, `GIFs` and `Stickers` |
| `Logos without mascot` | The name, stacked name, symbol and round profile pictures |
| `Brand kit` | The brand guide as a web page. Open `index.html` |
| `Website` | The finished site, ready to upload |
| `Source/site` | The editable site |
| `Source/scripts` | `build_site.py` makes `Website`. The rest drew the logos and mascots, and their folder paths need changing before they run |
| `Source/animations` | The code that draws the 13 moves, with steps in `README.txt` |

Key files for a new chat: this document, `Mascot/Together/sames-lockup.png` and `Mascot/Together/sames-3d.png` for the look, `Source/site/index.html` for website work, and `Source/animations/moves.js` for new moves.
