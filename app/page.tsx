"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bookmark,
  Heart,
  RefreshCw,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { verifiedVideoIds } from "../data/youtube-links";

type Card = {
  id: string;
  title: string;
  topic: string;
  authorId: string;
  format: string;
  durationSec: number;
  youtubeUrl?: string;
  total: number;
  reason: string;
  flags: { explore: boolean; trending: boolean; followed: boolean };
  breakdown: Record<string, number>;
};

type Feed = {
  items: Card[];
  mood: { mood: string; reason: string; confidence: number };
  metrics: { distinctTopics: number; noveltyShare: number };
  onboarding: boolean;
};

type ReactionType = "like" | "save" | "view" | "skip";

const people = ["ayesha", "bilal", "hina", "usman", "sara", "newbie"];

function youtubeVideoId(url: string, title: string) {
  try {
    const source = new URL(url);
    const videoId = source.searchParams.get("v");
    if (videoId) return videoId;
    const embeddedId = source.pathname.match(/\/embed\/([\w-]{11})/)?.[1];
    if (embeddedId) return embeddedId;
  } catch {
    // Fall through to the verified demo catalog.
  }
  const position = Array.from(title).reduce((total, character) => total + character.charCodeAt(0), 0);
  return verifiedVideoIds[position % verifiedVideoIds.length];
}

export default function Home() {
  const [user, setUser] = useState("ayesha");
  const [feed, setFeed] = useState<Feed | null>(null);
  const [exploration, setExploration] = useState(0.4);
  const [freshness, setFreshness] = useState(0.5);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reactions, setReactions] = useState<Record<string, Partial<Record<ReactionType, boolean>>>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        user_id: user,
        limit: "10",
        exploration: String(exploration),
        freshness: String(freshness),
      });
      const response = await fetch(`/api/feed?${params}`);
      if (!response.ok) throw new Error("The feed could not be loaded.");
      setFeed(await response.json());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The feed could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [exploration, freshness, user]);

  useEffect(() => {
    const timeout = window.setTimeout(() => void load(), 180);
    return () => window.clearTimeout(timeout);
  }, [load]);

  async function react(postId: string, type: ReactionType) {
    const reactionKey = `${user}:${postId}`;
    setReactions((current) => ({
      ...current,
      [reactionKey]: { ...current[reactionKey], [type]: true },
    }));
    try {
      await fetch("/api/event", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          user_id: user,
          post_id: postId,
          type,
          dwell_ms: type === "view" ? 45000 : 0,
        }),
      });
    } finally {
      void load();
    }
  }

  async function shock() {
    await fetch("/api/trending", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ topic: "cricket", strength: 0.9, duration_minutes: 30 }),
    });
    void load();
  }

  async function reset() {
    await fetch("/api/reset", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ user_id: user }),
    });
    void load();
  }

  return (
    <main className="mood">
      <header>
        <div className="wordmark">PULSE / MOODFEED</div>
        <div className="headcontrols">
          <label>
            Viewer
            <select value={user} onChange={(event) => setUser(event.target.value)}>
              {people.map((person) => <option key={person}>{person}</option>)}
            </select>
          </label>
          <button className="reset" onClick={reset}><RefreshCw size={15} /> Reset signals</button>
        </div>
      </header>

      <section className="intro">
        <div>
          <span className="eyebrow">ADAPTIVE SHORT-FORM DISCOVERY</span>
          <h1>Your mood changes.<br /><span>Your feed should too.</span></h1>
          <p>Personal relevance, live session signals, and healthy discovery—without popularity deciding what matters.</p>
        </div>
        <div className="moodcard">
          <Sparkles size={25} />
          <div><small>SESSION MOOD · {Math.round((feed?.mood.confidence ?? 0.4) * 100)}% CONFIDENT</small><strong>{feed?.mood.mood ?? "Exploring"}</strong><p>{feed?.mood.reason ?? "A balanced starting feed while we learn your taste."}</p></div>
        </div>
      </section>

      <section className="toolbar">
        <SlidersHorizontal size={20} />
        <div className="sliders">
          <label>Familiar <input type="range" min="0" max="1" step="0.1" value={exploration} onChange={(event) => setExploration(Number(event.target.value))} /> Explore</label>
          <label>Evergreen <input type="range" min="0" max="1" step="0.1" value={freshness} onChange={(event) => setFreshness(Number(event.target.value))} /> Fresh</label>
        </div>
        <button className="trendbtn" onClick={shock}><TrendingUp size={19} /> Trend shock: Cricket</button>
      </section>

      <section className="grid">
        <aside>
          <div className="sidebox">
            <span className="eyebrow">LIVE MODEL</span>
            <h3>Signals that shape this feed</h3>
            <ul><li>Long-term interests</li><li>Fast session affinity</li><li>Freshness &amp; discovery</li><li>Relevant trends only</li></ul>
          </div>
          <div className="sidebox stat"><strong>{feed?.metrics.distinctTopics ?? 0}</strong><span>distinct topics in your feed</span><strong>{Math.round((feed?.metrics.noveltyShare ?? 0) * 100)}%</strong><span>intentional discovery</span></div>
        </aside>
        <div>
          <div className="feedtitle"><div><span className="eyebrow">FOR {user.toUpperCase()}</span><h2>Signal, not noise.</h2></div><span className="live">● RANKING LIVE</span></div>
          {error && <div className="error">{error} Run <code>npm run db:push</code> and <code>npm run db:seed</code>, then refresh.</div>}
          {loading && <div className="skeleton">Ranking your next discoveries…</div>}
          {!loading && feed?.items.map((item, index) => {
            const videoId = youtubeVideoId(item.youtubeUrl ?? "", item.title);
            const previewUrl = `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`;
            const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
            const activeReactions = reactions[`${user}:${item.id}`] ?? {};
            return (
            <article className="moodpost" key={item.id}>
              <div className="rank">{String(index + 1).padStart(2, "0")}</div>
              <div className="postcopy">
                <div className="tagline"><b>{item.topic}</b> {item.format} · {Math.round(item.durationSec / 60)} MIN {item.flags.explore && <em>EXPLORE</em>} {item.flags.trending && <em className="hot">TRENDING</em>}</div>
                <h3>{item.title}</h3>
                <p>{item.reason}</p>
                {previewUrl && (
                  <div className="videoPreview">
                    <iframe
                      src={previewUrl}
                      title={`YouTube preview: ${item.title}`}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                    />
                  </div>
                )}
                <details><summary>Why am I seeing this? · {item.total} match</summary><div className="scores">{Object.entries(item.breakdown).map(([name, score]) => <span key={name}>{name}: {score}</span>)}</div></details>
                <div className="reaction">
                  <a className="watch" href={watchUrl} target="_blank" rel="noreferrer" onClick={() => { void react(item.id, "view"); }}>▶ Watch on YouTube</a>
                  <button className={activeReactions.like ? "active like" : ""} onClick={() => void react(item.id, "like")}><Heart size={17} fill={activeReactions.like ? "currentColor" : "none"} /> Like</button>
                  <button className={activeReactions.save ? "active save" : ""} onClick={() => void react(item.id, "save")}><Bookmark size={16} fill={activeReactions.save ? "currentColor" : "none"} /> Save</button>
                  <button className={activeReactions.view ? "active watched" : ""} onClick={() => void react(item.id, "view")}>Watched fully</button>
                  <button className={activeReactions.skip ? "active skipped" : ""} onClick={() => void react(item.id, "skip")}><SkipForward size={16} /> Skip</button>
                </div>
              </div>
            </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
