import { type PluginApi, PushButton } from '@volt/plugin-api';
import { createSignal, For, onSettled, Show } from 'solid-js';
import { createSetupForm } from '../setup-form.ts';
import { listenToTab, TEST_ATTEMPT } from '../vote-token.ts';
import styles from './setup-panel.module.css';
import { SetupSections, type SetupTab } from './setup-sections.tsx';

interface SetupPanelProps {
  readonly hotel: PluginApi;
  readonly hasTaken: (token: string) => boolean;
  readonly onPreview: () => void;
}

const TABS: readonly SetupTab[] = ['connection', 'behaviour', 'rewards'];

export const SetupPanel = (props: SetupPanelProps) => {
  const { text } = props.hotel;
  const form = createSetupForm(props.hotel);
  const [tab, setTab] = createSignal<SetupTab>('connection');

  onSettled(() => {
    void form.load();
    return listenToTab(TEST_ATTEMPT, props.hasTaken);
  });

  return (
    <div class={styles['setup']}>
      <div class={styles['commands']}>
        <For each={TABS}>
          {(name) => (
            <PushButton isPressed={tab() === name} onPress={() => setTab(name)}>
              {text(`setup.tab.${name}`)}
            </PushButton>
          )}
        </For>
      </div>
      <SetupSections tab={tab()} form={form} hotel={props.hotel} />
      <footer class={styles['footer']}>
        <Show when={form.outcome()}>
          {(outcome) => <output class={outcome().isGood ? styles['good'] : styles['bad']}>{outcome().text}</output>}
        </Show>
        <Show when={form.draft()}>
          <div class={styles['commands']}>
            <PushButton isDisabled={form.isSaving()} onPress={() => void form.save()}>
              {text('setup.save')}
            </PushButton>
            <PushButton onPress={props.onPreview}>{text('setup.preview')}</PushButton>
            <small>{text('setup.preview_text')}</small>
          </div>
        </Show>
      </footer>
    </div>
  );
};
