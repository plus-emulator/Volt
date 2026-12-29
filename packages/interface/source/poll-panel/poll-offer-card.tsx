import type { PollOffer } from '@volt/world';
import { ButtonRow } from '../button-row/button-row.tsx';
import { PanelBody } from '../panel-body/panel-body.tsx';
import { Panel } from '../panel/panel.tsx';
import type { PollControls } from '../poll-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';

interface PollOfferCardProps {
  readonly offer: PollOffer;
  readonly controls: PollControls;
}

export const PollOfferCard = (props: PollOfferCardProps) => (
  <Panel title={props.offer.title} onClose={props.controls.roomPolls.closePoll}>
    <PanelBody>
      <p>{props.offer.summary}</p>
      <ButtonRow>
        <PushButton onPress={props.controls.roomPolls.closePoll}>Not now</PushButton>
        <PushButton isMainAction onPress={() => props.controls.commands.start(props.offer.pollId)}>
          Answer the poll
        </PushButton>
      </ButtonRow>
    </PanelBody>
  </Panel>
);
