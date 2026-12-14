const base = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let runtime;

async function init() {
  importScripts(base + "pyodide.js");
  const py = await loadPyodide({ indexURL: base });
  await py.loadPackage("numpy");
  const response = await fetch("./checks.py");
  if (!response.ok) throw Error("Unable to load test harness");
  py.runPython(await response.text());
  return py;
}

self.onmessage = async ({ data }) => {
  try {
    runtime ??= init();
    const py = await runtime;
    postMessage({ running: true });
    py.globals.set("source_code", data.code);
    py.globals.set("tests_json", JSON.stringify(data.cases));
    const output = await py.runPythonAsync(
      "await run_checks(source_code, json.loads(tests_json))",
    );
    postMessage({ results: JSON.parse(output) });
  } catch (error) {
    postMessage({ error: String(error) });
  }
};
