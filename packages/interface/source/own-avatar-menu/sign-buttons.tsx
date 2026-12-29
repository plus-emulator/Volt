import { For } from 'solid-js';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { PushButton } from '../push-button/push-button.tsx';

const HIGHEST_NUMBER_SIGN = 10;
const SIGNS = [
  ...Array.from({ length: HIGHEST_NUMBER_SIGN + 1 }, (_sign, score) => ({ title: String(score), drawing: score })),
  { title: 'Heart', drawing: '❤️' },
  { title: 'Skull', drawing: '💀' },
  { title: 'Exclamation', drawing: '❗' },
  { title: 'Football', drawing: '⚽' },
  { title: 'Smile', drawing: '🙂' },
  { title: 'Red card', drawing: '🟥' },
  { title: 'Yellow card', drawing: '🟨' },
];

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
