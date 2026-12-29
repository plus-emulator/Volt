import type { PollOffer } from '@volt/world';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PollControls } from '../poll-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { PollHeader } from './poll-header.tsx';
import styles from './poll-panel.module.css';

interface PollOfferCardProps {
  readonly offer: PollOffer;
  readonly controls: PollControls;
}

export const PollOfferCard = (props: PollOfferCardProps) => {
  const { commands, roomPolls } = props.controls;
  const decline = (): void => {
    commands.decline(props.offer.pollId);
    roomPolls.closePoll();
  };
  return (
    <Panel title="Poll" onClose={decline}>
      <div class={styles['poll']}>
        <PollHeader icon="poll-offer" headline={props.offer.title || 'Poll'} />
        <div class={styles['offer']}>
          <p class={styles['summary']}>{props.offer.summary || "We'd like to ask something..."}</p>
          <div class={styles['commands']}>
            <LinkButton onPress={decline}>Cancel...</LinkButton>
            <LinkButton onPress={roomPolls.closePoll}>Later...</LinkButton>
            <PushButton isMainAction onPress={() => commands.start(props.offer.pollId)}>
              OK
            </PushButton>
          </div>
        </div>
      </div>
    </Panel>
  );
};
