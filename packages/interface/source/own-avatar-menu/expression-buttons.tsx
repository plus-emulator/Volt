import type { Expression, Posture } from '@volt/world';
import { For, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { PeopleControls } from '../people-controls.ts';
import { ClubMoveButton } from './club-move-button.tsx';

interface ExpressionButtonsProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'avatar' | 'player'>;
  readonly posture: Posture;
}

const CLUB_EXPRESSIONS: readonly { readonly name: Expression['name']; readonly title: string }[] = [
  { name: 'kiss', title: 'Blow' },
  { name: 'sixSeven', title: '67' },
  { name: 'laugh', title: 'Laugh' },
];

export const ExpressionButtons = (props: ExpressionButtonsProps) => {
  const { avatar } = props.people;
  const express = (name: Expression['name']): void => avatar.express({ name, signNumber: undefined });
  return (
    <>
      <Show
        when={props.posture === 'sit'}
        fallback={<MenuCommand onPress={() => avatar.changePosture(true)}>Sit</MenuCommand>}
      >
        <MenuCommand onPress={() => avatar.changePosture(false)}>Stand</MenuCommand>
      </Show>
      <MenuCommand onPress={() => express('wave')}>Wave</MenuCommand>
      <For each={CLUB_EXPRESSIONS}>
        {({ name, title }) => (
          <ClubMoveButton people={props.people} onPress={() => express(name)}>
            {title}
          </ClubMoveButton>
        )}
      </For>
      <MenuCommand onPress={avatar.fallAsleep}>Idle</MenuCommand>
    </>
  );
};
