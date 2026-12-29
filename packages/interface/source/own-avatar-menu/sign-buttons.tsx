import { For, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { MenuGroup } from '../avatar-menu/menu-group.tsx';
import { SIGNS } from '../avatar-moves.ts';
import type { PeopleControls } from '../people-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

const SIGN_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0, 13, 15, 14, 17, 16];

export const SignButtons = (props: { readonly people: Pick<PeopleControls, 'avatar' | 'loadSignArt'> }) => {
  onSettled(() => props.people.loadSignArt());
  return (
    <MenuGroup>
      <For each={SIGN_ORDER}>
        {(signNumber) => (
          <Show when={SIGNS[signNumber]}>
            {(sign) => (
              <PushButton
                label={sign().title}
                onPress={() => props.people.avatar.express({ name: 'sign', signNumber })}
              >
                <ArtIcon name={`sign-${signNumber}`} title={String(sign().drawing)} />
              </PushButton>
            )}
          </Show>
        )}
      </For>
    </MenuGroup>
  );
};
