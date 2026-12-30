import type { PollOffer } from '@volt/world';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PollControls } from '../poll-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { PollHeader } from './poll-header.tsx';
import styles from './poll-panel.module.css';

interface PollOfferCardProps {
  readonly offer: PollOffer;
  readonly controls: PollControls;
}

export const PollOfferCard = (props: PollOfferCardProps) => {
  const { commands, roomPolls } = props.controls;
  const readText = useWindowTexts();
  const decline = (): void => {
    commands.decline(props.offer.pollId);
    roomPolls.closePoll();
  };
  return (
    <Panel title={readText('poll_offer_window')} onClose={decline}>
      <div class={styles['poll']}>
        <PollHeader icon="poll-offer" headline={props.offer.title || readText('poll_offer_title')} />
        <div class={styles['offer']}>
          <p class={styles['summary']}>{props.offer.summary || readText('poll.default.summary')}</p>
          <div class={styles['commands']}>
            <LinkButton onPress={decline}>{readText('cancel')}...</LinkButton>
            <LinkButton onPress={roomPolls.closePoll}>{readText('poll_offer_later')}</LinkButton>
            <PushButton isMainAction onPress={() => commands.start(props.offer.pollId)}>
              {readText('generic.ok')}
            </PushButton>
          </div>
        </div>
      </div>
    </Panel>
  );
};
