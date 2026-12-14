import React, { useState, useRef, useEffect } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { python } from "@codemirror/lang-python";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Check,
  Clock3,
  Send,
  Square,
  Lightbulb,
  ChevronDown,
  Copy,
} from "lucide-react";

const language = [python()];
function Timer({ minutes }) {
  const [elapsed, setElapsed] = useState(0);
  const [start, setStart] = useState(null);
  const [, tick] = useState(0);
  useEffect(() => {
    if (!start) return;
    const id = setInterval(() => tick((t) => t + 1), 500);
    return () => clearInterval(id);
  }, [start]);
  const duration = elapsed + (start ? Date.now() - start : 0);
  const secs = Math.floor(duration / 1000);
  const format = (n) => String(n).padStart(2, "0");
  return (
    <div className="timer">
      <button
        title={start ? "Pause timer" : "Start timer"}
        className={secs >= minutes * 60 ? "star" : ""}
        onClick={() => {
          setElapsed(duration);
          setStart(start ? null : Date.now());
        }}
      >
        {start ? <Pause /> : <Play />}
        {format(Math.floor(secs / 60))}:{format(secs % 60)}
      </button>
      <button
        title="Reset timer"
        onClick={() => {
          setStart(null);
          setElapsed(0);
        }}
      >
        <RotateCcw />
      </button>
    </div>
  );
}
function Example({ test }) {
  return (
    <pre>
      {test.input}
      {"\n"}
      <b>→ {test.expected}</b>
    </pre>
  );
}
function Reader({ p, record, update, dark }) {
  const [tab, setTab] = useState("Problem");
  const [copied, setCopied] = useState(false);
  return (
    <article className="panel">
      <div className="tabs">
        {["Problem", "Hints", "Solution", "Notes"].map((t) => (
          <button
            key={t}
            className={tab === t ? "on" : ""}
            onClick={() => setTab(t)}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="reading" key={tab}>
        <h2>{p.title}</h2>
        <div className="meta">
          <b className={p.difficulty}>{p.difficulty}</b>
          <span>{p.topic}</span>
          <span>
            <Clock3 />
            {p.minutes} min
          </span>
          {record.solved && (
            <b className="Solved">
              <Check />
              Solved
            </b>
          )}
        </div>
        {tab === "Problem" && (
          <>
            <p>{p.prompt}</p>
            {p.cases.slice(0, 2).map((test, i) => (
              <div key={i}>
                <h3>Example {i + 1}</h3>
                <Example test={test} />
              </div>
            ))}
            <h3>Follow-up</h3>
            <p>{p.follow}</p>
            <button className="secondary" onClick={() => setTab("Hints")}>
              <Lightbulb />
              See hints
            </button>
          </>
        )}
        {tab === "Hints" &&
          p.hints.map((hint, i) => (
            <details key={i}>
              <summary>
                <Lightbulb />
                Hint {i + 1}
                <ChevronDown />
              </summary>
              <p>{hint}</p>
            </details>
          ))}
        {tab === "Solution" && (
          <>
            <h3>{p.pattern}</h3>
            <p>{p.explanation}</p>
            <div className="solutionTitle">
              <h3>Reference solution</h3>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(p.solution);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1600);
                }}
              >
                <Copy />
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <CodeMirror
              value={p.solution}
              editable={false}
              extensions={language}
              theme={dark ? "dark" : "light"}
              basicSetup={{ lineNumbers: false, foldGutter: false }}
            />
            <h3>Complexity</h3>
            <p>{p.complexity}</p>
            <h3>Follow-up</h3>
            <p>{p.follow}</p>
          </>
        )}
        {tab === "Notes" && (
          <textarea
            value={record.notes || ""}
            placeholder="Write down your approach, edge cases and what to review…"
            onChange={(e) => update({ notes: e.target.value })}
          />
        )}
      </div>
    </article>
  );
}
export default function Workspace({
  p,
  record,
  update,
  dark,
  prev,
  next,
  plan,
}) {
  const code = record.code ?? p.starter;
  const [busy, setBusy] = useState("");
  const [report, setReport] = useState(null);
  const worker = useRef(null);
  const timeout = useRef(null);
  function dispose() {
    clearTimeout(timeout.current);
    worker.current?.terminate();
    worker.current = null;
  }
  useEffect(() => dispose, []);
  function stop(error) {
    dispose();
    setBusy("");
    setReport({ error });
  }
  function run(full) {
    if (busy) return;
    const tests = full ? p.cases : p.cases.slice(0, 2);
    setReport(null);
    setBusy(worker.current ? "Running checks…" : "Loading Python and NumPy…");
    worker.current ??= new Worker("./runner.js");
    timeout.current = setTimeout(
      () => stop("Loading timed out. Check your connection and retry."),
      90000,
    );
    worker.current.onerror = () =>
      stop("Python could not start. Check your connection and retry.");
    worker.current.onmessage = ({ data }) => {
      clearTimeout(timeout.current);
      if (data.error) return stop(data.error);
      if (data.running) {
        setBusy("Running checks…");
        timeout.current = setTimeout(
          () =>
            stop("Time limit reached (12s). Check for a loop or stalled task."),
          12000,
        );
        return;
      }
      const count = data.results.filter((r) => r.passed).length;
      const passed = count === tests.length;
      if (full && passed) update({ solved: true });
      setReport({ tests, results: data.results, count, passed, full, code });
      setBusy("");
    };
    worker.current.postMessage({ code, cases: tests });
  }
  return (
    <main className="workspace">
      <div className="crumbs">
        <a href={plan ? "#/plans" : "#/"}>
          <ChevronLeft />
          {plan || "Problems"}
        </a>
        <div>
          <Timer minutes={p.minutes} />
          <button
            title="Bookmark"
            className={record.saved ? "star" : ""}
            onClick={() => update({ saved: !record.saved })}
          >
            <Bookmark fill={record.saved ? "currentColor" : "none"} />
          </button>
          <a title="Previous problem" href={prev}>
            <ChevronLeft />
          </a>
          <a title="Next problem" href={next}>
            <ChevronRight />
          </a>
        </div>
      </div>
      <div className="split">
        <Reader {...{ p, dark, record, update }} />
        <div className="panel coding">
          <div className="language">
            <strong>Python 3</strong>
            <span>NumPy</span>
            <button
              disabled={!!busy}
              title="Reset code"
              onClick={() => {
                if (confirm("Replace this draft with the starter code?")) {
                  update({ code: undefined });
                  setReport(null);
                }
              }}
            >
              <RotateCcw />
              Reset
            </button>
          </div>
          <div className="editor">
            <CodeMirror
              value={code}
              extensions={language}
              theme={dark ? "dark" : "light"}
              onChange={(value) => update({ code: value })}
              height="100%"
            />
          </div>
          <div className="runbar">
            {busy ? (
              <>
                <span>{busy}</span>
                <button
                  className="secondary"
                  onClick={() => stop("Run stopped.")}
                >
                  <Square />
                  Stop
                </button>
              </>
            ) : (
              <>
                <span>
                  {record.code !== undefined
                    ? "Draft saved locally"
                    : "Runs in your browser"}
                </span>
                <button
                  className="secondary"
                  title="Run the two examples"
                  onClick={() => run(false)}
                >
                  <Play />
                  Run
                </button>
                <button
                  className="primary"
                  title="Check all cases"
                  onClick={() => run(true)}
                >
                  <Send />
                  Submit
                </button>
              </>
            )}
          </div>
          <div
            className="results"
            aria-live="polite"
            key={report ? JSON.stringify(report.results) : "idle"}
          >
            {!report ? (
              <>
                {busy ||
                  "Run the examples or submit to check all " +
                    p.cases.length +
                    " cases."}
              </>
            ) : report.error ? (
              <pre>{report.error}</pre>
            ) : (
              <>
                <strong className={report.passed ? "Solved" : "Hard"}>
                  {report.count} / {report.tests.length}{" "}
                  {report.full ? "checks" : "examples"} passed
                  {report.passed && report.full ? " · Solved" : ""}
                </strong>
                {code !== report.code && (
                  <p>Code has changed since this run.</p>
                )}
                {report.results.map((r, i) => (
                  <details key={i} open={!r.passed || !!r.log}>
                    <summary>
                      {r.passed ? "✓" : "×"} Case {i + 1}
                      <ChevronDown />
                    </summary>
                    <Example test={report.tests[i]} />
                    <pre>
                      Received{"\n"}
                      {r.actual}
                    </pre>
                    {r.log && (
                      <pre>
                        Output{"\n"}
                        {r.log}
                      </pre>
                    )}
                  </details>
                ))}
              </>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
