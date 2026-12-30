import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './safety-panel.module.css';
import type { SafetyTab } from './safety-tab.ts';

interface HelpStartProps {
  readonly onChoose: (tab: SafetyTab) => void;
  readonly onOpenLicenses: () => void;
}

export const HelpStart = (props: HelpStartProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['start']}>
      <strong class={styles['heading']}>{readText('help.main.frame.title')}</strong>
      <div class={styles['welcome']}>
        <ArtIcon name="help-duck" title="" />
        <p class={styles['text']}>{readText('help.main.frame.description')}</p>
      </div>
      <div class={styles['choices']}>
        <PushButton isMainAction onPress={() => props.onChoose('chat')}>
          {readText('help.main.bully.subtitle')}
        </PushButton>
        <PushButton isMainAction onPress={() => props.onChoose('bully')}>
          {readText('help.main2.bully.button')}
        </PushButton>
      </div>
      <ul class={styles['links']}>
        <li>
          <ArtIcon name="help-link" title="" />
          <LinkButton onPress={() => props.onChoose('quiz')}>{readText('help.main.faq.link.text')}</LinkButton>
        </li>
        <li>
          <ArtIcon name="help-link" title="" />
          <LinkButton onPress={() => props.onChoose('report')}>{readText('help.main.my.reports.status')}</LinkButton>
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
};
