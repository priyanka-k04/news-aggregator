import { useEffect, useRef, useState } from "react";

const uid =
  localStorage.getItem("uid") ||
  (() => { const i = crypto.randomUUID(); localStorage.setItem("uid", i); return i; })();

async function req(path, opt = {}) {
  const r = await fetch("/api" + path, { ...opt, headers: { "Content-Type": "application/json", "x-user-id": uid } });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Request failed");
  return d;
}
const post = (p, b) => req(p, { method: "POST", body: JSON.stringify(b || {}) });
const CATS = ["tech", "finance", "global", "sports"];
const ago = (iso) => {
  if (!iso) return "";
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  return m < 1 ? "just now" : m < 60 ? `${m}m ago` : m < 1440 ? `${Math.floor(m / 60)}h ago` : `${Math.floor(m / 1440)}d ago`;
};

function Card({ a, saved, onOpen, onSave }) {
  const [sum, setSum] = useState(null);
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  async function summarize(e) {
    e.stopPropagation();
    if (sum) return setShow(!show);
    setBusy(true); setErr("");
    try { setSum(await post(`/articles/${a.id}/summarize`)); setShow(true); }
    catch (x) { setErr(x.message); }
    setBusy(false);
  }
  return (
    <article className="card" onClick={() => onOpen(a)}>
      {a.image && <img src={a.image} alt="" loading="lazy" onError={(e) => (e.currentTarget.style.display = "none")} />}
      <div className="cb">
        <div className="meta"><span className="src">{a.source}</span><span>{ago(a.publishedAt)}</span>{a.sentiment && <span>{a.sentiment}</span>}</div>
        <h3>{a.title}</h3>
        {show && sum ? <ul>{sum.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul> : <p style={{ margin: 0, color: "#555" }}>{a.description}</p>}
        {a.tags?.length > 0 && <div className="meta">{a.tags.map((t) => <span key={t}>#{t}</span>)}</div>}
        <div className="row">
          <button disabled={busy} onClick={summarize}>{busy ? "Summarizing…" : show ? "Hide summary" : "Summarize"}</button>
          <button onClick={(e) => { e.stopPropagation(); onSave(a); }}>{saved ? "★ Saved" : "☆ Save"}</button>
        </div>
        {err && <small className="err">{err}</small>}
      </div>
    </article>
  );
}

function Feed({ cat, ids, onOpen, onSave }) {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [mock, setMock] = useState(false);
  const [tries, setTries] = useState(0);
  const end = useRef(null);

  useEffect(() => {
    let off = false;
    setLoading(true); setErr("");
    req(`/articles?category=${cat}&page=${page}&limit=10`)
      .then((d) => {
        if (off) return;
        setItems((v) => { const s = new Set(v.map((x) => x.id)); return [...v, ...d.items.filter((x) => !s.has(x.id))]; });
        setMore(d.hasMore); setMock(d.usedMock);
      })
      .catch((e) => !off && setErr(e.message))
      .finally(() => !off && setLoading(false));
    return () => { off = true; };
  }, [cat, page, tries]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting && !loading && more && !err) setPage((p) => p + 1); }, { rootMargin: "300px" });
    if (end.current) io.observe(end.current);
    return () => io.disconnect();
  }, [loading, more, err]);

  return (
    <>
      {mock && <p className="note">Live news unavailable, showing sample articles.</p>}
      <div className="grid">{items.map((a) => <Card key={a.id} a={a} saved={ids.has(a.id)} onOpen={onOpen} onSave={onSave} />)}</div>
      {loading && <p className="msg">Loading…</p>}
      {err && <p className="msg err">{err} <button onClick={() => setTries((t) => t + 1)}>Retry</button></p>}
      {!more && items.length > 0 && <p className="msg">You're all caught up.</p>}
      <div ref={end} style={{ height: 1 }} />
    </>
  );
}

function Library({ kind, ids, onOpen, onSave }) {
  const [items, setItems] = useState(null);
  const [err, setErr] = useState("");
  useEffect(() => { req(kind === "saved" ? "/bookmarks" : "/history").then((d) => setItems(d.items)).catch((e) => setErr(e.message)); }, [kind]);
  if (err) return <p className="msg err">{err}</p>;
  if (!items) return <p className="msg">Loading…</p>;
  const list = items.filter((a) => kind !== "saved" || ids.has(a.id));
  if (!list.length) return <p className="msg">{kind === "saved" ? "No saved articles yet." : "Nothing read yet."}</p>;
  return <div className="grid">{list.map((a) => <Card key={a.id} a={a} saved={ids.has(a.id)} onOpen={onOpen} onSave={onSave} />)}</div>;
}

function Modal({ a, saved, onClose, onSave }) {
  const [q, setQ] = useState("");
  const [thread, setThread] = useState([]);
  useEffect(() => { post("/history", { articleId: a.id }).catch(() => {}); }, [a.id]);
  async function ask(e) {
    e.preventDefault();
    const question = q.trim();
    if (!question) return;
    setQ("");
    try { const r = await post(`/articles/${a.id}/ask`, { question }); setThread((t) => [...t, { question, answer: r.answer }]); }
    catch (x) { setThread((t) => [...t, { question, answer: x.message }]); }
  }
  return (
    <div className="bd" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} style={{ alignSelf: "flex-end" }}>Close ×</button>
        {a.image && <img src={a.image} alt="" onError={(e) => (e.currentTarget.style.display = "none")} />}
        <div className="meta"><span className="src">{a.source}</span><span>{ago(a.publishedAt)}</span></div>
        <h2 style={{ margin: 0 }}>{a.title}</h2>
        <p>{a.body || a.description || "No preview text available."}</p>
        <a href={a.url} target="_blank" rel="noopener noreferrer">Read full article ↗</a>
        <div className="row"><button onClick={() => onSave(a)}>{saved ? "★ Saved" : "☆ Bookmark"}</button></div>
        <h4 style={{ margin: 0 }}>Ask about this article</h4>
        {thread.map((m, i) => <div key={i}><b>{m.question}</b><p style={{ margin: "2px 0" }}>{m.answer}</p></div>)}
        <form className="row" onSubmit={ask}>
          <input style={{ flex: 1, padding: 8 }} value={q} maxLength={300} onChange={(e) => setQ(e.target.value)} placeholder="Ask a question…" />
          <button>Ask</button>
        </form>
      </div>
    </div>
  );
}

