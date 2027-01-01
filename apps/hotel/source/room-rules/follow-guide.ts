import type { RuleSources } from './room-rules.ts';

export const followGuide = ({ stage, world }: RuleSources): void => {
  world.guidance.subscribe((request) => {
    if (request.kind === 'link') stage.links.follow(request.link);
    else if (request.kind === 'landmark') stage.signpost.pointAt(request.name);
    else stage.selection.selectHolder({ kind: 'avatar', id: request.roomIndex });
  });
  world.room.subscribe(({ kind }) => {
    if (kind !== 'cleared') return;
    stage.signpost.pointAt('');
    stage.tips.forget();
  });
};
