import { For, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { MenuCommand } from '../avatar-menu/menu-command.tsx';
import { MenuCells } from '../avatar-menu/menu-group.tsx';
import { SIGNS } from '../avatar-moves.ts';
import { loadPanelArt } from '../panel-art.ts';
import type { HotelControls } from '../hotel-controls.ts';

const SIGN_ORDER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 0, 13, 15, 14, 17, 16];

export const SignButtons = (props: { readonly controls: Pick<HotelControls, 'avatar'> }) => {
  loadPanelArt('signs');
  return (
    <MenuCells>
      <For each={SIGN_ORDER}>
        {(signNumber) => (
          <Show when={SIGNS[signNumber]}>
            {(sign) => (
              <MenuCommand
                label={sign().title}
                onPress={() => props.controls.avatar.express({ name: 'sign', signNumber })}
              >
                {typeof sign().drawing === 'number' ? (
                  <b>{sign().drawing}</b>
                ) : (
                  <ArtIcon name={`sign-${signNumber}`} title={String(sign().drawing)} />
                )}
              </MenuCommand>
            )}
          </Show>
        )}
      </For>
    </MenuCells>
  );
};
