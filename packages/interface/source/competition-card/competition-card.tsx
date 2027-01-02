import type { CompetitionInvitation } from '@volt/world';
import { createMemo, createSignal, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import { LookButton } from '../look-button/look-button.tsx';
import { loadPanelArt } from '../panel-art.ts';
import { readPlainText } from '../read-plain-text.ts';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './competition-card.module.css';
import { createCompetitionSteps } from './competition-steps.ts';
import { LeavingQuestion } from './leaving-question.tsx';
import { RequiredFurniture } from './required-furniture.tsx';
import '../window-foundation.css';

export interface CompetitionCardProps {
  readonly invitation: CompetitionInvitation;
  readonly controls: Pick<HotelControls, 'campaigns' | 'links' | 'locateImage' | 'navigator'>;
}

const PICTURES = { entry: 'your_room_placeholder', vote: 'vote_placeholder' } as const;
const TEXT_NAMES = { entry: 'submit', vote: 'vote' } as const;

interface CompetitionHintProps {
  readonly words: string;
  readonly onFollow: (() => void) | undefined;
}

const CompetitionHint = (props: CompetitionHintProps) => (
  <Show when={props.words}>
    <Show when={props.onFollow} fallback={<p class={styles['hint']}>{props.words}</p>}>
      {(follow) => (
        <button class={styles['hint']} type="button" onClick={() => follow()()}>
          {props.words}
        </button>
      )}
    </Show>
  </Show>
);

const ActButton = (props: { readonly title: string; readonly onAct: (() => void) | undefined }) => (
  <Show when={props.onAct}>
    {(act) => (
      <LookButton look="thick" onPress={() => act()()}>
        {props.title}
      </LookButton>
    )}
  </Show>
);

export const CompetitionCard = (props: CompetitionCardProps) => {
  loadPanelArt('competition-card');
  const { loadSettings, loadTexts } = props.controls.campaigns;
  const readWindowText = useWindowTexts();
  const texts = createMemo(() => loadTexts());
  const settings = createMemo(() => loadSettings());
  const steps = createCompetitionSteps(props, () => settings().shopPages);
  const [isLeaving, setIsLeaving] = createSignal(false);
  const read = (part: string): string => {
    const { code, kind } = props.invitation;
    return texts().readFor(`roomcompetition.${part}.${TEXT_NAMES[kind]}`, String(steps.answerNumber()), {
      competition_name: texts().read(`roomcompetition.${code}.name`) || code,
      votes: props.invitation.kind === 'vote' ? props.invitation.votesLeft : 0,
    });
  };
  const locatePicture = (): string => props.controls.locateImage(`reception/${PICTURES[props.invitation.kind]}.png`);
  const leave = (): void => {
    if (steps.isEntered()) props.controls.campaigns.competitionCommands.close();
    else setIsLeaving(true);
  };
  return (
    <Show
      when={!isLeaving()}
      fallback={<LeavingQuestion kind={TEXT_NAMES[props.invitation.kind]} texts={texts()} controls={props.controls} />}
    >
      <aside class={styles['card']} aria-label={readPlainText(read('caption'))}>
        <HotelPicture class={styles['picture']} url={locatePicture()} />
        <div class={styles['words']}>
          <strong class={styles['caption']}>{readPlainText(read('caption'))}</strong>
          <CompetitionHint words={readPlainText(read('info'))} onFollow={steps.followHint()} />
        </div>
        <div class={styles['answer']}>
          <Show when={steps.hasButtonHint() && read('buttoninfo')}>
            {(hint) => <p class={styles['note']}>{readPlainText(hint())}</p>}
          </Show>
          <Show when={props.invitation.kind === 'entry' && props.invitation}>
            {(entry) => <RequiredFurniture entry={entry()} describe={props.controls.campaigns.describeFurniture} />}
          </Show>
          <ActButton title={read('button')} onAct={steps.act()} />
        </div>
        <button class={styles['close']} type="button" aria-label={readWindowText('generic.close')} onClick={leave} />
      </aside>
    </Show>
  );
};
