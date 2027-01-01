import type { ControlSources } from './controls/hotel-controls.ts';
import { offerInspection } from './offer-inspection.ts';

export type RuleSources = Pick<ControlSources, 'contributions' | 'session' | 'stage' | 'world'>;

const askBeforeRemovingVariables = ({ contributions, session, world }: RuleSources): void => {
  const { removal } = world.wiredRoom;
  let removeQuestion: (() => void) | undefined;
  removal.subscribe(() => {
    removeQuestion?.();
    removeQuestion = undefined;
    const { furniture } = removal;
    if (!furniture) return;
    removeQuestion = contributions.questions.add({
      id: 'variable-removal',
      title: { key: 'wiredfurni.variables.pickup.title' },
      text: { key: 'wiredfurni.variables.pickup.body' },
      acceptTitle: { key: 'generic.ok' },
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) => {
        removal.forget();
        if (answer !== undefined) session.furniture.pickUpVariable(furniture);
      },
    });
  });
};

const askBeforeHiding = ({ contributions, session, world: { warehouse } }: RuleSources): void => {
  let removeQuestion: (() => void) | undefined;
  warehouse.subscribe(() => {
    if (!warehouse.hidingPlacement) {
      removeQuestion?.();
      removeQuestion = undefined;
      return;
    }
    removeQuestion ??= contributions.questions.add({
      id: 'hide-room',
      title: { key: 'generic.alert.title' },
      text: { key: 'room.confirm.hide_room' },
      acceptTitle: { key: 'generic.ok' },
      declineTitle: { key: 'generic.cancel' },
      field: undefined,
      onAnswer: (answer) =>
        answer === undefined ? warehouse.forgetQuestion() : session.panelCommands.warehouse.hideRoomToPlace(),
    });
  });
};

export const startRoomRules = (sources: RuleSources): void => {
  askBeforeRemovingVariables(sources);
  askBeforeHiding(sources);
  offerInspection(sources);
};
