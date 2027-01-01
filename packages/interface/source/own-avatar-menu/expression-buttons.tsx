import { type Avatar, type Expression, isRiding } from '@volt/world';
import { For, Show } from 'solid-js';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import type { PeopleControls } from '../people-controls.ts';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { ClubMoveButton } from './club-move-button.tsx';
import { hasChosenEffect, isFloating } from './read-effect.ts';

interface ExpressionButtonsProps {
  readonly people: Pick<PeopleControls, 'announcements' | 'avatar' | 'player'>;
  readonly avatar: Avatar;
}

const CLUB_EXPRESSIONS: readonly { readonly name: Expression['name']; readonly titleKey?: WindowTextKey }[] = [
  { name: 'kiss', titleKey: 'widget.memenu.blow' },
  { name: 'sixSeven' },
  { name: 'laugh', titleKey: 'widget.memenu.laugh' },
];

export const ExpressionButtons = (props: ExpressionButtonsProps) => {
  const { avatar } = props.people;
  const isUpright = () => !isFloating(props.avatar) && !isRiding(props.avatar);
  const readText = useWindowTexts();
  const express = (name: Expression['name']): void => avatar.express({ name, signNumber: undefined });
  return (
    <>
      <Show when={isUpright() && props.avatar.posture === 'stand'}>
        <MenuCommand onPress={() => avatar.changePosture(true)}>{readText('widget.memenu.sit')}</MenuCommand>
      </Show>
      <Show when={isUpright() && props.avatar.canStandUp}>
        <MenuCommand onPress={() => avatar.changePosture(false)}>{readText('widget.memenu.stand')}</MenuCommand>
      </Show>
      <MenuCommand isDisabled={isFloating(props.avatar)} onPress={() => express('wave')}>
        {readText('widget.memenu.wave')}
      </MenuCommand>
      <For each={CLUB_EXPRESSIONS}>
        {({ name, titleKey }) => (
          <ClubMoveButton
            people={props.people}
            isDisabled={isFloating(props.avatar) || hasChosenEffect(props.avatar)}
            onPress={() => express(name)}
          >
            {titleKey ? readText(titleKey) : '67'}
          </ClubMoveButton>
        )}
      </For>
      <MenuCommand onPress={avatar.fallAsleep}>{readText('widget.memenu.idle')}</MenuCommand>
    </>
  );
};
