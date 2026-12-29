import type { Expression, Player, Posture } from '@volt/world';
import { For, Show } from 'solid-js';
import type { AvatarControls } from '../avatar-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { ClubMoveButton } from './club-move-button.tsx';

interface ExpressionButtonsProps {
  readonly player: Player;
  readonly posture: Posture;
  readonly controls: AvatarControls;
}

const CLUB_EXPRESSIONS: readonly { readonly name: Expression['name']; readonly title: string }[] = [
  { name: 'kiss', title: 'Blow a kiss' },
  { name: 'laugh', title: 'Laugh' },
  { name: 'sixSeven', title: '67' },
];

export const ExpressionButtons = (props: ExpressionButtonsProps) => {
  const express = (name: Expression['name']): void => props.controls.express({ name, signNumber: undefined });
  return (
    <>
      <Show
        when={props.posture === 'sit'}
        fallback={<PushButton onPress={() => props.controls.changePosture(true)}>Sit</PushButton>}
      >
        <PushButton onPress={() => props.controls.changePosture(false)}>Stand</PushButton>
      </Show>
      <PushButton onPress={() => express('wave')}>Wave</PushButton>
      <For each={CLUB_EXPRESSIONS}>
        {({ name, title }) => (
          <ClubMoveButton player={props.player} onPress={() => express(name)}>
            {title}
          </ClubMoveButton>
        )}
      </For>
      <PushButton onPress={props.controls.fallAsleep}>Idle</PushButton>
    </>
  );
};
