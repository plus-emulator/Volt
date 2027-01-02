import type { Plugin } from '@volt/plugin-api';
import { createEffect, createMemo, Show } from 'solid-js';
import { createScene } from './create-scene.ts';
import { HotelScene } from './hotel-scene/hotel-scene.tsx';
import './scene-colors.css';
import { NEWS_KINDS } from './scene-choices.ts';
import { SceneSettings } from './scene-settings/scene-settings.tsx';

const CLOCK_MILLISECONDS = 60_000;

export const plugin: Plugin = {
  activate: (hotel) => {
    const scene = createScene(hotel);
    hotel.addPart('settings', { id: 'scene', component: () => <SceneSettings hotel={hotel} scene={scene} /> });
    const isInteractive = createMemo(scene.isInteractive);
    const isShown = createMemo(() => scene.shownMoments() !== undefined);
    const hiddenNews = createMemo(() => (isShown() ? NEWS_KINDS : scene.choices.hiddenNews()));
    createEffect(isInteractive, (isFollowingClock) =>
      isFollowingClock ? hotel.repeat(CLOCK_MILLISECONDS, scene.readClock) : undefined,
    );
    createEffect(isShown, (hasScene) =>
      hasScene
        ? hotel.addPart('reception', {
            id: 'scene',
            component: () => (
              <Show when={scene.shownMoments()}>
                {(moments) => <HotelScene hotel={hotel} scene={scene} moments={moments()} />}
              </Show>
            ),
          })
        : undefined,
    );
    createEffect(hiddenNews, (kinds) => {
      const removals = kinds.map(hotel.hideNews);
      return () => {
        for (const remove of removals) remove();
      };
    });
  },
};
