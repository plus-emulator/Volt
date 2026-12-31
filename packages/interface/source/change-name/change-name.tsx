import type { Player } from '@volt/world';
import { createEffect, createSignal, Match, Switch } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { followSource } from '../follow-source.ts';
import { Panel } from '../panel/panel.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { createNameQuestion } from './create-name-question.ts';
import { NameChoice } from './name-choice.tsx';
import { NameConfirmation } from './name-confirmation.tsx';
import { NameOffer } from './name-offer.tsx';

interface ChangeNameProps {
  readonly avatar: AvatarControls;
  readonly player: Player;
  readonly onClose: () => void;
}

const STEP_TITLES = {
  offer: 'tutorial.name_change.title.main',
  choice: 'tutorial.name_change.title.select',
  confirmation: 'tutorial.name_change.title.confirm',
} as const;

export const ChangeName = (props: ChangeNameProps) => {
  loadPanelArt('change-name');
  const readText = useWindowTexts();
  const details = followSource(props.player, (player) => player.details);
  const question = createNameQuestion(props.player, props.avatar);
  const [isChoosing, setChoosing] = createSignal(false);
  const [keptName, setKeptName] = createSignal<string>();
  const finalName = () => keptName() ?? question.pickedName();
  const step = () => {
    if (finalName() !== undefined) return 'confirmation';
    return isChoosing() ? 'choice' : 'offer';
  };
  createEffect(
    () => details()?.canChangeName,
    (canChangeName) => {
      if (!canChangeName) props.onClose();
    },
  );
  return (
    <Panel
      title={readText(STEP_TITLES[step()])}
      rules={{ size: [315, 'auto'], place: 'center', margins: [25, 6, 7] }}
      onClose={props.onClose}
    >
      <Switch>
        <Match when={step() === 'offer'}>
          <NameOffer
            name={details()?.name ?? ''}
            onChange={() => setChoosing(true)}
            onKeep={() => setKeptName(details()?.name)}
          />
        </Match>
        <Match when={step() === 'choice'}>
          <NameChoice question={question} onClose={props.onClose} />
        </Match>
        <Match when={finalName()}>
          {(name) => (
            <NameConfirmation name={name()} onConfirm={() => props.avatar.changeName(name())} onClose={props.onClose} />
          )}
        </Match>
      </Switch>
    </Panel>
  );
};
