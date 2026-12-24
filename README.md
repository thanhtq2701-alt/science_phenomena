# Science Lab

[![CI](https://github.com/thanhtq2701-alt/science_phenomena/actions/workflows/ci.yml/badge.svg)](https://github.com/thanhtq2701-alt/science_phenomena/actions/workflows/ci.yml)
![Node 22 or later](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=node.js&logoColor=white)
[![MIT licence](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

Science Lab is a free website with 81 interactive chemistry, physics and biology simulations for Grade 12 students in Vietnam.

**Open it: https://science-phenomenons.onrender.com** (the site is in Vietnamese; no account needed)

![Simulation of a ribosome moving along a strand of mRNA, with sliders and a prediction question on the right](docs/images/bio-translation.png)

*Translation, one of the biology simulations. The ribosome moves along the mRNA, tRNA brings amino acids, and the protein chain grows. The panel on the right has the controls, then the prediction question.*

## Try this first

You do not need to read Vietnamese for this one.

1. Open the [zinc–copper battery](https://science-phenomenons.onrender.com/#/sim/chem-galvanic-cell). A question covers the drawing; press the lower button, **"Bỏ qua, xem luôn"** (skip and watch).
2. Electrons flow from zinc (Zn) to copper (Cu). The voltmeter shows **1,10 V**. Vietnamese uses a decimal comma, so this is 1.10 V.
3. In the second dropdown, change **Cu** to **Ag** (silver). The voltage rises to **1,56 V**.

On a phone, swipe the drawing sideways to see all of it.

## What is inside

| Subject | Simulations | Examples |
|---|---|---|
| Chemistry | 26 | batteries, electrolysis, esters, metals, titration |
| Physics | 24 | heat, gas laws, magnetic fields, induction, radioactivity |
| Biology | 31 | DNA, protein synthesis, Mendel's crosses, evolution, ecology |

79 follow Vietnam's 2018 national curriculum for Grade 12. Two physics simulations, a damped spring and a thin lens, are extras. Every simulation has a prediction question, controls, live numbers, the formulas, a short explanation and exam notes.

| Molecules in a gas | Glucose fermentation |
|---|---|
| ![Gas molecules spread out in a box at 610 K](docs/images/physics-kinetic-model.png) | ![Flask of glucose and yeast at 70 °C with an empty product graph](docs/images/chem-fermentation.png) |
| *Raising the temperature turns the solid into a liquid, then a gas.* | *At 70 °C the yeast enzymes are destroyed, so fermentation stops.* |

## Worth a look

- **Results are tested against standard values**, for example 1.10 V for a zinc–copper cell: [`tests/science.test.js`](tests/science.test.js).
- **The accuracy review is public.** Its first pass questioned 18 of the 81 simulations. Later checks found more, and 22 were corrected. Errors, sources and fixes are listed in [`docs/content-audit.md`](docs/content-audit.md) (in Vietnamese).
- **One file per simulation, one shared engine:** [`web/js/sims/`](web/js/sims) and [`web/js/core/engine.js`](web/js/core/engine.js). The site uses plain JavaScript and Canvas, with no framework.

## How it was built

It began in February 2026 as a small Streamlit app about vibration, kept in [`old/streamlit/`](old/streamlit). In November 2026 it was rebuilt in JavaScript as this site.

**What AI did**

- Claude (through Claude Code) wrote most of the code and searched the content for errors. GitHub Copilot helped with small changes, such as [PR #10](https://github.com/thanhtq2701-alt/science_phenomena/pull/10).
- Gemini helped with the first version, the Streamlit app.
- 12 commits from November 2026 name Claude as co-author. Later commits do not carry that line, although AI was still used.

**What I did**

- Chose the topics and compiled the content from textbooks.
- Came up with the interface ideas, then developed them with AI: the prediction question that covers each simulation ([PR #2](https://github.com/thanhtq2701-alt/science_phenomena/pull/2)) and the phone layout ([PR #5](https://github.com/thanhtq2701-alt/science_phenomena/pull/5)).
- Reviewed the errors AI found and approved the fixes ([PR #9](https://github.com/thanhtq2701-alt/science_phenomena/pull/9), [PR #11](https://github.com/thanhtq2701-alt/science_phenomena/pull/11)).
- Opened the site on iPhone, Samsung, Oppo and Bphone phones.

**What nobody has checked yet**

- No teacher has reviewed the science or the wording of the questions.
- No class or teacher has used it yet.

## Checks

`npm test` runs 50 tests. GitHub runs them on Node 22 and 24 for every pull request and every push to `main`.

- 33 tests check the science: numbers, equations and directions that students see.
- One test runs every simulation with each control at its lowest and highest value and looks for broken drawings or numbers.
- The rest check the simulation files, formula display, share links and the optional server.

## Limits

- The site is only in Vietnamese.
- The simulations are simplified models for learning, not research tools.
- The tests do not name the book or page behind each standard value.
- Sliders and dropdowns have no names for screen readers yet.
- The site sets no cookies and has no analytics. It loads one font from Google.

## Run it locally

You need [Node.js](https://nodejs.org/) 22 or later.

```bash
git clone https://github.com/thanhtq2701-alt/science_phenomena.git
cd science_phenomena
npm install
npm test
npm start          # then open http://localhost:3000
```

## Author and licence

Made by Tran Quoc Thanh ([GitHub](https://github.com/thanhtq2701-alt)), a Grade 12 student. [MIT licence](LICENSE).

Vietnamese version, with deployment notes: [README.vi.md](README.vi.md).
