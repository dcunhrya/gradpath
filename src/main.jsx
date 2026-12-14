import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  Bookmark,
  Map,
  Layers,
  BrainCircuit,
  Database,
  Network,
  Boxes,
  Search,
  Shuffle,
  Sun,
  Moon,
  ArrowRight,
  ChartNoAxesColumn,
  Server,
  ScanSearch,
  ChevronDown,
  CodeXml,
  TextCursorInput,
  Clock3,
  Circle,
  CircleCheck,
  CircleDashed,
  Download,
  Upload,
  Check,
} from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./style.css";
import bank from "./bank.json";
import { finishLogin, useProgress } from "./sync";
import Terrain from "./Terrain";

const Fundamentals = lazy(() => import("./Fundamentals"));
const Workspace = lazy(() => import("./Workspace"));
const { problems, plans } = bank;
const topics = [...new Set(problems.map((p) => p.topic))];
const icons = [
  Boxes,
  Network,
  Database,
  ScanSearch,
  ChartNoAxesColumn,
  Check,
  BrainCircuit,
  Server,
  TextCursorInput,
  CodeXml,
];
const levels = ["Easy", "Medium", "Hard"];
const url = (id) => "#/problem/" + id;
const repo = "https://github.com/dcunhrya/gradpath";
function Header({ account, route, dark, toggle }) {
  return (
    <header>
      <div className="wrap nav">
        <a className="logo" href="#/">
          <img src="./mark.svg" alt="" />
          Gradpath
        </a>
        <nav>
          {[
            ["", "Problems", BookOpen],
            ["learn", "Fundamentals", BrainCircuit],
            ["plans", "Study plans", Map],
            ["saved", "Saved", Bookmark],
          ].map(([path, name, Icon]) => (
            <a
              key={path}
              className={
                (route === "problem" ? "" : route) === path ? "on" : ""
              }
              href={"#/" + path}
            >
              <Icon />
              {name}
            </a>
          ))}
        </nav>
        <div className="tools">
          {account}
          <a
            href={repo}
            target="_blank"
            rel="noreferrer"
            title="GitHub repository"
            aria-label="GitHub repository"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 .5a12 12 0 0 0-3.79 23.39c.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.41-4.04-1.41-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.09-.73.09-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.49.99.11-.78.42-1.31.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.69.83.57A12 12 0 0 0 12 .5Z" />
            </svg>
          </a>
          <button aria-label="Toggle theme" onClick={toggle}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </div>
      </div>
    </header>
  );
}
function Progress({ data }) {
  const solved = problems.filter((p) => data[p.id]?.solved);
  return (
    <section className="progress panel">
      <strong>Your progress</strong>
      <div className="stats">
        <b>{solved.length}</b>
        <span>/ {problems.length} solved</span>
        <em>{Math.round((100 * solved.length) / problems.length)}%</em>
      </div>
      <div className="track">
        <div style={{ width: (solved.length * 100) / problems.length + "%" }} />
      </div>
      {levels.map((level) => (
        <div className="breakdown" key={level}>
          <i className={level} />
          {level}
          <span>
            {solved.filter((p) => p.difficulty === level).length} /{" "}
            {problems.filter((p) => p.difficulty === level).length}
          </span>
        </div>
      ))}
    </section>
  );
}
function Backup({ data, setData }) {
  const input = useRef();
  function download() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([JSON.stringify({ gradpath: 1, data })], {
        type: "application/json",
      }),
    );
    a.download = "gradpath-progress.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function restore(event) {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = "";
    try {
      const saved = JSON.parse(await file.text());
      if (saved.gradpath !== 1 || !saved.data || typeof saved.data !== "object")
        throw Error();
      const next = {};
      for (const id of Object.keys(saved.data)) {
        if (
          !/^(?:[1-9]\d?|(?:linear|ml|probability|statistics|systems)-[1-9](?:-q[01]|-derive)?)$/.test(
            id,
          )
        )
          continue;
        const record = saved.data[id];
        if (!record) continue;
        const { code, notes, saved: star, solved } = record;
        if ([code, notes].some((v) => v !== undefined && typeof v !== "string"))
          throw Error();
        next[id] = {
          code,
          notes,
          saved: star === undefined ? undefined : !!star,
          solved: solved === undefined ? undefined : !!solved,
        };
      }
      if (
        confirm(
          "Replace progress, drafts and notes with this backup? When signed in, changes will sync across devices.",
        )
      )
        setData(next);
    } catch {
      alert("Select a valid Gradpath backup.");
    }
  }
  return (
    <footer>
      <span>Back up progress, drafts and notes.</span>
      <button onClick={download}>
        <Download />
        Export
      </button>
      <button onClick={() => input.current.click()}>
        <Upload />
        Import
      </button>
      <input hidden type="file" accept=".json" ref={input} onChange={restore} />
    </footer>
  );
}
function Filter({ label, value, values, change }) {
  return (
    <label className="filter">
      {value || label}
      <ChevronDown />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        <option value="">
          {label === "Status"
            ? "All statuses"
            : label === "Difficulty"
              ? "All levels"
              : "All topics"}
        </option>
        {values.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
}
function Library({ saved, data, update, setData, filters, setFilters }) {
  const { query = "", level = "", status = "", topic = "" } = filters;
  const change = (key) => (value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));
  const list = problems.filter((p) => !saved || data[p.id]?.saved);
  const state = (p) =>
    data[p.id]?.solved
      ? "Solved"
      : data[p.id]?.code !== undefined
        ? "Attempted"
        : "Unsolved";
  const visible = list.filter(
    (p) =>
      (!topic || p.topic === topic) &&
      (!level || p.difficulty === level) &&
      (!status || state(p) === status) &&
      [p.title, p.topic, p.pattern, p.id]
        .join(" ")
        .toLowerCase()
        .includes(query.trim().toLowerCase()),
  );
  const next = visible.find((p) => state(p) !== "Solved") || visible[0];
  const hasWork = Object.values(data).some(
    (d) => d.solved || d.code !== undefined,
  );
  return (
    <main className="wrap library">
      <section className="hero">
        <Terrain />
        <div>
          <h1>{saved ? "Saved problems" : "ML Interview Practice"}</h1>
          <p>
            {saved
              ? "Revisit the questions you’ve bookmarked."
              : "50 coding problems for research engineers and ML engineers."}
          </p>
          <div className="actions">
            <button
              disabled={!next}
              className="primary"
              onClick={() => (location.hash = url(next.id))}
            >
              {hasWork ? "Continue practice" : "Start practicing"}
              <ArrowRight />
            </button>
            <button
              disabled={!next}
              className="secondary"
              onClick={() =>
                (location.hash = url(
                  visible[Math.floor(Math.random() * visible.length)].id,
                ))
              }
            >
              <Shuffle />
              Random
            </button>
          </div>
        </div>
      </section>
      <div className="layout">
        <aside>
          <Progress data={data} />
          <section className="topics">
            <strong>Topics</strong>
            {["", ...topics].map((t, i) => {
              const Icon = i ? icons[i - 1] : Layers;
              return (
                <button
                  key={t}
                  className={topic === t ? "selected" : ""}
                  onClick={() => change("topic")(t)}
                >
                  <Icon />
                  {t || "All problems"}
                  <span>{list.filter((p) => !t || p.topic === t).length}</span>
                </button>
              );
            })}
          </section>
        </aside>
        <section className="catalog">
          <div className="filters">
            <label className="search">
              <Search />
              <input
                type="search"
                placeholder="Search problems..."
                aria-label="Search problems"
                value={query}
                onChange={(e) => change("query")(e.target.value)}
              />
            </label>
            <Filter
              label="Topic"
              value={topic}
              values={topics}
              change={change("topic")}
            />
            <Filter
              label="Difficulty"
              value={level}
              values={levels}
              change={change("level")}
            />
            <Filter
              label="Status"
              value={status}
              values={["Unsolved", "Attempted", "Solved"]}
              change={change("status")}
            />
          </div>
          <div className="panel table">
            <div className="row names">
              <span>Status</span>
              <span>Problem</span>
              <span>Difficulty</span>
              <span>Topic</span>
              <span>Time</span>
              <span />
            </div>
            {visible.map((p) => {
              const d = data[p.id] || {};
              const Icon = d.solved
                ? CircleCheck
                : d.code !== undefined
                  ? CircleDashed
                  : Circle;
              return (
                <div className="row entry" key={p.id}>
                  <span title={state(p)} className={state(p)}>
                    <Icon aria-label={state(p)} />
                  </span>
                  <a href={url(p.id)}>{p.title}</a>
                  <span className={"level " + p.difficulty}>
                    {p.difficulty}
                  </span>
                  <span className="tag">{p.topic}</span>
                  <span className="time">
                    <Clock3 />
                    {p.minutes}m
                  </span>
                  <button
                    className={d.saved ? "star" : ""}
                    title={d.saved ? "Remove bookmark" : "Bookmark problem"}
                    aria-label={(d.saved ? "Unsave " : "Save ") + p.title}
                    onClick={() => update(p.id, { saved: !d.saved })}
                  >
                    <Bookmark fill={d.saved ? "currentColor" : "none"} />
                  </button>
                </div>
              );
            })}
            {!visible.length && (
              <div className="empty">
                {saved && !list.length ? (
                  <>
                    <p>Bookmark a problem to find it here.</p>
                    <a href="#/">Browse problems</a>
                  </>
                ) : (
                  <>
                    <p>No matching problems.</p>
                    <button onClick={() => setFilters({})}>
                      Clear filters
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
          <Backup data={data} setData={setData} />
        </section>
      </div>
    </main>
  );
}
function Plans({ data }) {
  return (
    <main className="wrap plans">
      <h1>Study plans</h1>
      {plans.map(([name, desc, ids], i) => (
        <details className="panel" key={name} open={i === 0}>
          <summary>
            <div>
              <strong>{name}</strong>
              <p>{desc}</p>
            </div>
            <span>
              {ids.filter((id) => data[id]?.solved).length} / {ids.length}
            </span>
            <ChevronDown />
          </summary>
          {ids.map((id) => (
            <a key={id} href={url(id) + "/" + i}>
              {data[id]?.solved ? (
                <CircleCheck className="Solved" />
              ) : (
                <Circle />
              )}
              {problems[id - 1].title}
              <span>{problems[id - 1].minutes} min</span>
              <ArrowRight />
            </a>
          ))}
        </details>
      ))}
    </main>
  );
}
function App() {
  const [hash, setHash] = useState(location.hash);
  const [, route = "", id, plan] = hash.split("/");
  const { data, setData, update, account, warning } = useProgress();
  const [dark, setDark] = useState(
    () => localStorage.getItem("gradpath.theme") === "dark",
  );
  const libraryFilters = useState({});
  const bookmarkFilters = useState({});
  const [filters, setFilters] =
    route === "saved" ? bookmarkFilters : libraryFilters;

  useEffect(() => {
    const navigate = () => {
      setHash(location.hash);
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    localStorage.setItem("gradpath.theme", dark ? "dark" : "light");
  }, [dark]);

  const p = route === "problem" && problems[Number(id) - 1];
  const ids = plans[plan]?.[2] || problems.map((p) => p.id);
  const index = p ? ids.indexOf(p.id) : -1;
  const link = (offset) =>
    ids[index + offset]
      ? url(ids[index + offset]) + (plan !== undefined ? "/" + plan : "")
      : undefined;
  return (
    <>
      <Header
        account={account}
        route={route}
        dark={dark}
        toggle={() => setDark(!dark)}
      />
      {warning && (
        <div role="alert">
          Browser storage is full. Export your progress before leaving.
        </div>
      )}
      {p ? (
        <Suspense fallback={<p className="wrap">Loading editor…</p>}>
          <Workspace
            key={hash}
            {...{ p, dark }}
            record={data[id] || {}}
            update={(patch) => update(id, patch)}
            prev={link(-1)}
            next={link(1)}
            plan={plans[plan]?.[0]}
          />
        </Suspense>
      ) : route === "learn" ? (
        <Suspense fallback={<p className="wrap">Loading lessons…</p>}>
          <Fundamentals {...{ id, data, update }} />
        </Suspense>
      ) : route === "plans" ? (
        <Plans data={data} />
      ) : (
        <Library
          saved={route === "saved"}
          {...{ data, setData, update, filters, setFilters }}
        />
      )}
    </>
  );
}
const root = createRoot(document.getElementById("root"));
root.render(<p className="wrap">Opening Gradpath…</p>);
finishLogin()
  .catch((error) => alert(error.message))
  .finally(() => root.render(<App />));
