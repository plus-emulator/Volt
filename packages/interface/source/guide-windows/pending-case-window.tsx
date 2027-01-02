import type { PendingCase } from '@volt/world';
import { Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { describeMessageAge } from '../describe-message-age.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PlayerFace } from '../player-face/player-face.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { LargeChoice } from './large-choice.tsx';
import styles from './pending-case-window.module.css';

interface PendingCaseWindowProps {
  readonly pendingCase: PendingCase;
  readonly onClose: () => void;
}

interface CaseLook {
  readonly title: WindowTextKey;
  readonly subtitle: WindowTextKey;
  readonly description: WindowTextKey;
  readonly picture: string;
}

const LOOKS: Readonly<Record<PendingCase['kind'], CaseLook>> = {
  ownCase: {
    title: 'guide.pending.guide.title',
    subtitle: 'guide.pending.guide.subtitle',
    description: 'guide.pending.guide.description',
    picture: 'guide-question',
  },
  tour: {
    title: 'guide.pending.tour.title',
    subtitle: 'guide.pending.tour.subtitle',
    description: 'guide.pending.tour.description',
    picture: 'guide-tour-open',
  },
  question: {
    title: 'guide.pending.instructions.title',
    subtitle: 'guide.pending.instructions.subtitle',
    description: 'guide.pending.instructions.description',
    picture: 'guide-question',
  },
  bullyReport: {
    title: 'guide.pending.bully.title',
    subtitle: 'guide.pending.bully.subtitle',
    description: 'guide.pending.bully.description',
    picture: 'help-bully',
  },
};

const PENDING_RULES: WindowRules = {
  size: [369, 'auto'],
  place: 'center',
  margins: [44, 9, 9],
  dragArea: 'title',
  isRefitted: true,
};

const CaseDetails = (props: { readonly pendingCase: PendingCase }) => {
  const readText = useWindowTexts();
  const question = () => (props.pendingCase.kind === 'question' ? props.pendingCase : undefined);
  const report = () => (props.pendingCase.kind === 'bullyReport' ? props.pendingCase : undefined);
  return (
    <>
      <Show when={question()}>
        {(asked) => (
          <div class={styles['details']}>
            <b class={styles['label']}>{readText('guide.pending.instructions.report')}</b>
            <p>{asked().text}</p>
            <small>{describeMessageAge(readText, asked().askedAt)}</small>
          </div>
        )}
      </Show>
      <Show when={report()}>
        {(sent) => (
          <div class={styles['details']}>
            <b class={styles['label']}>{readText('guide.pending.bully.report')}</b>
            <div class={styles['suspect']}>
              <PlayerFace figure={sent().figure} />
              <p>
                <b>{sent().name}</b>
                <br />
                {sent().roomName && readText('guide.pending.bully.room', { room: sent().roomName })}
              </p>
            </div>
            <small>{describeMessageAge(readText, sent().askedAt)}</small>
          </div>
        )}
      </Show>
    </>
  );
};

export const PendingCaseWindow = (props: PendingCaseWindowProps) => {
  const readText = useWindowTexts();
  const look = () => LOOKS[props.pendingCase.kind];
  return (
    <Panel title={readText(look().title)} frame="illumina" rules={PENDING_RULES} onClose={props.onClose}>
      <div class={styles['pending']}>
        <span class={styles['picture']}>
          <ArtIcon name={look().picture} title="" />
        </span>
        <h3 class={styles['subtitle']}>{readText(look().subtitle)}</h3>
        <p>{readText(look().description)}</p>
        <CaseDetails pendingCase={props.pendingCase} />
        <LargeChoice onPress={props.onClose}>{readText('alert.close.button')}</LargeChoice>
      </div>
    </Panel>
  );
};
