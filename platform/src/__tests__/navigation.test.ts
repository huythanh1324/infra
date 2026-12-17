import { describe, expect, it } from 'vitest';
import { TRACKS } from '../data/curriculum';
import { CATEGORIES, categoryOf, readingMinutes } from '../data/categories';
import { searchItems } from '../components/common/SearchCommand';

describe('categories', () => {
  it('put every track in exactly one category', () => {
    for (const t of TRACKS) {
      expect(CATEGORIES.filter((c) => c.tracks.includes(t.id))).toHaveLength(1);
      expect(categoryOf(t)).toBeTruthy();
    }
  });
  it('give every topic a positive reading time', () => {
    for (const t of TRACKS) for (const m of t.modules) expect(readingMinutes(m, 'advanced')).toBeGreaterThan(0);
  });
});

describe('global search', () => {
  it('ranks the matching topic first', () => {
    expect(searchItems('kubernetes')[0].to).toBe('/module/2.3');
    expect(searchItems('az-900').some((i) => i.to === '/paths/az-900')).toBe(true);
  });
  it('shows pages for an empty query and nothing for nonsense', () => {
    expect(searchItems('').every((i) => i.group === 'Pages')).toBe(true);
    expect(searchItems('zzqqxx')).toHaveLength(0);
  });
  it('keeps results of a group together', () => {
    const groups = searchItems('model').map((i) => i.group);
    const seen = groups.filter((g, i) => groups.indexOf(g) === i);
    expect(groups.join()).toBe(seen.flatMap((g) => groups.filter((x) => x === g)).join());
  });
});
