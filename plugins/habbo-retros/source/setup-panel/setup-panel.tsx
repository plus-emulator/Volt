import { LookButton, type PluginApi, TabBar } from '@volt/plugin-api';
import { createSignal, onSettled, Show } from 'solid-js';
import { LoadingNote } from '../loading-note/loading-note.tsx';
import { createSetupForm } from '../setup-form.ts';
import { StatusLine } from '../status-line/status-line.tsx';
import { listenToTab, TEST_ATTEMPT } from '../vote-token.ts';
import styles from './setup-panel.module.css';
import { SetupSections, type SetupTab } from './setup-sections.tsx';

interface SetupPanelProps {
  readonly hotel: PluginApi;
  readonly hasTaken: (token: string) => boolean;
  readonly onPreview: () => void;
}

const TABS: readonly SetupTab[] = ['connection', 'behaviour', 'rewards', 'preview'];

export const SetupPanel = (props: SetupPanelProps) => {
  const { text } = props.hotel;
  const form = createSetupForm(props.hotel);
  const [tab, setTab] = createSignal<SetupTab>('connection');
  const status = () => <Show when={form.outcome()}>{(shown) => <StatusLine status={shown()} />}</Show>;

  onSettled(() => {
    void form.load();
    return listenToTab(TEST_ATTEMPT, props.hasTaken);
  });

  return (
    <div class={styles['setup']}>
      <Show
        when={form.draft()}
        fallback={
          <Show when={form.outcome()} fallback={<LoadingNote hotel={props.hotel} />}>
            {status()}
          </Show>
        }
      >
        <div class={styles['tabs']}>
          <TabBar
            tabs={TABS.map((value) => ({ value, title: text(`setup.tab.${value}`) }))}
            chosen={tab()}
            onChoose={setTab}
          />
        </div>
        <div class={styles['page']}>
          <SetupSections tab={tab()} form={form} hotel={props.hotel} onPreview={props.onPreview} />
        </div>
        <footer class={styles['footer']}>
          {status()}
          <LookButton look="thick" isMainAction isDisabled={form.isSaving()} onPress={() => void form.save()}>
            {text('setup.save')}
          </LookButton>
        </footer>
      </Show>
    </div>
  );
};
