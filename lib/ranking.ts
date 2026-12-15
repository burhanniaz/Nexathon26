import { CONFIG } from './config'; import { detectMood, moodParams, EventSignal } from './mood';
type P = { id: string; topic: string; tags: string[]; authorId: string; likes: number; views: number; createdAt: Date; format: string; youtubeUrl?: string | null }; type U = { longTerm: Record<string, number>; session: Record<string, number>; tagAffinity: Record<string, number>; followedAuthors: string[] };
const clamp = (x: number) => Math.max(0, Math.min(1, x)); const hours = (d: Date) => (Date.now() - d.getTime()) / 36e5;
function youtubeVideoKey(value: string) {
    try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase().replace(/^www\./, "");
        const videoId = host === "youtu.be"
            ? url.pathname.split("/").filter(Boolean)[0]
            : host.endsWith("youtube.com") || host.endsWith("youtube-nocookie.com")
                ? url.searchParams.get("v") ?? url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1]
                : undefined;
        return videoId ? `youtube:${videoId}` : value.trim();
    } catch {
        return value.trim();
    }
}
function rankWithDuplicates(user: U, posts: P[], events: EventSignal[], trends: { topic: string; strength: number }[], opts: { exploration: number; freshness: number; limit: number }) { const mood = detectMood(events), mp = moodParams(mood.mood); const seen = new Set((events as (EventSignal & { postId?: string })[]).map(e => e.postId)); const scored = posts.map(p => { const interest = clamp(((user.longTerm[p.topic] || 0) * mp.long + (user.session[p.topic] || 0) * (1 - mp.long)) + p.tags.reduce((s, t) => s + (user.tagAffinity[t] || 0), 0) / (p.tags.length || 1) * .25); const recency = Math.exp(-hours(p.createdAt) / CONFIG.halfLifeHours); const popularity = clamp(Math.log1p(p.likes) / (Math.log1p(p.views) + 1)); const trend = (trends.find(t => t.topic === p.topic)?.strength || 0) * interest; const novelty = 1 - Math.max(user.longTerm[p.topic] || 0, user.session[p.topic] || 0); const author = user.followedAuthors.includes(p.authorId) ? 1 : 0; const already = seen.has(p.id) ? 1 : 0; const w = CONFIG.weights; const total = clamp(interest * w.interest + recency * (w.recency + opts.freshness * .08) + popularity * w.popularity + trend * w.trending + novelty * (w.novelty + opts.exploration * .1) + author * w.author - already * w.penalty); const reason = interest > .45 ? `Because you care about ${p.topic}.` : trend > .2 ? `${p.topic} is trending, and it fits your interests.` : novelty > .65 ? 'A high-quality discovery beyond your usual feed.' : 'Fresh content selected for your session.'; return { ...p, total, breakdown: { interest, recency, popularity, author, trending: trend, novelty }, reason, flags: { explore: novelty > .65, trending: trend > .2, followed: author > 0 } } }).sort((a, b) => b.total - a.total || a.id.localeCompare(b.id)); const out: typeof scored = []; for (const x of scored) { const recent = out.slice(-mp.maxRun); const same = recent.filter(y => y.topic === x.topic || y.authorId === x.authorId).length; if (same >= mp.maxRun) continue; out.push(x); if (out.length >= opts.limit) break } return { items: out, mood, metrics: { distinctTopics: new Set(out.map(x => x.topic)).size, noveltyShare: out.filter(x => x.flags.explore).length / (out.length || 1) } } }
export function rank(user: U, posts: P[], events: EventSignal[], trends: { topic: string; strength: number }[], opts: { exploration: number; freshness: number; limit: number }) {
    const result = rankWithDuplicates(user, posts, events, trends, { ...opts, limit: posts.length });
    const usedVideos = new Set<string>();
    const items = result.items.filter(post => {
        if (!post.youtubeUrl) return true;
        const key = youtubeVideoKey(post.youtubeUrl);
        if (usedVideos.has(key)) return false;
        usedVideos.add(key);
        return true;
    }).slice(0, opts.limit);
    return {
        ...result,
        items,
        metrics: {
            ...result.metrics,
            distinctTopics: new Set(items.map(post => post.topic)).size,
            noveltyShare: items.filter(post => post.flags.explore).length / (items.length || 1),
        },
    };
}
export function updateAffinity(current: Record<string, number>, topic: string, type: string, fast: boolean) { const delta = type === 'save' || type === 'like' || type === 'share' ? 1 : type === 'skip' ? -1 : .25; const rate = fast ? .3 : .05; return { ...current, [topic]: clamp((current[topic] || 0) * (1 - rate) + (delta > 0 ? 1 : 0) * rate + Math.min(0, delta) * rate) } }
