# E-Check & Test App

Interactive end-of-line E-Check, fuel system pre-inspection (Part 1), fuel pressure test (Part 2, SOP-OPS-361) and guided troubleshooting. Plain HTML/CSS/JS, no build step, no server.

## How it works
The **Guided E-Check** tab walks the whole E-check one card at a time: a "Do this" card for the written-process steps, then big YES / NO buttons for each sheet item. A NO shows what to look at for that item, with a decision-tree walk-through if you want one, and a fix or a logged defect feeds the Sheet, Defects and Report tabs. Edit the flow and hints in `data/guided-data.js`.

## Put it on GitHub Pages
1. On github.com (account Squirrelmaster00) create a new repo, e.g. `echeck-app`.
2. Upload everything in this folder (keep the `css`, `js`, `data` folders and the `.nojekyll` file) to the repo root.
3. Repo **Settings > Pages > Build and deployment**: Source = "Deploy from a branch", Branch = `main`, folder = `/ (root)`. Save.
4. After a minute the app is live at `https://squirrelmaster00.github.io/echeck-app/`.

You can also just open `index.html` by double-clicking it to try it locally.

## Where the data lives
Everything entered is stored in the browser (localStorage) on the device you use. Nothing is sent anywhere. Use **Boat > Export** to save a JSON backup or an E-Check CSV, and **Report > Print** to make a PDF. If the repo is public, do not put anything confidential in the data files; boat entries never touch the repo.

## Edit the checklists and troubleshooting
- `data/guided-data.js`: guided stages (which steps and items go where) and the "look at" hints for each check
- `data/echeck-data.js`: E-Check items and the 36 process steps (generated from your Word files)
- `data/fuel-data.js`: Fuel Part 1 and Part 2 checklist text and code references
- `data/troubleshooting-data.js`: the yes/no troubleshooting trees. The content is a starter set of general marine-electrical checks; replace it with your own wiring prints, part numbers and specs.
