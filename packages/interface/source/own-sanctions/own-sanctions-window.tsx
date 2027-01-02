import type { OwnSanction } from '@volt/world';
import { For, onSettled, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { followSource } from '../follow-source.ts';
import { LargeButton } from '../large-button/large-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { SafetyControls } from '../safety-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { countProbationDays, describeNextStep } from './describe-next-step.ts';
import styles from './own-sanctions.module.css';

interface OwnSanctionsWindowProps {
  readonly controls: SafetyControls;
  readonly onClose: () => void;
}

const OWN_SANCTIONS_RULES: WindowRules = { size: [450, 359], place: 'center', margins: [33, 1, 3] };

const SanctionFacts = (props: { readonly sanction: OwnSanction }) => {
  const readText = useWindowTexts();
  return (
    <li class={styles['sanction']}>
      <p>{props.sanction.reason}</p>
      <Show when={props.sanction.probationHours !== undefined}>
        <p>{readText('help.sanction.probation.reminder')}</p>
        <p>
          {readText('help.sanction.probation.days.left')} {countProbationDays(props.sanction.probationHours ?? 0)}
        </p>
      </Show>
      <Show when={props.sanction.nextStep.name}>
        <p>{describeNextStep(props.sanction.nextStep, readText)}</p>
      </Show>
    </li>
  );
};

export const OwnSanctionsWindow = (props: OwnSanctionsWindowProps) => {
  const readText = useWindowTexts();
  const { commands, faqUrl, ownSanctions } = props.controls;
  const sanctions = followSource(ownSanctions, (source) => source.sanctions);
  loadPanelArt('help');
  onSettled(commands.requestOwnSanctions);
  return (
    <Panel title={readText('help.sanction.info.title')} rules={OWN_SANCTIONS_RULES} onClose={props.onClose}>
      <div class={styles['window']}>
        <ul class={styles['sanctions']}>
          <For
            each={sanctions() ?? []}
            fallback={
              <Show when={sanctions()}>
                <li>{readText('settings.help.sanction_information.description')}</li>
              </Show>
            }
          >
            {(sanction) => <SanctionFacts sanction={sanction} />}
          </For>
        </ul>
        <div class={styles['bottom']}>
          <div>
            <p class={styles['disclaimer']}>
              {readText('help.sanction.info.disclaimer').replaceAll(/<br>|\\n/g, '\n')}
            </p>
            <Show when={faqUrl}>
              {(address) => (
                <span class={styles['link']}>
                  <ArtIcon name="help-link" title="" />
                  <a href={address()} target="_blank" rel="noreferrer">
                    {readText('help.main.faq.link.text')}
                  </a>
                </span>
              )}
            </Show>
          </div>
          <LargeButton color="green" onPress={props.onClose}>
            {readText('generic.got.it')}
          </LargeButton>
        </div>
      </div>
    </Panel>
  );
};
