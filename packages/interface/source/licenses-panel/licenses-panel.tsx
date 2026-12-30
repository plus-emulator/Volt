import { createMemo, createSignal, Loading, Show } from 'solid-js';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { SelectField } from '../select-field/select-field.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './licenses-panel.module.css';

interface LicensesPanelProps {
  readonly loadLicenses: SafetyControls['loadLicenses'];
  readonly onClose: () => void;
}

const LICENSES_RULES: WindowRules = { size: [540, 430], place: 'center', margins: [36, 3, 5] };

export const LicensesPanel = (props: LicensesPanelProps) => {
  const readText = useWindowTexts();
  const licenses = createMemo(() => props.loadLicenses());
  const [position, setPosition] = createSignal(0);
  const options = () =>
    licenses().map(({ identifier, name, version }, value) => ({ value, title: `${name} ${version} - ${identifier}` }));
  return (
    <Panel title={readText('memenu.settings.other.licenses')} rules={LICENSES_RULES} onClose={props.onClose}>
      <div class={styles['licenses']}>
        <Loading fallback={readText('memenu.settings.licenses.loading')}>
          <SelectField
            title={readText('memenu.settings.licenses.select')}
            options={options()}
            value={position()}
            onChange={setPosition}
          />
          <div class={styles['page']}>
            <Show when={licenses()[position()]} keyed fallback={readText('memenu.settings.licenses.empty')}>
              {({ name, text }) => (
                <section class={styles['text']} aria-label={`License of ${name}`}>
                  {text}
                </section>
              )}
            </Show>
          </div>
        </Loading>
      </div>
    </Panel>
  );
};
