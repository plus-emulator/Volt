import type { Expression, Posture } from '@volt/world';
import { For, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { PeopleControls } from '../people-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubMoveButton } from './club-move-button.tsx';

interface ExpressionButtonsProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'avatar' | 'player'>;
  readonly posture: Posture;
}

const CLUB_EXPRESSIONS: readonly { readonly name: Expression['name']; readonly titleKey?: WindowTextKey }[] = [
  { name: 'kiss', titleKey: 'widget.memenu.blow' },
  { name: 'sixSeven' },
  { name: 'laugh', titleKey: 'widget.memenu.laugh' },
];

export const ExpressionButtons = (props: ExpressionButtonsProps) => {
  const { avatar } = props.people;
  const readText = useWindowTexts();
  const express = (name: Expression['name']): void => avatar.express({ name, signNumber: undefined });
  return (
    <>
      <Show
        when={props.posture === 'sit'}
        fallback={<MenuCommand onPress={() => avatar.changePosture(true)}>{readText('widget.memenu.sit')}</MenuCommand>}
      >
        <MenuCommand onPress={() => avatar.changePosture(false)}>{readText('widget.memenu.stand')}</MenuCommand>
      </Show>
      <MenuCommand onPress={() => express('wave')}>{readText('widget.memenu.wave')}</MenuCommand>
      <For each={CLUB_EXPRESSIONS}>
        {({ name, titleKey }) => (
          <ClubMoveButton people={props.people} onPress={() => express(name)}>
            {titleKey ? readText(titleKey) : '67'}
          </ClubMoveButton>
        )}
      </For>
      <MenuCommand onPress={avatar.fallAsleep}>{readText('widget.memenu.idle')}</MenuCommand>
    </>
  );
};
