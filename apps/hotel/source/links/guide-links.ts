import type { Tip } from '@volt/interface';
import { findLandmark } from '@volt/interface/landmarks';
import type { LinkReaders, LinkSources, LinkTarget } from './link-target.ts';

const TOUR_MESSAGE = 'help.tour.newbie.message';

const readTips = (path: readonly string[]): readonly Tip[] =>
  path.flatMap((name, index) => {
    const textKey = path[index + 1];
    const landmark = index % 2 === 0 ? findLandmark(name) : undefined;
    return landmark && textKey ? [{ landmark, textKey }] : [];
  });

export const createTourTarget =
  ({ session, texts }: LinkSources): LinkTarget =>
  async () => {
    const words = await texts.loadWindowTexts();
    session.panelCommands.help.ask({ kind: 'tour', text: words.getOriginal(TOUR_MESSAGE) ?? '' });
  };

export const createGuideLinks = ({ signpost, tips }: LinkSources): LinkReaders => {
  const point = (name = '') => {
    const landmark = findLandmark(name);
    return landmark && (() => signpost.pointAt(landmark));
  };
  return {
    helpBubble: ([action, ...path]) => {
      if (action === 'add') return () => tips.add(readTips(path));
      const landmark = action === 'remove' ? findLandmark(path[0] ?? '') : undefined;
      return landmark && (() => tips.closeAt(landmark));
    },
    highlight: ([name]) => point(name),
    toolbar: ([action, name]) => (action === 'highlight' ? point(name) : undefined),
  };
};