export default function App() {
  const [view, setView] = useState("feed");
  const [cat, setCat] = useState("tech");
  const [sel, setSel] = useState(null);
  const [ids, setIds] = useState(new Set());
  const [toast, setToast] = useState("");

  useEffect(() => { req("/bookmarks").then((d) => setIds(new Set(d.items.map((a) => a.id)))).catch(() => {}); }, []);

  const mark = (id, on) => setIds((p) => { const n = new Set(p); on ? n.add(id) : n.delete(id); return n; });
  async function save(a) {
    const had = ids.has(a.id);
    mark(a.id, !had);
    try { await (had ? req(`/bookmarks/${a.id}`, { method: "DELETE" }) : post("/bookmarks", { articleId: a.id })); }
    catch (e) { mark(a.id, had); setToast(e.message); setTimeout(() => setToast(""), 3000); }
  }

  return (
    <>
      <header>
        <div className="row" style={{ marginTop: 0, justifyContent: "space-between" }}>
          <b>NewsFlow</b>
          <div className="row" style={{ marginTop: 0 }}>
            {["feed", "saved", "history"].map((v) => <button key={v} className={view === v ? "on" : ""} onClick={() => setView(v)}>{v}</button>)}
          </div>
        </div>
        {view === "feed" && <div className="row">{CATS.map((c) => <button key={c} className={cat === c ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}</div>}
      </header>
      <main>
        {view === "feed"
          ? <Feed key={cat} cat={cat} ids={ids} onOpen={setSel} onSave={save} />
          : <Library key={view} kind={view} ids={ids} onOpen={setSel} onSave={save} />}
      </main>
      {sel && <Modal a={sel} saved={ids.has(sel.id)} onClose={() => setSel(null)} onSave={save} />}
      {toast && <div className="toast">{toast}</div>}
    </>
  );
}