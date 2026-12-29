import type { LinkControls } from '@volt/interface';
import type { LinkSources } from './link-target.ts';

export const createLinks = (sources: LinkSources): LinkControls => ({
  loadReach: async () => {
    const { findLinkTarget } = await import('./find-link-target.ts');
    return (link) => findLinkTarget(link, sources) !== undefined;
  },
  follow: async (link) => {
    if (link === '') return;
    const { followLink } = await import('./follow-link.ts');
    followLink(link, sources);
  },
});
