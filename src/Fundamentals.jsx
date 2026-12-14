import React, { useState, useEffect } from "react";
import katex from "katex";
import "katex/dist/katex.min.css";
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  CheckCircle2,
  Circle,
  Timer,
  BookOpen,
  RotateCcw,
  ExternalLink,
} from "lucide-react";
import { tracks, lessons, exercises } from "./lessons";
import bank from "./bank.json";

function Formula({ lesson }) {
  return (
    <div
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(lesson.formula, {
          displayMode: true,
          throwOnError: true,
        }),
      }}
    />
  );
}
const solutions = {
  "ml-2":
    "Write L = log Σ exp(zⱼ) − zᵧ. Differentiate one coordinate to get exp(zᵢ)/Σ exp(zⱼ) − 1[i=y]. Summing over i gives 1−1=0, as required by invariance to a common offset.",
  "ml-3":
    "Start with dL = tr(GᵀdY). Insert dY = dX W + X dW + 1 dbᵀ. Rotate the first trace to put dX last, giving tr((GWᵀ)ᵀdX). The other terms give XᵀG and Gᵀ1. Check that every derivative has the same shape as its parameter.",
  "ml-4":
    "Expand −y log p − (1−y) log(1−p) with p=σ(z) to get log(1+exp z)−yz. Its derivative is p−y. Multiply by the feature vector and average. Differentiating again yields Xᵀ diag(pᵢ(1−pᵢ)) X/n, a PSD matrix since each diagonal weight is nonnegative.",
  "linear-9":
    "Expand ½‖Xw−y‖² as ½wᵀXᵀXw−yᵀXw+½yᵀy. Its gradient is XᵀXw−Xᵀy. Add λw from the ridge penalty and set the sum to zero. For λ>0 the resulting system is positive definite, even if X has duplicate columns.",
  "statistics-3":
    "For Gaussian residual variance σ² and Gaussian prior variance τ², negative log posterior equals ‖Xw−y‖²/(2σ²)+‖w‖²/(2τ²) plus constants. Multiply through by σ². This gives ridge with λ=σ²/τ² when the residual loss uses a half sum.",
  "ml-5":
    "For w>0 solve w−z+λ=0, giving w=z−λ when z>λ. For w<0 solve w−z−λ=0, giving w=z+λ when z<−λ. At zero the subgradient contains zero exactly for |z|≤λ. These three cases give soft thresholding.",
  "ml-7":
    "Insert q(z|x) into the evidence integral. Jensen gives E_q[log p(x,z)−log q(z|x)] as a lower bound. Bayes turns the gap into KL(q(z|x)‖p(z|x)). For diagonal Gaussian q and a standard normal prior, averaging the quadratic and normalization terms gives ½Σ(μᵢ²+σᵢ²−1−log σᵢ²).",
  "systems-1":
    "For independent standardized query and key components, each product has variance one and cross terms vanish. The dot product therefore has variance dₖ. Divide by its standard deviation √dₖ, add −∞ above the diagonal and zero elsewhere, then normalize rows. Define a separate zero-output rule for all-masked rows.",
  "ml-6":
    "Write mₜ=β₁mₜ₋₁+(1−β₁)gₜ and vₜ=β₂vₜ₋₁+(1−β₂)gₜ². With zero initial state and stationary moments, the expected first moment has multiplier (1−β₁)Σⱼ₌₀ᵗ⁻¹β₁ʲ=1−β₁ᵗ. The same argument applies to the second raw moment. Subtract ηm̂/(√v̂+ε) from the weights.",
  "ml-8":
    "Differentiate the expectation as ∫ R(τ)∇p(τ)dτ. Use ∇p=p∇log p and factor the trajectory density. Parameter-independent environment terms disappear. For any state-only baseline, its expected subtracted score is b(s)Σₐ∇π(a|s)=b(s)∇1=0.",
};
const derivations = [
  [
    "ml-2",
    "Derive the cross-entropy gradient from logits. Show why its entries sum to zero.",
  ],
  [
    "ml-3",
    "Derive input, weight and bias gradients of a batched linear layer.",
  ],
  [
    "ml-4",
    "Starting with a Bernoulli likelihood, derive the logistic gradient and characterize the Hessian.",
  ],
  [
    "linear-9",
    "Obtain the least-squares normal equations and extend them to ridge regression.",
  ],
  [
    "statistics-3",
    "Show how a Gaussian prior turns maximum likelihood into penalized estimation.",
  ],
  [
    "ml-5",
    "Derive the soft-threshold operator by considering positive, negative and zero optima.",
  ],
  [
    "ml-7",
    "Derive the ELBO and identify the exact gap. Compute the Gaussian KL against a standard normal.",
  ],
  [
    "systems-1",
    "Derive the attention scaling factor from the variance of a dot product. Add causal masking.",
  ],
  [
    "ml-6",
    "Write the Adam moment recurrences. Derive the bias correction by summing a geometric series.",
  ],
  [
    "ml-8",
    "Derive the policy gradient and prove that subtracting a state baseline leaves its expectation unchanged.",
  ],
].map(([key, prompt]) => {
  const lesson = lessons.find((l) => l.id === key);
  return { id: key + "-derive", lesson, prompt, answer: solutions[key] };
});
function timedSet(items) {
  const pool = items.slice();
  const picked = [];
  while (pool.length && picked.length < 10)
    picked.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  return picked;
}
function Quiz({ pool, derive, update, exit }) {
  const [set] = useState(() => (derive ? pool : timedSet(pool)));
  const [score, setScore] = useState(0);
  const [index, setIndex] = useState(0);
  const [shown, reveal] = useState(false);
  const [seconds, tick] = useState(derive ? 300 : 30);
  useEffect(() => {
    if (shown || index === set.length) return;
    const start = Date.now();
    const timer = setInterval(
      () =>
        tick(
          Math.max(
            0,
            (derive ? 300 : 30) - Math.floor((Date.now() - start) / 1000),
          ),
        ),
      500,
    );
    return () => clearInterval(timer);
  }, [index, shown]);
  function mark(solved) {
    update(set[index].id, { solved });
    setScore((n) => n + Number(solved));
    setIndex((i) => i + 1);
    tick(derive ? 300 : 30);
    reveal(false);
  }
  const item = set[index];
  return (
    <main className="wrap quiz">
      <button onClick={exit}>
        <ArrowLeft />
        Back to lessons
      </button>
      <section className="panel">
        {item ? (
          <>
            <div className="meta">
              <b>
                {derive ? "Whiteboard derivation" : "Rapid fire"} · {index + 1}{" "}
                / {set.length}
              </b>
              <span>
                <Timer />
                {Math.floor(seconds / 60)}:
                {String(seconds % 60).padStart(2, "0")}
              </span>
            </div>
            <h2>{item.prompt}</h2>
            {!shown ? (
              <button className="primary" onClick={() => reveal(true)}>
                Reveal answer
              </button>
            ) : (
              <>
                {derive && <Formula lesson={item.lesson} />}
                <p>{item.answer}</p>
                <a href={"#/learn/" + item.lesson.id} onClick={exit}>
                  Review {item.lesson.title}
                  <ArrowRight />
                </a>
                <div className="actions">
                  <button className="secondary" onClick={() => mark(false)}>
                    Missed it
                  </button>
                  <button className="primary" onClick={() => mark(true)}>
                    Got it
                  </button>
                </div>
              </>
            )}
          </>
        ) : (
          <>
            <h2>
              {score} of {set.length} recalled
            </h2>
            <p>Missed questions are ready for review.</p>
            <button onClick={exit} className="primary">
              Return to lessons
            </button>
          </>
        )}
      </section>
    </main>
  );
}
function Question({ item, record, update }) {
  const [shown, set] = useState(false);
  return (
    <div className="question">
      <strong>{item.prompt}</strong>
      {record?.solved !== undefined && (
        <small className={record.solved ? "Solved" : "Medium"}>
          {record.solved ? "Recalled" : "Review again"}
        </small>
      )}
      {shown ? (
        <>
          <p>{item.answer}</p>
          <div className="actions">
            <button
              onClick={() => {
                update(item.id, { solved: false });
                set(false);
              }}
            >
              Missed it
            </button>
            <button
              onClick={() => {
                update(item.id, { solved: true });
                set(false);
              }}
            >
              <CheckCircle2 />
              Got it
            </button>
          </div>
        </>
      ) : (
        <button onClick={() => set(true)}>
          Show answer
          <ChevronDown />
        </button>
      )}
    </div>
  );
}
export default function Fundamentals({ id, data, update }) {
  const [mode, change] = useState("");
  const lesson = lessons.find((l) => l.id === id) || lessons[0];
  const topic = lesson.topic;
  const index = lessons.indexOf(lesson);
  const track = lessons.filter((l) => l.topic === topic);
  const missed = [...exercises, ...derivations].filter(
    (q) => data[q.id]?.solved === false,
  );
  const [review, setReview] = useState([]);
  const total = exercises.filter((q) => data[q.id]?.solved).length;
  useEffect(() => {
    change("");
    document
      .querySelector(".lessonMenu .selected")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [id, lesson]);
  function begin(kind) {
    setReview(
      kind === "missed" ? missed : kind === "derive" ? derivations : exercises,
    );
    change(kind);
    window.scrollTo(0, 0);
  }
  if (mode)
    return (
      <Quiz
        pool={review}
        derive={mode === "derive"}
        update={update}
        exit={() => change("")}
      />
    );
  return (
    <main className="wrap study">
      <div className="studyTop">
        <div>
          <h1>Fundamentals</h1>
          <p>
            {total} of {exercises.length} questions recalled ·{" "}
            {derivations.filter((q) => data[q.id]?.solved).length} of 10
            derivations
          </p>
        </div>
        <div className="actions">
          <button
            className="secondary"
            onClick={() => begin("missed")}
            disabled={!missed.length}
          >
            <RotateCcw />
            Review ({missed.length})
          </button>
          <button className="secondary" onClick={() => begin("derive")}>
            Derivations
          </button>
          <button className="primary" onClick={() => begin("rapid")}>
            <Timer />
            Rapid fire
          </button>
        </div>
      </div>
      <nav className="subjects">
        {tracks.map((t) => (
          <a
            className={t.title === topic ? "on" : ""}
            key={t.id}
            href={"#/learn/" + t.id + "-1"}
          >
            {t.title}
          </a>
        ))}
      </nav>
      <div className="studyBody">
        <section className="lessonMenu">
          {track.map((l) => {
            const count = exercises.filter(
              (q) => q.lesson === l && data[q.id]?.solved,
            ).length;
            return (
              <a
                className={lesson === l ? "selected" : ""}
                href={"#/learn/" + l.id}
                key={l.id}
              >
                {count === 2 ? <CheckCircle2 className="Solved" /> : <Circle />}
                {l.title}
                <small>{count}/2</small>
              </a>
            );
          })}
        </section>
        <div className="panel lesson" key={lesson.id}>
          <div className="lecture">
            <a href={lesson.source} target="_blank" rel="noreferrer">
              <BookOpen />
              {lesson.label}
              <ExternalLink />
            </a>
            <h2>{lesson.title}</h2>
            <p>{lesson.concept}</p>
            <Formula lesson={lesson} />
            <h3>Worked example</h3>
            <p>{lesson.example}</p>
            <h3>Test yourself</h3>
            {exercises
              .filter((q) => q.lesson === lesson)
              .map((q) => (
                <Question
                  key={q.id}
                  item={q}
                  record={data[q.id]}
                  update={update}
                />
              ))}
            <h3>Notes</h3>
            <textarea
              aria-label="Lesson notes"
              placeholder="Capture your derivation, assumptions or mistakes…"
              value={data[lesson.id]?.notes || ""}
              onChange={(e) => update(lesson.id, { notes: e.target.value })}
            />
            <a className="practiceLink" href={"#/problem/" + lesson.problem}>
              Practice · {bank.problems[lesson.problem - 1].title}
              <ArrowRight />
            </a>
          </div>
          <div className="lessonFoot">
            <a href={index ? "#/learn/" + lessons[index - 1].id : undefined}>
              <ArrowLeft />
              Previous
            </a>
            {index + 1 < lessons.length ? (
              <a href={"#/learn/" + lessons[index + 1].id}>
                Next lesson
                <ArrowRight />
              </a>
            ) : (
              <button onClick={() => begin("rapid")}>
                Start rapid fire
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
