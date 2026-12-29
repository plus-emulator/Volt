import { For } from 'solid-js';
import { SIGNS } from '../avatar-moves.ts';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { PushButton } from '../push-button/push-button.tsx';

export const SignButtons = (props: { readonly onShow: (signNumber: number) => void }) => (
  <MenuGroup look="icons">
    <For each={SIGNS}>
      {({ drawing, title }, signNumber) => (
        <PushButton label={title} onPress={() => props.onShow(signNumber())}>
          {drawing}
        </PushButton>
      )}
    </For>
  </MenuGroup>
);
