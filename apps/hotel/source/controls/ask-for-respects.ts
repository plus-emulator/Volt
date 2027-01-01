import { DUCKETS } from '@volt/interface';
import { askRoomQuestion } from '../chat-commands/ask-room-question.ts';
import type { ControlSources } from './hotel-controls.ts';

const OFFICIAL_PRICE = 20;

export const askForRespects = ({ contributions, session, settings, world }: ControlSources): void => {
  const amount = settings.respectRefillPrice ?? OFFICIAL_PRICE;
  if (world.purse.findShortage({ credits: 0, points: amount, pointsType: DUCKETS })) {
    const close = contributions.questions.add({
      id: 'respect-refill',
      title: { key: 'respect.replenish.not_enough_duckets.title' },
      text: { key: 'respect.replenish.not_enough_duckets.desc', values: { amount } },
      acceptTitle: { key: 'generic.ok' },
      declineTitle: undefined,
      field: undefined,
      onAnswer: () => close(),
    });
    return;
  }
  askRoomQuestion(contributions, {
    id: 'respect-refill',
    title: { key: 'respect.replenish.title' },
    text: { key: 'respect.replenish.desc', values: { amount } },
    onAccept: session.panelCommands.respects.refill,
  });
};
