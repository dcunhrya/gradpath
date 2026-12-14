"""Compile Markdown exercises, check reference implementations and generate the index."""

import ast
import asyncio
import json
import re
from pathlib import Path

from public.checks import run_checks

URL = "https://dcunhrya.github.io/gradpath/"
PLANS = [
    (
        "First five",
        "Start with one exercise each in retrieval, arrays, metrics, sampling and serving.",
        [1, 21, 26, 13, 36],
    ),
    (
        "Research engineer",
        "Build up from stable math to training loops, transformers and distributed debugging.",
        [21, 24, 31, 32, 34, 33, 35, 12, 14, 30, 38, 39],
    ),
    (
        "ML engineer",
        "Build a data pipeline, train and measure a classifier, then serve ranked results.",
        [15, 11, 22, 25, 26, 27, 28, 29, 16, 18, 19, 20, 36, 40],
    ),
    (
        "Python coding screen",
        "Practice core algorithms and stateful APIs under a time limit.",
        [3, 9, 47, 48, 5, 2, 4, 1, 6, 10, 7, 8, 17, 37, 46, 49, 50],
    ),
    (
        "Language model engineer",
        "Implement tokenization, normalization, attention, decoding, scoring and an RL objective.",
        [41, 43, 33, 42, 35, 44, 45],
    ),
    (
        "Mock interview loop",
        "Four rounds covering data structures, debugging, candidate retrieval and classifier training. Reserve the end of each hour for tests and discussion.",
        [4, 39, 20, 25],
    ),
]

DEBUG = {
    37: """from collections import defaultdict

def reduce_results(rows):
    totals = defaultdict(int)
    for job, shard, attempt, value in rows:
        totals[job] += value
    return dict(totals)
""",
    39: """import asyncio

async def bounded_map(fn, items, limit):
    return [await fn(item) for item in items]
""",
}


def starter(code):
    tree = ast.parse(code)
    for node in tree.body:
        functions = node.body if isinstance(node, ast.ClassDef) else [node]
        for fn in functions:
            if isinstance(fn, (ast.FunctionDef, ast.AsyncFunctionDef)):
                fn.body = [ast.Pass()]
                if fn.name == "__init__" and fn.args.args[-1].arg == "edges":
                    fn.args.args.pop()
                    fn.args.defaults.clear()
    return ast.unparse(tree) + "\n"


def parse(block, topic, number):
    text, body = block.split("```python\n")
    code, examples = body.split("```\n")
    title, prompt, first, second, explanation, complexity, follow = (
        text.strip().splitlines()
    )
    name, level, minutes, pattern = title.split(" | ")
    cases = []
    for inputs, expected in re.findall(r"(.*?) => ([^\n]+)", examples, re.DOTALL):
        cases.append({"input": inputs.strip(), "expected": expected})
    assert len(cases) >= 3
    return dict(
        id=number,
        title=name,
        topic=topic,
        difficulty=level,
        minutes=int(minutes),
        pattern=pattern,
        prompt=prompt,
        hints=[first, second],
        explanation=explanation,
        complexity=complexity,
        follow=follow,
        solution=code,
        cases=cases,
        starter=DEBUG.get(number, starter(code)),
    )


async def main():
    problems = []
    for path in sorted(Path("curriculum").glob("*.md")):
        heading, *blocks = path.read_text().split("\n## ")
        for block in blocks:
            problem = parse(block, heading.strip("# \n"), len(problems) + 1)
            problems.append(problem)
            for reference in (True, False):
                code = problem["solution" if reference else "starter"]
                results = json.loads(await run_checks(code, problem["cases"]))
                if all(r["passed"] for r in results) != reference:
                    raise AssertionError((problem["title"], results))
    assert len(problems) == 50
    total = sum(len(p["cases"]) for p in problems)
    print(f"Checked {len(problems)} solutions and starters against {total} cases.")
    data = dict(problems=problems, plans=PLANS)
    Path("src/bank.json").write_text(
        json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    )
    readme = Path("intro.md").read_text()
    for name, description, ids in PLANS:
        links = " → ".join(f"[{i}]({URL}#/problem/{i})" for i in ids)
        readme += f"\n- **{name}** — {description} {links}\n"
    readme += f"\n## All {len(problems)} coding questions · {total} checks\n"
    for p in problems:
        if (p["id"] - 1) % 5 == 0:
            readme += f"\n### {p['topic']}\n\n| Problem | Pattern | Difficulty | Minutes |\n|---|---|---|---:|\n"
        readme += f"| [{p['id']}. {p['title']}]({URL}#/problem/{p['id']}) | {p['pattern']} | {p['difficulty']} | {p['minutes']} |\n"
    Path("README.md").write_text(readme)


if __name__ == "__main__":
    asyncio.run(main())
