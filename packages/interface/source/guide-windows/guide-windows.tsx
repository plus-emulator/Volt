import type { HelpPartner, HelpSession, HelpStage } from '@volt/world';
import { createSignal, Match, Show, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import { ChatReviewWindow } from '../chat-review/chat-review-window.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { AskingWindow } from './asking-window.tsx';
import { DRAFT_LOOK, describeWindow } from './describe-window.ts';
import { DutyWatch } from './duty-watch.tsx';
import { EndedWindow } from './ended-window.tsx';
import { FailureWindow } from './failure-window.tsx';
import { findClose } from './find-close.ts';
import { findStage } from './find-stage.ts';
import { HelpedWindow } from './helped-window.tsx';
import { HelpingWindow } from './helping-window.tsx';
import { OfferWindow } from './offer-window.tsx';
import { PendingCaseWindow } from './pending-case-window.tsx';
import { ReportWindow } from './report-window.tsx';
import { ThanksWindow } from './thanks-window.tsx';
import { WaitingWindow } from './waiting-window.tsx';

export interface GuideWindowsProps {
  readonly controls: Pick<HotelControls, 'guides' | 'player' | 'profile'>;
}

interface StageWindowProps extends GuideWindowsProps {
  readonly stage: HelpStage;
  readonly onReport: (partner: HelpPartner) => void;
}

const findSession = (stage: HelpStage | undefined): HelpSession | undefined =>
  stage?.kind === 'running' || stage?.kind === 'ended' ? stage.session : undefined;

const StageBody = (props: StageWindowProps) => {
  const { commands } = props.controls.guides;
  const report = (): void => {
    const session = findSession(props.stage);
    if (session) props.onReport(session.partner);
  };
  return (
    <Switch fallback={<ChatReviewWindow stage={props.stage} commands={props.controls.guides.reviews} />}>
      <Match when={findStage(props.stage, 'waiting')}>
        {(stage) => <WaitingWindow stage={stage()} onCancel={commands.cancelRequest} />}
      </Match>
      <Match when={findStage(props.stage, 'offered')}>
        {(stage) => (
          <OfferWindow request={stage().request} answerBy={stage().answerBy} onAnswer={commands.answerOffer} />
        )}
      </Match>
      <Match when={findStage(props.stage, 'running')}>
        {(stage) => (
          <Show
            when={stage().session.isGuide}
            fallback={<HelpedWindow session={stage().session} controls={props.controls} onReport={report} />}
          >
            <HelpingWindow session={stage().session} controls={props.controls} onReport={report} />
          </Show>
        )}
      </Match>
      <Match when={findStage(props.stage, 'ended')}>
        {(stage) => <EndedWindow stage={stage()} controls={props.controls} onReport={report} />}
      </Match>
      <Match when={props.stage.kind === 'thanked'}>
        <ThanksWindow onClose={commands.close} />
      </Match>
      <Match when={findStage(props.stage, 'refused')}>
        {(stage) => <FailureWindow cause={stage().isTour ? 'noTourGuides' : 'rejected'} onClose={commands.close} />}
      </Match>
      <Match when={props.stage.kind === 'failed'}>
        <FailureWindow cause="error" onClose={commands.close} />
      </Match>
    </Switch>
  );
};

export const GuideWindows = (props: GuideWindowsProps) => {
  loadPanelArt('guides', 'help', 'people');
  const readText = useWindowTexts();
  const { commands, helpDesk, reviews, windows } = props.controls.guides;
  const stage = followSource(helpDesk, (desk) => desk.stage);
  const pendingCase = followSource(helpDesk, (desk) => desk.pendingCase);
  const isOnDuty = followSource(helpDesk, ({ duty }) => duty?.isOnDuty === true);
  const [reported, setReported] = createSignal<HelpPartner>();
  const isReporting = () => reported() !== undefined && findSession(stage())?.partner === reported();
  const look = () => {
    const shown = stage();
    return shown ? describeWindow(shown) : DRAFT_LOOK;
  };
  const close = () => {
    const shown = stage();
    return shown ? findClose(shown, { commands, reviews }) : windows.closeDraft;
  };
  return (
    <>
      <Show when={stage() ?? windows.draft()}>
        <Panel
          title={readText(look().title, { name: look().name ?? '' })}
          frame="illumina"
          rules={look().rules}
          onClose={close()}
        >
          <Show
            when={stage()}
            fallback={<AskingWindow draft={windows.draft()} commands={commands} onClose={windows.closeDraft} />}
          >
            {(shown) => <StageBody stage={shown()} controls={props.controls} onReport={setReported} />}
          </Show>
        </Panel>
      </Show>
      <Show when={isReporting()}>
        <ReportWindow onSend={commands.report} onClose={() => setReported(undefined)} />
      </Show>
      <Show when={pendingCase()}>
        {(shown) => <PendingCaseWindow pendingCase={shown()} onClose={commands.closePendingCase} />}
      </Show>
      <Show when={isOnDuty()}>
        <DutyWatch commands={commands} duties={windows.duties()} />
      </Show>
    </>
  );
};
