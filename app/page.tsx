"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bookmark,
  ChevronRight,
  CircleDot,
  Heart,
  Play,
  RefreshCw,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { verifiedVideoIds } from "../data/youtube-links";

type ReactionType = "like" | "save" | "view" | "skip";
type Card = { id: string; title: string; topic: string; format: string; durationSec: number; youtubeUrl?: string; total: number; reason: string; flags: { explore: boolean; trending: boolean }; breakdown: Record<string, number> };
type Feed = { items: Card[]; mood: { mood: string; reason: string; confidence: number }; metrics: { distinctTopics: number; noveltyShare: number }; onboarding: boolean };

const people = ["ayesha", "bilal", "hina", "usman", "sara", "newbie"];

function youtubeVideoId(url: string, title: string) {
  try {
    const source = new URL(url);
    const id = source.searchParams.get("v") ?? source.pathname.match(/\/embed\/([\w-]{11})/)?.[1];
    if (id) return id;
  } catch { /* use a verified fallback below */ }
  const position = Array.from(title).reduce((total, character) => total + character.charCodeAt(0), 0);
  return verifiedVideoIds[position % verifiedVideoIds.length];
}

export default function MoodFeed() {
  const [user, setUser] = useState("ayesha");
  const [feed, setFeed] = useState<Feed | null>(null);
  const [exploration, setExploration] = useState(0.4);
  const [freshness, setFreshness] = useState(0.5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reactions, setReactions] = useState<Record<string, Partial<Record<ReactionType, boolean>>>>({});

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ user_id: user, limit: "10", exploration: String(exploration), freshness: String(freshness) });
      const response = await fetch(`/api/feed?${params}`);
      const body = await response.json();
      if (!response.ok) throw new Error(body.error ?? "Unable to load the feed.");
      setFeed(body);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to load the feed.");
    } finally {
      setLoading(false);
    }
  }, [exploration, freshness, user]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 180);
    return () => window.clearTimeout(timeout);
  }, [load]);

  async function react(postId: string, type: ReactionType) {
    const key = `${user}:${postId}`;
    setReactions((current) => ({ ...current, [key]: { ...current[key], [type]: true } }));
    try {
      await fetch("/api/event", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ user_id: user, post_id: postId, type, dwell_ms: type === "view" ? 45000 : 0 }) });
    } finally { void load(); }
  }

  async function shock() {
    await fetch("/api/trending", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ topic: "cricket", strength: 0.9, duration_minutes: 30 }) });
    void load();
  }

  async function reset() {
    await fetch("/api/reset", { method: "POST" });
    setReactions({});
    void load();
  }

  const mood = feed?.mood;
  const topics = feed?.metrics.distinctTopics ?? 0;
  const discovery = Math.round((feed?.metrics.noveltyShare ?? 0) * 100);

  return <main className="studio-shell">
    <div className="ambient ambient-one" /><div className="ambient ambient-two" />
    <header className="topbar">
      <a className="brand" href="#feed" aria-label="Pulse home"><span className="brand-mark"><CircleDot size={18} /></span><span>PULSE</span><i>ADAPTIVE DISCOVERY</i></a>
      <div className="topbar-actions">
        <span className="system-status"><b /> RANKING LIVE</span>
        <label className="profile-select"><span>Viewing as</span><select value={user} onChange={(event) => setUser(event.target.value)}>{people.map((person) => <option key={person}>{person}</option>)}</select></label>
        <button className="icon-button" onClick={reset} title="Reset personalization"><RefreshCw size={16} /></button>
      </div>
    </header>

    <section className="hero">
      <div className="hero-copy">
        <div className="kicker"><Sparkles size={14} /> PERSONALIZED VIDEO INTELLIGENCE</div>
        <h1>Your attention is<br /><em>worth protecting.</em></h1>
        <p>Pulse learns from your intent—not the crowd—to compose a video feed that stays relevant, fresh, and deliberately diverse.</p>
        <div className="hero-proof"><span><b>01</b> Live session signals</span><span><b>02</b> Interest graph</span><span><b>03</b> Diversity ranking</span></div>
      </div>
      <aside className="session-card">
        <div className="session-top"><span>SESSION STATE</span><div className="pulse-dot" /></div>
        <h2>{mood?.mood.replace("_", " ") ?? "Exploring"}</h2>
        <p>{mood?.reason ?? "Building your first precision feed."}</p>
        <div className="confidence"><div><span>Model confidence</span><b>{Math.round((mood?.confidence ?? 0.4) * 100)}%</b></div><div className="meter"><i style={{ width: `${Math.round((mood?.confidence ?? 0.4) * 100)}%` }} /></div></div>
        <div className="session-footer"><span>UPDATED NOW</span><span>PRIVATE BY DESIGN</span></div>
      </aside>
    </section>

    <section className="command-deck" aria-label="Feed controls">
      <div className="deck-label"><SlidersHorizontal size={17} /><div><b>Tune your feed</b><span>Signals update instantly</span></div></div>
      <label className="range-control"><span><b>Familiar</b><b>Explore</b></span><input aria-label="Exploration" type="range" min="0" max="1" step="0.05" value={exploration} onChange={(event) => setExploration(Number(event.target.value))} /></label>
      <label className="range-control"><span><b>Evergreen</b><b>Fresh</b></span><input aria-label="Freshness" type="range" min="0" max="1" step="0.05" value={freshness} onChange={(event) => setFreshness(Number(event.target.value))} /></label>
      <button className="trend-button" onClick={shock}><TrendingUp size={17} /> Inject cricket trend <ChevronRight size={15} /></button>
    </section>

    <section className="workspace" id="feed">
      <aside className="intelligence-rail">
        <div className="rail-card signal-card"><span className="rail-label">THE SIGNAL LAYER</span><h3>What shapes this feed</h3><ul><li><i className="lavender" />Long-term taste profile</li><li><i className="cyan" />In-session intent</li><li><i className="pink" />Freshness &amp; discovery</li><li><i className="lime" />Contextual trends</li></ul></div>
        <div className="rail-card metric-card"><div><b>{String(topics).padStart(2, "0")}</b><span>distinct topics</span></div><div><b>{discovery}%</b><span>intentional discovery</span></div></div>
        <div className="rail-note"><Sparkles size={15} /><p>Popularity never gets the final say.</p></div>
      </aside>

      <section className="feed-area">
        <header className="feed-header"><div><span className="rail-label">CURATED FOR {user.toUpperCase()}</span><h2>Designed to feel <em>intentional.</em></h2></div><div className="feed-count"><Play size={14} /><b>{feed?.items.length ?? 0}</b> selected now</div></header>
        {error && <div className="error-panel"><b>Feed unavailable.</b> {error} Run <code>npm run db:push</code> then <code>npm run db:seed</code>.</div>}
        {loading && !feed && <div className="loading-panel"><span /><span /><span /> Composing your feed</div>}
        <div className="feed-grid">
          {feed?.items.map((item, index) => {
            const id = youtubeVideoId(item.youtubeUrl ?? "", item.title);
            const reactionsForCard = reactions[`${user}:${item.id}`] ?? {};
            return <article className="video-card" key={item.id}>
              <div className="video-frame">
                <iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&playsinline=1`} title={`YouTube preview: ${item.title}`} loading={index < 2 ? "eager" : "lazy"} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
                <div className="card-index">{String(index + 1).padStart(2, "0")}</div>
                <div className="video-badges"><span>{item.topic}</span>{item.flags.trending && <span className="trending">RISING</span>}</div>
              </div>
              <div className="card-body">
                <div className="card-meta"><span>{item.format}</span><i /> <span>{Math.max(1, Math.round(item.durationSec / 60))} MIN</span>{item.flags.explore && <b>DISCOVER</b>}</div>
                <h3>{item.title}</h3><p>{item.reason}</p>
                <div className="card-bottom"><details><summary>Why this?</summary><div className="score-list">{Object.entries(item.breakdown).slice(0, 3).map(([name, score]) => <span key={name}>{name}<i><b style={{ width: `${Math.min(100, Number(score) * 100)}%` }} /></i></span>)}</div></details><span className="match-score">{Math.round(Number(item.total) * 100)}% match</span></div>
                <div className="action-dock">
                  <button className={reactionsForCard.like ? "is-active like" : ""} onClick={() => void react(item.id, "like")} aria-label="Like"><Heart size={16} fill={reactionsForCard.like ? "currentColor" : "none"} /></button>
                  <button className={reactionsForCard.save ? "is-active save" : ""} onClick={() => void react(item.id, "save")} aria-label="Save"><Bookmark size={15} fill={reactionsForCard.save ? "currentColor" : "none"} /></button>
                  <button className="watch-link" onClick={() => void react(item.id, "view")}><Play size={14} /> Watched</button>
                  <a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noreferrer">Open <ChevronRight size={14} /></a>
                  <button className={reactionsForCard.skip ? "is-active skip" : ""} onClick={() => void react(item.id, "skip")} aria-label="Skip"><SkipForward size={15} /></button>
                </div>
              </div>
            </article>;
          })}
        </div>
      </section>
    </section>
  </main>;
}
