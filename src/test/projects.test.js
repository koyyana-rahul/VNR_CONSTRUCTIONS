import { describe, it, expect } from 'vitest';
import {
  projects,
  getProjectBySlug,
  getRelatedProjects,
  getCategoryLabel,
  getStatusMeta,
  hasPlaceholderProjects,
} from '../data/projects.js';

/* ==========================================================================
   RELATED-PROJECT UNIQUENESS

   Regression cover for:
     "Encountered two children with the same key, `p-001`"

   `getRelatedProjects` builds its result from two independent sources — the
   explicit `relatedIds` list and a same-category fallback — so a record can
   arrive twice. It did, for p-007 and p-008, and the related-projects rail
   renders `key={project.id}`.
   ========================================================================== */

describe('getRelatedProjects', () => {
  it('never returns the same project twice', () => {
    projects.forEach((project) => {
      const ids = getRelatedProjects(project).map((p) => p.id);
      expect(new Set(ids).size, `duplicates for ${project.id}: ${ids}`).toBe(ids.length);
    });
  });

  it('never includes the project it is related to', () => {
    projects.forEach((project) => {
      const ids = getRelatedProjects(project).map((p) => p.id);
      expect(ids).not.toContain(project.id);
    });
  });

  it('never contains a missing or undefined entry', () => {
    projects.forEach((project) => {
      getRelatedProjects(project).forEach((related) => {
        expect(related).toBeTruthy();
        expect(related.id).toBeTruthy();
      });
    });
  });

  it('respects the limit', () => {
    projects.forEach((project) => {
      expect(getRelatedProjects(project).length).toBeLessThanOrEqual(3);
      expect(getRelatedProjects(project, 1).length).toBeLessThanOrEqual(1);
    });
  });

  it('keeps explicit relatedIds ahead of the same-category fallback', () => {
    // p-001 names p-002 first; that ordering is an editorial choice and must
    // survive the dedupe.
    const ids = getRelatedProjects(getProjectBySlug('sample-independent-home-01')).map(
      (p) => p.id,
    );
    expect(ids[0]).toBe('p-002');
  });

  it('returns an empty array for a missing project', () => {
    expect(getRelatedProjects(null)).toEqual([]);
    expect(getRelatedProjects(undefined)).toEqual([]);
  });

  it('fills up to the limit with distinct entries where enough exist', () => {
    // p-001 has two explicit relations plus one other independent home.
    expect(getRelatedProjects(getProjectBySlug('sample-independent-home-01'))).toHaveLength(3);
  });
});

/* ==========================================================================
   PORTFOLIO DATA INTEGRITY
   ========================================================================== */

describe('project records', () => {
  it('have unique ids and slugs', () => {
    expect(new Set(projects.map((p) => p.id)).size).toBe(projects.length);
    expect(new Set(projects.map((p) => p.slug)).size).toBe(projects.length);
  });

  it('only reference related ids that exist', () => {
    projects.forEach((project) => {
      (project.relatedIds ?? []).forEach((id) => {
        expect(projects.map((p) => p.id), `${project.id} -> ${id}`).toContain(id);
      });
    });
  });

  it('resolve to a known category and status', () => {
    projects.forEach((project) => {
      expect(getCategoryLabel(project.category)).not.toBe(project.category);
      expect(getStatusMeta(project.status)).toBeTruthy();
    });
  });
});

/* The portfolio is placeholder data until VNR supplies real records. This is a
   live honesty guarantee, not a snapshot — it flips to `false` on its own the
   day someone sets `verified: true` on a real record. */
describe('placeholder disclosure', () => {
  it('reports placeholder data while any record is unverified', () => {
    expect(hasPlaceholderProjects).toBe(projects.some((p) => !p.verified));
  });
});