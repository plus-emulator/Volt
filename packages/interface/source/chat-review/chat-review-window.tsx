import type { HelpStage } from '@volt/world';
import { Match, Switch } from 'solid-js';
import type { GuideControls } from '../guide-controls.ts';
import { findStage } from '../guide-windows/find-stage.ts';
import { CaseWindow } from './case-window.tsx';
import { ReviewOffer } from './review-offer.tsx';
import { VotesWindow } from './votes-window.tsx';

interface ChatReviewWindowProps {
  readonly stage: HelpStage;
  readonly commands: GuideControls['reviews'];
}

export const ChatReviewWindow = (props: ChatReviewWindowProps) => (
  <Switch>
    <Match when={findStage(props.stage, 'reviewOffered')}>
      {(stage) => <ReviewOffer answerBy={stage().answerBy} onAnswer={props.commands.answerOffer} />}
    </Match>
    <Match when={findStage(props.stage, 'gathering') ?? findStage(props.stage, 'voting')}>
      <CaseWindow voting={findStage(props.stage, 'voting')} commands={props.commands} />
    </Match>
    <Match when={findStage(props.stage, 'counting') ?? findStage(props.stage, 'decided')}>
      {(stage) => <VotesWindow stage={stage()} onClose={props.commands.leave} />}
    </Match>
  </Switch>
);
