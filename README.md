# Science Lab

[![CI](https://github.com/thanhtq2701-alt/science_phenomena/actions/workflows/ci.yml/badge.svg)](https://github.com/thanhtq2701-alt/science_phenomena/actions/workflows/ci.yml)
![Node 22 or later](https://img.shields.io/badge/node-%E2%89%A522-339933?logo=node.js&logoColor=white)
[![MIT licence](https://img.shields.io/badge/licence-MIT-blue)](LICENSE)

Science Lab is a free website with 81 interactive chemistry, physics and biology simulations for Grade 12 students in Vietnam.

**Open it in English: https://science-phenomenons.onrender.com/?lang=en** (no account needed)

The menus and six simulations are in English. The other 75 are in Vietnamese only, like the [main version of the site](https://science-phenomenons.onrender.com).

![Simulation of a ribosome moving along a strand of mRNA, with sliders and a prediction question on the right](docs/images/bio-translation-en.png)

*Translation, one of the biology simulations. The ribosome moves along the mRNA, tRNA brings amino acids, and the protein chain grows. The panel on the right has the controls, then the prediction question.*

## Try this first

1. Open the [zinc–copper cell in English](https://science-phenomenons.onrender.com/?lang=en#/sim/chem-galvanic-cell). A question covers the drawing: answer it, or press **Skip and watch**.
2. On a phone, swipe the drawing sideways to see all of it. Electrons flow from zinc (Zn) to copper (Cu). The voltmeter at the top shows **1.10 V**.
3. Under **Right electrode metal**, change **Cu** to **Ag** (silver). The voltage rises to **1.56 V**. On a phone, this control is below the drawing, so scroll back up to see the voltmeter.

The other five in English are [glucose tests](https://science-phenomenons.onrender.com/?lang=en#/sim/chem-glucose-tests), [electromagnetic induction](https://science-phenomenons.onrender.com/?lang=en#/sim/physics-faraday-induction), [radioactive decay](https://science-phenomenons.onrender.com/?lang=en#/sim/physics-radioactive-decay), [translation](https://science-phenomenons.onrender.com/?lang=en#/sim/bio-translation) and [Punnett squares](https://science-phenomenons.onrender.com/?lang=en#/sim/bio-punnett).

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
| *Raising the temperature turns the solid into a liquid, then a gas (Vietnamese interface).* | *At 70 °C the yeast enzymes are destroyed, so fermentation stops (Vietnamese interface).* |

## Worth a look

- **Some results are tested against standard values**, for example 1.10 V for a zinc–copper cell: [`tests/science.test.js`](tests/science.test.js).
- **The errors are public.** AI looked for mistakes and I approved the fixes; no teacher has checked them. The first pass of the December 2026 review questioned 18 simulations. After later passes, 56 had been corrected. [`docs/content-audit.md`](docs/content-audit.md) starts with an English summary of five errors; the full list is in Vietnamese. Earlier fixes, such as magnetic forces drawn in the wrong direction, are in [PR #5](https://github.com/thanhtq2701-alt/science_phenomena/pull/5) and [PR #7](https://github.com/thanhtq2701-alt/science_phenomena/pull/7).
- **One file per simulation, one shared engine:** [`web/js/sims/`](web/js/sims) and [`web/js/core/engine.js`](web/js/core/engine.js). The site uses plain JavaScript and Canvas, with no framework.

## How it was built

It began in February 2026 as a small Streamlit app about vibration, kept in [`old/streamlit/`](old/streamlit). In November 2026 it was rebuilt in JavaScript as this site.

**What AI did**

- Claude (through Claude Code) wrote most of the code and searched the content for errors. GitHub Copilot helped with small changes, such as [PR #10](https://github.com/thanhtq2701-alt/science_phenomena/pull/10).
- Claude also wrote the English translation. I approved the list of science terms; no native speaker or teacher has reviewed it.
- Gemini helped with the first version, the Streamlit app.
- 12 commits from November 2026 name Claude as co-author. The commit of 22 November and all commits from December do not carry that line, although AI was used for them too.

**What I did**

The commit history does not record my part separately, so this list is my own account.

- Chose the topics, and read through all the theory and formulas.
- Came up with the interface ideas, then developed them with AI: the prediction question before each simulation ([PR #1](https://github.com/thanhtq2701-alt/science_phenomena/pull/1), [PR #2](https://github.com/thanhtq2701-alt/science_phenomena/pull/2)) and the phone layout ([PR #5](https://github.com/thanhtq2701-alt/science_phenomena/pull/5)).
- Reviewed the errors AI found and approved the fixes ([PR #9](https://github.com/thanhtq2701-alt/science_phenomena/pull/9), [PR #11](https://github.com/thanhtq2701-alt/science_phenomena/pull/11), [PR #15](https://github.com/thanhtq2701-alt/science_phenomena/pull/15)).
- Opened the site on iPhone, Samsung, Oppo and Bphone phones.

**What nobody has checked yet**

- No teacher has reviewed the science or the wording of the questions.
- No class or teacher has used it yet.

## Checks

`npm test` runs 128 tests. GitHub runs them on Node 22 and 24 for every pull request and every push to `main`.

- 83 tests check the science that students see: numbers, equations and directions. They cover 63 simulations. The other 18 are only checked for crashes and broken numbers, so they may still contain errors.
- One test runs every simulation with each control at its lowest and highest value and looks for broken drawings or numbers.
- 22 tests check the English version: no Vietnamese text left in the six simulations and the menus.
- The rest check the simulation files, formula display, share links and the optional server.

## Limits

- Only the menus and six simulations are in English. The other 75 simulations are only in Vietnamese.
- The simulations are simplified models for learning, not research tools.
- The tests do not name the book or page behind each standard value.
- Sliders and dropdowns have names for screen readers, but nobody has tried the site with a real screen reader.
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
