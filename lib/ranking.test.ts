import { describe, expect, it } from 'vitest';
import { rank } from './ranking';

describe('feed ranking', () => {
    it('keeps only the highest-ranked post for each YouTube video', () => {
        const now = new Date();
        const result = rank(
            { longTerm: {}, session: {}, tagAffinity: {}, followedAuthors: [] },
            [
                { id: 'p1', topic: 'food', tags: [], authorId: 'a1', likes: 100, views: 1000, createdAt: now, format: 'video', youtubeUrl: 'https://www.youtube.com/watch?v=video123' },
                { id: 'p2', topic: 'travel', tags: [], authorId: 'a2', likes: 10, views: 1000, createdAt: now, format: 'video', youtubeUrl: 'https://youtu.be/video123' },
                { id: 'p3', topic: 'music', tags: [], authorId: 'a3', likes: 10, views: 1000, createdAt: now, format: 'video', youtubeUrl: 'https://www.youtube.com/watch?v=unique456' },
            ],
            [],
            [],
            { exploration: 0.4, freshness: 0.5, limit: 2 },
        );

        expect(result.items.map(post => post.id)).toContain('p1');
        expect(result.items.map(post => post.id)).not.toContain('p2');
        expect(result.items).toHaveLength(2);
    });
});
