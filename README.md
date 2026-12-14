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

- **First five** — Start with one exercise each in retrieval, arrays, metrics, sampling and serving. [1](https://dcunhrya.github.io/gradpath/#/problem/1) → [21](https://dcunhrya.github.io/gradpath/#/problem/21) → [26](https://dcunhrya.github.io/gradpath/#/problem/26) → [13](https://dcunhrya.github.io/gradpath/#/problem/13) → [36](https://dcunhrya.github.io/gradpath/#/problem/36)

- **Research engineer** — Build up from stable math to training loops, transformers and distributed debugging. [21](https://dcunhrya.github.io/gradpath/#/problem/21) → [24](https://dcunhrya.github.io/gradpath/#/problem/24) → [31](https://dcunhrya.github.io/gradpath/#/problem/31) → [32](https://dcunhrya.github.io/gradpath/#/problem/32) → [34](https://dcunhrya.github.io/gradpath/#/problem/34) → [33](https://dcunhrya.github.io/gradpath/#/problem/33) → [35](https://dcunhrya.github.io/gradpath/#/problem/35) → [12](https://dcunhrya.github.io/gradpath/#/problem/12) → [14](https://dcunhrya.github.io/gradpath/#/problem/14) → [30](https://dcunhrya.github.io/gradpath/#/problem/30) → [38](https://dcunhrya.github.io/gradpath/#/problem/38) → [39](https://dcunhrya.github.io/gradpath/#/problem/39)

- **ML engineer** — Build a data pipeline, train and measure a classifier, then serve ranked results. [15](https://dcunhrya.github.io/gradpath/#/problem/15) → [11](https://dcunhrya.github.io/gradpath/#/problem/11) → [22](https://dcunhrya.github.io/gradpath/#/problem/22) → [25](https://dcunhrya.github.io/gradpath/#/problem/25) → [26](https://dcunhrya.github.io/gradpath/#/problem/26) → [27](https://dcunhrya.github.io/gradpath/#/problem/27) → [28](https://dcunhrya.github.io/gradpath/#/problem/28) → [29](https://dcunhrya.github.io/gradpath/#/problem/29) → [16](https://dcunhrya.github.io/gradpath/#/problem/16) → [18](https://dcunhrya.github.io/gradpath/#/problem/18) → [19](https://dcunhrya.github.io/gradpath/#/problem/19) → [20](https://dcunhrya.github.io/gradpath/#/problem/20) → [36](https://dcunhrya.github.io/gradpath/#/problem/36) → [40](https://dcunhrya.github.io/gradpath/#/problem/40)

- **Python coding screen** — Practice core algorithms and stateful APIs under a time limit. [3](https://dcunhrya.github.io/gradpath/#/problem/3) → [9](https://dcunhrya.github.io/gradpath/#/problem/9) → [47](https://dcunhrya.github.io/gradpath/#/problem/47) → [48](https://dcunhrya.github.io/gradpath/#/problem/48) → [5](https://dcunhrya.github.io/gradpath/#/problem/5) → [2](https://dcunhrya.github.io/gradpath/#/problem/2) → [4](https://dcunhrya.github.io/gradpath/#/problem/4) → [1](https://dcunhrya.github.io/gradpath/#/problem/1) → [6](https://dcunhrya.github.io/gradpath/#/problem/6) → [10](https://dcunhrya.github.io/gradpath/#/problem/10) → [7](https://dcunhrya.github.io/gradpath/#/problem/7) → [8](https://dcunhrya.github.io/gradpath/#/problem/8) → [17](https://dcunhrya.github.io/gradpath/#/problem/17) → [37](https://dcunhrya.github.io/gradpath/#/problem/37) → [46](https://dcunhrya.github.io/gradpath/#/problem/46) → [49](https://dcunhrya.github.io/gradpath/#/problem/49) → [50](https://dcunhrya.github.io/gradpath/#/problem/50)

- **Language model engineer** — Implement tokenization, normalization, attention, decoding, scoring and an RL objective. [41](https://dcunhrya.github.io/gradpath/#/problem/41) → [43](https://dcunhrya.github.io/gradpath/#/problem/43) → [33](https://dcunhrya.github.io/gradpath/#/problem/33) → [42](https://dcunhrya.github.io/gradpath/#/problem/42) → [35](https://dcunhrya.github.io/gradpath/#/problem/35) → [44](https://dcunhrya.github.io/gradpath/#/problem/44) → [45](https://dcunhrya.github.io/gradpath/#/problem/45)

- **Mock interview loop** — Four rounds covering data structures, debugging, candidate retrieval and classifier training. Reserve the end of each hour for tests and discussion. [4](https://dcunhrya.github.io/gradpath/#/problem/4) → [39](https://dcunhrya.github.io/gradpath/#/problem/39) → [20](https://dcunhrya.github.io/gradpath/#/problem/20) → [25](https://dcunhrya.github.io/gradpath/#/problem/25)

## All 50 coding questions · 187 checks

### Data structures

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [1. Merge ranked search results](https://dcunhrya.github.io/gradpath/#/problem/1) | K-way merge | Medium | 30 |
| [2. Embedding cache](https://dcunhrya.github.io/gradpath/#/problem/2) | LRU cache | Medium | 35 |
| [3. Most frequent tokens](https://dcunhrya.github.io/gradpath/#/problem/3) | Hash maps | Easy | 20 |
| [4. Transactional key-value store](https://dcunhrya.github.io/gradpath/#/problem/4) | Stack of maps | Hard | 45 |
| [5. Rolling latency maximum](https://dcunhrya.github.io/gradpath/#/problem/5) | Monotonic deque | Medium | 30 |

### Algorithms

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [6. Schedule experiment jobs](https://dcunhrya.github.io/gradpath/#/problem/6) | Graph traversal | Medium | 30 |
| [7. Minimum edit distance](https://dcunhrya.github.io/gradpath/#/problem/7) | Dynamic programming | Medium | 30 |
| [8. Allocate contiguous shards](https://dcunhrya.github.io/gradpath/#/problem/8) | Binary search | Hard | 40 |
| [9. GPU busy time](https://dcunhrya.github.io/gradpath/#/problem/9) | Interval merging | Easy | 20 |
| [10. Group duplicate documents](https://dcunhrya.github.io/gradpath/#/problem/10) | Connected components | Medium | 30 |

### Data pipelines

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [11. Point-in-time feature join](https://dcunhrya.github.io/gradpath/#/problem/11) | Temporal lookup | Medium | 35 |
| [12. Resumable shuffled loader](https://dcunhrya.github.io/gradpath/#/problem/12) | Reproducibility | Hard | 45 |
| [13. Weighted dataset sampler](https://dcunhrya.github.io/gradpath/#/problem/13) | Prefix sums | Medium | 25 |
| [14. Pool shard statistics](https://dcunhrya.github.io/gradpath/#/problem/14) | Online statistics | Medium | 30 |
| [15. Aggregate noisy labels](https://dcunhrya.github.io/gradpath/#/problem/15) | Grouping | Easy | 20 |

### Retrieval & ranking

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [16. Cosine candidate retrieval](https://dcunhrya.github.io/gradpath/#/problem/16) | Vectorization | Medium | 30 |
| [17. Inverted index intersection](https://dcunhrya.github.io/gradpath/#/problem/17) | Sets | Easy | 20 |
| [18. Reciprocal rank fusion](https://dcunhrya.github.io/gradpath/#/problem/18) | Score aggregation | Medium | 25 |
| [19. Graded relevance at k](https://dcunhrya.github.io/gradpath/#/problem/19) | NDCG | Medium | 30 |
| [20. Mine hard negatives](https://dcunhrya.github.io/gradpath/#/problem/20) | Blockwise search | Hard | 40 |

### ML fundamentals

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [21. Stable cross-entropy](https://dcunhrya.github.io/gradpath/#/problem/21) | Loss & gradient | Medium | 40 |
| [22. Sparse logistic regression](https://dcunhrya.github.io/gradpath/#/problem/22) | SGD | Medium | 35 |
| [23. One k-means iteration](https://dcunhrya.github.io/gradpath/#/problem/23) | Broadcasting | Medium | 30 |
| [24. Backprop through a two-layer network](https://dcunhrya.github.io/gradpath/#/problem/24) | Chain rule | Hard | 45 |
| [25. Train a binary classifier](https://dcunhrya.github.io/gradpath/#/problem/25) | Training loop | Hard | 45 |

### Evaluation

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [26. Best F1 threshold](https://dcunhrya.github.io/gradpath/#/problem/26) | Sweep line | Medium | 30 |
| [27. ROC AUC with ties](https://dcunhrya.github.io/gradpath/#/problem/27) | Pair counting | Medium | 35 |
| [28. Calibration error](https://dcunhrya.github.io/gradpath/#/problem/28) | Binning | Easy | 20 |
| [29. Find the worst slice](https://dcunhrya.github.io/gradpath/#/problem/29) | Error analysis | Easy | 20 |
| [30. Paired bootstrap interval](https://dcunhrya.github.io/gradpath/#/problem/30) | Resampling | Medium | 30 |

### Deep learning

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [31. Token-weighted gradient accumulation](https://dcunhrya.github.io/gradpath/#/problem/31) | Training correctness | Medium | 30 |
| [32. Scalar reverse-mode autodiff](https://dcunhrya.github.io/gradpath/#/problem/32) | Computation graphs | Hard | 45 |
| [33. Masked causal attention](https://dcunhrya.github.io/gradpath/#/problem/33) | Tensor shapes | Hard | 40 |
| [34. AdamW optimizer step](https://dcunhrya.github.io/gradpath/#/problem/34) | Optimization | Medium | 35 |
| [35. Nucleus sampling](https://dcunhrya.github.io/gradpath/#/problem/35) | Decoding | Medium | 30 |

### ML systems

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [36. Token-budget batching](https://dcunhrya.github.io/gradpath/#/problem/36) | Greedy batching | Medium | 30 |
| [37. Debug retried worker results](https://dcunhrya.github.io/gradpath/#/problem/37) | Idempotency | Medium | 30 |
| [38. Detect collective divergence](https://dcunhrya.github.io/gradpath/#/problem/38) | Distributed debugging | Medium | 30 |
| [39. Debug an asynchronous task queue](https://dcunhrya.github.io/gradpath/#/problem/39) | Concurrency | Hard | 45 |
| [40. Sliding request limiter](https://dcunhrya.github.io/gradpath/#/problem/40) | Streaming state | Medium | 25 |

### Language models

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [41. One byte-pair merge](https://dcunhrya.github.io/gradpath/#/problem/41) | Tokenization | Medium | 25 |
| [42. Incremental KV cache](https://dcunhrya.github.io/gradpath/#/problem/42) | Autoregressive decoding | Hard | 40 |
| [43. Layer normalization](https://dcunhrya.github.io/gradpath/#/problem/43) | Reduction axes | Easy | 20 |
| [44. Sequence log probabilities](https://dcunhrya.github.io/gradpath/#/problem/44) | Teacher forcing | Medium | 30 |
| [45. Clipped policy objective](https://dcunhrya.github.io/gradpath/#/problem/45) | Reinforcement learning | Medium | 35 |

### Python patterns

| Problem | Pattern | Difficulty | Minutes |
|---|---|---|---:|
| [46. Uniform stream sample](https://dcunhrya.github.io/gradpath/#/problem/46) | Reservoir sampling | Medium | 25 |
| [47. Count target-sum windows](https://dcunhrya.github.io/gradpath/#/problem/47) | Prefix counts | Medium | 25 |
| [48. Longest diverse token span](https://dcunhrya.github.io/gradpath/#/problem/48) | Two pointers | Medium | 25 |
| [49. Longest vocabulary match](https://dcunhrya.github.io/gradpath/#/problem/49) | Trie | Medium | 30 |
| [50. Route a model request](https://dcunhrya.github.io/gradpath/#/problem/50) | Shortest paths | Medium | 35 |
