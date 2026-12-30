import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import styles from './safety-panel.module.css';
import type { SafetyTab } from './safety-tab.ts';

interface HelpStartProps {
  readonly onChoose: (tab: SafetyTab) => void;
  readonly onOpenLicenses: () => void;
}

export const HelpStart = (props: HelpStartProps) => (
  <div class={styles['start']}>
    <strong class={styles['heading']}>How can we help you?</strong>
    <div class={styles['welcome']}>
      <ArtIcon name="help-duck" title="" />
      <p class={styles['text']}>Please pick a category!</p>
    </div>
    <div class={styles['choices']}>
      <PushButton isMainAction onPress={() => props.onChoose('chat')}>
        Someone is misbehaving
      </PushButton>
      <PushButton isMainAction onPress={() => props.onChoose('report')}>
        My reports
      </PushButton>
    </div>
    <ul class={styles['links']}>
      <li>
        <ArtIcon name="help-link" title="" />
        <LinkButton onPress={() => props.onChoose('quiz')}>Read more about Habbo safety</LinkButton>
      </li>
      <li>
        <ArtIcon name="help-link" title="" />
        <LinkButton onPress={() => props.onChoose('blocked')}>Blocked players</LinkButton>
      </li>
      <li>
        <ArtIcon name="help-link" title="" />
        <LinkButton onPress={props.onOpenLicenses}>Third-party licenses</LinkButton>
      </li>
    </ul>
  </div>
);
