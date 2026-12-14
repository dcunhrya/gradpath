# Gradpath

[Open the practice site](https://dcunhrya.github.io/gradpath/) · [Choose a study plan](https://dcunhrya.github.io/gradpath/#/plans)

Original Python and NumPy exercises for research engineer and machine learning engineer coding interviews. Each problem has a starter, examples, executable checks, two hints, a worked solution, complexity analysis and a follow-up. The exercises are practice material, with estimated time boxes.

## How to practice

1. Start with the first five, then follow the track closest to the role. Pick a problem, start the timer, and state the constraints out loud.
2. Describe a baseline and a failure case. Add an assertion to the bottom of your solution and run the examples. Use **Submit** to check the full set and record a solve.
3. Explain your invariant or derivation, time and memory costs, and the follow-up. Bookmark anything you needed help with. Revisit it from Saved after two days.
4. For a mock, take one hour per round. Spend 5 minutes clarifying, 35 implementing, 10 testing and 10 discussing tradeoffs. Score each part 0 (missed), 1 (needed help) or 2 (independent). Redo any round below 7/8.

The browser downloads [Pyodide](https://pyodide.org/en/0.27.7/usage/webworker.html) and NumPy from jsDelivr on first use. Code runs in a local web worker. Use Python’s standard library and NumPy. Guest practice saves locally. The owner can sign in on each device to sync automatically. Export and import are available in the library. Run only code you trust. The checks are visible practice examples, and passing them does not prove complexity or general correctness.

## Fundamentals

[Open the study guide](https://dcunhrya.github.io/gradpath/#/learn) for 39 lessons, 78 recall questions and 10 timed derivations. Answer aloud, reveal the solution and mark the result. Review collects missed questions. Each lesson links to a related coding problem.

| Track | What to practice |
|---|---|
| [Linear algebra](https://dcunhrya.github.io/gradpath/#/learn/linear-1) | Products, norms, projections, rank, determinants, covariance, PCA, Hessians and least squares. Page links follow [Stanford CS229’s review](https://cs229.stanford.edu/section-spring2019/cs229-linalg.pdf). |
| [Probability](https://dcunhrya.github.io/gradpath/#/learn/probability-1) | Conditioning, Bayes, independence, moments, distributions and sampling |
| [Statistics](https://dcunhrya.github.io/gradpath/#/learn/statistics-1) | Estimation, CLT, uncertainty, bootstrap, testing, experiments and model selection |
| [Machine learning](https://dcunhrya.github.io/gradpath/#/learn/ml-1) | Information theory, losses, backpropagation, regularization, Adam, ELBO and policy gradients |
| [Training and debugging](https://dcunhrya.github.io/gradpath/#/learn/systems-1) | Attention, memory and FLOPs, gradient scaling, numerical failures and post-training evaluation |

## Personal sync

Sign in with GitHub as **dcunhrya**. The private GitHub App requests identity only. The [Vercel function](sync/api/progress.js) verifies the numeric owner ID and issues a 30-day Gradpath session. The browser keeps a local account cache. Sign out before leaving a shared device. If you see pending changes, let them sync first.

The first sign-in merges guest work into the account. Edits save locally, then sync after a short pause. Opening or refocusing a tab, going online or waiting 45 seconds in a visible tab pulls updates. Independent fields merge automatically. Open **Review edits** to choose between competing changes to the same field. The private Vercel Blob holds a snapshot of drafts, notes, bookmarks, coding results and study marks. Imported backups also sync. Export before a bulk restore.

The public frontend deploys via Pages. Vercel deploys the `sync` directory separately. Production needs `GH_CLIENT_ID`, `GH_CLIENT_SECRET`, `SESSION_SECRET` and a linked private Blob store. The OAuth callback must match the Pages URL. Forks need their own app credentials, owner ID, API endpoint, allowed origin and callback.

## Local development

Use Node 24, npm and uv. From a checkout run the following.

```sh
npm ci
uv run --python 3.12 --with numpy python build.py
npm run dev
```

Edit the numbered Markdown files in [curriculum](curriculum). Each entry contains a prompt, two progressive hints, reasoning, complexity, a follow-up, a Python answer and cases. Keep IDs stable because URLs and progress use them. The build checks each reference answer and verifies that starters do not already pass. It regenerates the question bank and this README from the curriculum and [intro.md](intro.md). Run `npm run build` for a static bundle. GitHub Actions checks the curriculum and publishes the main branch to [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

## Study plans
