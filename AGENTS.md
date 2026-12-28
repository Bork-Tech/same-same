# Instructions for AI tools

Same Same is a matcha pop-up for parties and events, run by two friends. This repo holds its logo, mascots, brand kit and website. The people you are helping may not be developers, so explain things in plain words.

Read these before you change anything:

- [HANDOFF.md](HANDOFF.md): what is settled, what is made up, what is left to do, and the brand in short. It is the one source for status.
- [docs/DESIGN.md](docs/DESIGN.md): layout, type, color, components and behavior. Read it for any visual or UX work.

## Rules

- **Don't present guesses as facts.** The name, menu, contact details, "We bring" and "You bring" lists and mascot personalities are not confirmed. Ask for the real thing, or keep it clearly marked as a placeholder.
- **Never invent** prices, reviews, clients, locations, sourcing, or claims such as "ceremonial" or "organic".
- **Don't redraw the logo or mascots.** Use the files in `Mascot` and `Logos without mascot`.
- **Never shorten the name to "SS"** in anything people see. (`SS` in the code is only the wordmark script.)
- **The website must appear even when something fails.** An earlier version showed a white page on an Android phone. So the font must never hold up the page, phones must not start 3D unless someone taps for it, and the picture version must stay if 3D fails.
- When a decision is made or a placeholder is replaced, update `HANDOFF.md` in the same change.

## Where things are

| Path | What it is | Edit it? |
|---|---|---|
| `Source/site/` | The editable website: one page of HTML, CSS and JavaScript, no framework, no packages | Yes |
| `index.html` | Front page of the preview links | Yes |
| `Website/` | The finished website, built from `Source/site` | No, build it |
| `Brand kit/` | The brand guide, a web page of its own | Yes, `index.html` |
| `Mascot/`, `Logos without mascot/` | Finished artwork | No |
| `Source/animations/` | Code for the 13 mascot moves. `README.txt` has the steps | Yes, `moves.js` |
| `Source/scripts/build_site.py` | Builds `Website` | Yes |
| `Source/scripts/`, the rest | How the logos and mascots were drawn. For reference: their file paths don't match this repo, so they won't run as they are | Only if needed |
| `docs/` | The design guide and website pictures | Yes |

`Source/site/index.html` and `Website/index.html` have very long lines. `Website/index.html` is about 640 KB because its pictures are packed inside, so search it rather than reading it whole.

Some folder names have spaces. Put quotes round paths in commands.

The brand kit has its own copy of the drinks list and of some pictures and scripts. If you change a drink, a color or `mascot.js`, change it in both places.

## Changing the website

1. Edit `Source/site/index.html`. The business details sit together in its script under `EDIT HERE`: `CONFIG` (contact details), `DRINKS`, `EVENTS`, `STEPS`, `WE_BRING` and `YOU_BRING`. One line is one drink.
2. Look at it. Open the file in a browser, or run `python3 -m http.server 8000 --directory Source/site` and go to `http://localhost:8000`.
3. Build it, with Python 3 and nothing to install: `python3 Source/scripts/build_site.py`
4. Commit `Source/site` and `Website` together.

When the real email and Instagram arrive, fill in `CONFIG`, including `instagramUrl`, and set `placeholder` to `false`, which hides the note under the form.

There are no automated tests. Check these by hand, or with a browser tool:

- 360, 720 and 1440 px wide, with no sideways scrolling
- no errors in the browser console
- drinks, event picker and booking form work by mouse, touch and keyboard
- with "reduce motion" turned on
- on a real phone, if anyone can

## The preview links

GitHub Pages serves the `main` branch of this repo at https://bork-tech.github.io/same-same/. Anything pushed to `main` shows there a minute or so later.

- `index.html` at the top of the repo is the front page of the preview. It links to `Website`, `Brand kit` and `Mascot/Animations/Page`.
- Those links use the folder names, so renaming a folder breaks them. The brand kit's download buttons also rely on `Mascot` and `Logos without mascot`.
- `.nojekyll` makes GitHub serve the files as they are. Keep it.
- This repo and the preview are public. Don't put private details, passwords or keys in either.

## Launching for real

The preview is for looking, not for customers. Any static web host works for the real site: upload the contents of `Website`. Before that:

1. Replace the placeholders in `CONFIG` and the drinks.
2. Remove `<meta name="robots" content="noindex">` from `Source/site/index.html`, then build. It asks search engines to leave the preview out.
3. Remember that the booking form only writes a message to copy or email. It doesn't send anything.
