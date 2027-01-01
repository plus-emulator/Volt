import type { PollOffer } from '@volt/world';
import { dismiss } from '../dismissals.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { PollControls } from '../poll-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { PollHeader } from './poll-header.tsx';
import { POLL_RULES } from './poll-rules.ts';
import styles from './poll-panel.module.css';

interface PollOfferCardProps {
  readonly offer: PollOffer;
  readonly controls: PollControls;
}

export const PollOfferCard = (props: PollOfferCardProps) => {
  loadPanelArt('polls');
  const { commands } = props.controls;
  const readText = useWindowTexts();
  const close = (): void => dismiss(props.offer);
  const decline = (): void => {
    commands.decline(props.offer.pollId);
    close();
  };
  return (
    <Panel title={readText('poll_offer_window')} rules={POLL_RULES} onClose={decline}>
      <div class={styles['poll']}>
        <PollHeader icon="poll-offer" headline={props.offer.title || readText('poll_offer_title')} />
        <div class={styles['offer']}>
          <p class={styles['summary']}>{props.offer.summary || readText('poll.default.summary')}</p>
          <div class={styles['commands']}>
            <LinkButton onPress={decline}>{readText('cancel')}</LinkButton>
            <LinkButton onPress={close}>{readText('poll_offer_later')}</LinkButton>
            <LookButton look="thick" isMainAction onPress={() => commands.start(props.offer.pollId)}>
              {readText('generic.ok')}
            </LookButton>
          </div>
        </div>
      </div>
    </Panel>
  );
};
