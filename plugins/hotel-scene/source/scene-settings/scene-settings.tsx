import { CheckField, type PluginApi, SelectField } from '@volt/plugin-api';
import { For, Show } from 'solid-js';
import type { Scene } from '../create-scene.ts';
import { MOMENTS, type MomentChoice } from '../find-moments.ts';
import { NEWS_KINDS } from '../scene-choices.ts';
import styles from './scene-settings.module.css';

interface SceneSettingsProps {
  readonly hotel: PluginApi;
  readonly scene: Scene;
}

const LOOKS = ['interactive', 'classic'] as const;
const MOMENT_CHOICES: readonly MomentChoice[] = ['auto', ...MOMENTS];

const MomentField = (props: SceneSettingsProps) => {
  const { text } = props.hotel;
  return (
    <Show
      when={props.scene.state()?.canPick}
      fallback={
        <Show when={props.scene.state()?.pinned && props.scene.state()}>
          {(state) => <p class={styles['pinned']}>{text('pinned', { moment: text(state().moment) })}</p>}
        </Show>
      }
    >
      <SelectField
        title={text('moment')}
        options={MOMENT_CHOICES.map((value) => ({ value, title: text(value) }))}
        value={props.scene.choices.moment()}
        onChange={props.scene.choices.chooseMoment}
      />
    </Show>
  );
};

const NewsFields = (props: SceneSettingsProps) => (
  <fieldset class={styles['news']}>
    <legend class={styles['title']}>{props.hotel.text('news')}</legend>
    <For each={NEWS_KINDS}>
      {(kind) => (
        <CheckField
          title={props.hotel.text(kind)}
          isChecked={!props.scene.choices.hiddenNews().includes(kind)}
          onChange={(isShown) => props.scene.choices.showNews(kind, isShown)}
        />
      )}
    </For>
  </fieldset>
);

export const SceneSettings = (props: SceneSettingsProps) => {
  const { text } = props.hotel;
  return (
    <>
      <Show when={props.scene.canChooseLook()}>
        <SelectField
          title={text('look')}
          options={LOOKS.map((value) => ({ value, title: text(value) }))}
          value={props.scene.isInteractive() ? 'interactive' : 'classic'}
          onChange={(look) => props.scene.choices.chooseScene(look === 'interactive')}
        />
      </Show>
      <Show when={props.scene.isInteractive()} fallback={<NewsFields hotel={props.hotel} scene={props.scene} />}>
        <MomentField hotel={props.hotel} scene={props.scene} />
      </Show>
    </>
  );
};
