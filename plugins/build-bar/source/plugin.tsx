import type { Plugin } from '@volt/plugin-api';
import { createEffect, Show } from 'solid-js';
import { createBarPanelChoice } from './bar-panel-choice.ts';
import { BuildBar } from './build-bar/build-bar.tsx';
import { createBuildProfiles } from './build-profiles.ts';
import { createHeightChoice } from './set-height.ts';
import { createSlotHolder } from './slot-holder.ts';
import { createStoredSwitch } from './stored-switch.ts';
import { hasTakenKey } from './has-taken-key.ts';

export const plugin: Plugin = {
  activate: (hotel) => {
    const { canUseWarehouse } = hotel.state;
    const visibility = createStoredSwitch(hotel.storage, 'isShown');
    const profiles = createBuildProfiles(hotel);
    const height = createHeightChoice(hotel.storage);
    const panels = createBarPanelChoice(profiles);
    const holder = createSlotHolder(hotel, { profiles, height, panels });
    const canBuild = (): boolean => canUseWarehouse() && visibility.isOn();

    createEffect(canBuild, (hasBar) => {
      if (!hasBar) holder.stop();
    });
    createEffect(
      () => canBuild() && !profiles.active(),
      (isEmpty) => {
        if (isEmpty) profiles.open();
      },
    );

    hotel.addPart('chatBar', {
      id: 'bar',
      component: () => (
        <Show when={canBuild() && profiles.active()}>
          {(profile) => (
            <BuildBar
              hotel={hotel}
              profile={profile()}
              profiles={profiles}
              height={height}
              holder={holder}
              panels={panels}
            />
          )}
        </Show>
      ),
    });

    hotel.addToolbarButton({
      id: 'bar',
      place: 'roomTools',
      title: hotel.text('title'),
      iconUrl: hotel.locateFile('icon.png'),
      isVisible: canUseWarehouse,
      onPress: visibility.toggle,
    });

    hotel.handleKeys((event) => canBuild() && hasTakenKey(event, { profiles, holder, panels }));
  },
};
