# Design guide

For anyone picking up the design. This covers how the website and brand work today. For what is decided and what isn't, see [HANDOFF.md](../HANDOFF.md#where-things-stand). For the logos in use, clear space, smallest sizes and don'ts, open `Brand kit/index.html` in a browser.

Nobody outside the project has tested any of this with real customers. Treat the structure and copy as a starting point.

There is no Figma file. To start one, drag in the SVGs from `Mascot` and `Logos without mascot`, and use the values below.

## The idea

**Same, same, but different.** Things come in twos, and one is a little different.

- The word "same" is set twice at the same height, one narrow and one wide.
- The background splits where the words meet: matcha on the left, a second color on the right.
- When the split moves, one word squeezes as the other stretches.

That movement is the look, so new ideas should come from it and not from added decoration. Headlines do the same thing with a narrow line and a wide line: "Same glass, / different drink."

## Color

| Name | Hex | CSS name in the site | Ink on it, contrast |
|---|---|---|---|
| Matcha | `#9CC93F` | `--matcha` | 8.7:1 |
| Cherry | `#FF9DBB` | `--second` (default) | 8.7:1 |
| Sesame | `#E6CC98` | `--second` | 10.9:1 |
| Ube | `#B79CFF` | `--second` | 7.4:1 |
| Mango | `#FFB938` | `--second` | 9.9:1 |
| Milk | `#FBFCF4` | `--milk` | 16.4:1 |
| Ink | `#142008` | `--ink` | |
| Field | `#E9EDDB` | none, form fields only | 14.2:1 |

- Matcha plus one second color at a time. The drinks list is the exception, where each drink has its own column.
- Text is ink on any color, or milk on ink. Don't put milk text on matcha or cherry: the contrast is only 1.9:1 and 1.9:1.
- Flat color, edge to edge. No gradients.
- There is one look for both light and dark mode.

## Type

[Google Sans Flex](https://fonts.google.com/specimen/Google+Sans+Flex), one family for everything, with `system-ui` as the fallback. It is a variable font, and the design depends on its width setting.

| Use | Size | Weight | Width | Rounded (`ROND`) |
|---|---|---|---|---|
| Section headline, wide line | 40 to 104 px, with the screen | 900 | 125 (108 on phones) | 100 |
| Section headline, narrow line | same | 900 | 32 | 100 |
| Small heading | 24 px | 850 | 120 | 100 |
| Buttons | 20 px | 850 | 70, stretching to 140 on hover | 100 |
| Body | 17 px, line height 1.45 | 450 | 100 | 0 |

The big "same same" is not live text. It is drawn by `wordmark.js`, which can make any width between the narrowest and widest cut.

## Layout

- Side margin: 16 to 44 px, 3% of the screen width.
- Space above sections: 56 to 120 px, 8% of the screen width.
- Layout changes at 1080, 860 and 560 px. At 860 px and below, columns become stacked rows.
- Buttons are 60 px tall and pill-shaped. Fields are 56 px tall with 16 px corners. Choice chips are 48 px tall.

## The page, top to bottom

![The website on a computer](images/website-desktop.jpg)

| Section | What it does | How it behaves |
|---|---|---|
| Opening | Says what this is, shows the look, leads to booking | Moving the mouse or dragging moves the split. The picker changes the second color for the whole page |
| Mascots | Introduces "the Sames" | Computers: live 3D that follows the pointer, with four moves. Phones: a video, and a button to load the live pair |
| Drinks | Five drinks, one column each | Hovering or tapping one makes it grow while the others squeeze |
| Events | The bar at a birthday, wedding, office day or market | Choosing one swaps the scene |
| How it works | Ask, Plan, Pour | Still |
| We bring, You bring | What to expect on the day | Still |
| Booking | A form that writes a message as you type | See below |
| Footer | The split wordmark and contact details | The split follows the pointer |

**Booking, step by step.** Event type, date (or "No date yet"), number of people, place and name are required. Drinks and notes are optional. The message fills in beside the form, with blanks for what is missing. "Write my message" checks the form, puts a plain sentence under each problem and moves to the first one. When all is well, the message side widens and offers "Copy message" and "Open in email". **Nothing is sent from the page.** A half-filled form survives a reload in the same tab.

## Motion

Things move like springs, with a small overshoot. Width is what moves: words stretch, boxes don't. With "reduce motion" on, changes happen at once, and the live mascots lose their move buttons.

## Voice

Short, dry, friendly, in sentence case. "Same glass. Slightly pinker." Form errors sound like a person: "Even just the town helps."

## Good places to start

These are open design questions, not agreed plans:

1. **Booking.** Should the form send by itself? What happens after? The customer has to finish the job in another app today.
2. **Trust.** There are no photos, prices, area covered or names of the people behind it, because none were available. What does someone need to see before they ask?
3. **The mascots' names.** Sam and Sammy aren't named on the site or in the brand kit, and the 13 animations aren't used there yet.
4. **Drinks.** The layout was built for five. The real menu may be longer, shorter or have longer names.
5. **Phones.** It has only been checked on a simulated phone.
6. **Accessibility.** Keyboard use, contrast, reduced motion and touch sizes were designed for, but there has been no screen reader test.
