# Gradpath

[Open the practice site](https://dcunhrya.github.io/gradpath/) · [Choose a study plan](https://dcunhrya.github.io/gradpath/#/plans)

Original Python and NumPy exercises for research engineer and machine learning engineer coding interviews. Each problem has a starter, examples, executable checks, two hints, a worked solution, complexity analysis and a follow-up. The exercises are practice material, with estimated time boxes.

## How to practice

1. Start with the first five, then follow the track closest to the role. Pick a problem, start the timer, and state the constraints out loud.
2. Describe a baseline and a failure case. Add an assertion to the bottom of your solution and run the examples. Use **Submit** to check the full set and record a solve.
3. Explain your invariant or derivation, time and memory costs, and the follow-up. Bookmark anything you needed help with. Revisit it from Saved after two days.
4. For a mock, take one hour per round. Spend 5 minutes clarifying, 35 implementing, 10 testing and 10 discussing tradeoffs. Score each part 0 (missed), 1 (needed help) or 2 (independent). Redo any round below 7/8.

The browser downloads [Pyodide](https://pyodide.org/en/0.27.7/usage/webworker.html) and NumPy from jsDelivr on first use. Code runs in a local web worker. Use Python’s standard library and NumPy. Drafts, bookmarks, notes and completion stay in this browser on this origin. Use the library’s backup controls to move progress across devices. Run only code you trust. The checks are visible practice examples, and passing them does not prove complexity or general correctness.

## Local development

Use Node 24, npm and uv. From a checkout run the following.

```sh
npm ci
uv run --python 3.12 --with numpy python build.py
npm run dev
```

Edit the numbered Markdown files in [curriculum](curriculum). Each entry contains a prompt, two progressive hints, reasoning, complexity, a follow-up, a Python answer and cases. Keep IDs stable because URLs and progress use them. The build checks each reference answer and verifies that starters do not already pass. It regenerates the question bank and this README from the curriculum and [intro.md](intro.md). Run `npm run build` for a static bundle. GitHub Actions checks the curriculum and publishes the main branch to [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Study plans
