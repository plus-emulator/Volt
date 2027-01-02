import type { RuleSources } from './room-rules.ts';

export const followGuide = ({ stage, world }: RuleSources): void => {
  const pointAtLandmark = async (name: string): Promise<void> => {
    const { findLandmark } = await import('@volt/interface/landmarks');
    stage.signpost.pointAt(findLandmark(name));
  };
  world.guidance.subscribe((request) => {
    if (request.kind === 'link') stage.links.follow(request.link);
    else if (request.kind === 'landmark') void pointAtLandmark(request.name);
    else stage.selection.selectHolder({ kind: 'avatar', id: request.roomIndex });
  });
  world.room.subscribe(({ kind }) => {
    if (kind !== 'cleared') return;
    stage.signpost.pointAt(undefined);
    stage.tips.forget();
  });
};
