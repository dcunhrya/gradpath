"""Shared test harness for the browser and local curriculum verification."""

import ast
import asyncio
import contextlib
import inspect
import io
import json
import math
import traceback

import numpy as np


def equal(actual, expected):
    if isinstance(expected, dict):
        return (
            isinstance(actual, dict)
            and actual.keys() == expected.keys()
            and all(equal(actual[k], v) for k, v in expected.items())
        )
    if isinstance(expected, (tuple, list)):
        return (
            isinstance(actual, (tuple, list, np.ndarray))
            and len(actual) == len(expected)
            and all(equal(a, b) for a, b in zip(actual, expected))
        )
    if isinstance(expected, float):
        return math.isclose(actual, expected, rel_tol=1e-7, abs_tol=1e-7)
    if isinstance(expected, bool):
        return isinstance(actual, (bool, np.bool_)) and bool(actual) == expected
    return bool(actual == expected)


async def evaluate(source, mode, scope):
    program = compile(source, "<case>", mode, flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    value = eval(program, scope)
    return await value if inspect.isawaitable(value) else value


async def run_checks(code, cases):
    results = []
    for case in cases:
        log = io.StringIO()
        setup, _, expression = case["input"].rpartition("\n")
        target = case["expected"]
        scope = {"np": np, "asyncio": asyncio, "__name__": "__main__"}
        passed = False
        with contextlib.redirect_stdout(log), contextlib.redirect_stderr(log):
            try:
                exec(compile(code, "<solution>", "exec"), scope)
                await evaluate(setup, "exec", scope)
                try:
                    value = await evaluate(expression, "eval", scope)
                except Exception as exc:
                    if target != "raises " + type(exc).__name__:
                        raise
                    actual = target
                    passed = True
                else:
                    actual = repr(value)[:2500]
                    if not target.startswith("raises "):
                        passed = equal(value, eval(target, {}))
            except BaseException:
                actual = traceback.format_exc(limit=-4)
        results.append(dict(passed=passed, actual=actual, log=log.getvalue()[:2000]))
    return json.dumps(results)
