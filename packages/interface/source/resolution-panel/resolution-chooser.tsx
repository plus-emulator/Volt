import type { ResolutionChoice, ResolutionOffer } from '@volt/world';
import { createMemo, createSignal, For, Show } from 'solid-js';
import type { BadgeDescriber } from '../badge-controls.ts';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import { CountdownClock } from '../countdown-clock/countdown-clock.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { loadPanelArt } from '../panel-art.ts';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PushButton } from '../push-button/push-button.tsx';
import scrollStyles from '../steady-scrollbar/steady-scrollbar.module.css';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './resolution-chooser.module.css';

interface ResolutionChooserProps {
  readonly offer: ResolutionOffer;
  readonly controls: Pick<HotelControls, 'badges' | 'campaigns'>;
}

const CHOOSER_RULES: WindowRules = { size: [312, 'auto'], place: 'center', margins: [33, 1, 8] };

interface ChosenAchievementProps {
  readonly choice: ResolutionChoice;
  readonly describe: BadgeDescriber;
  readonly badges: HotelControls['badges'];
}

interface OfferedChoicesProps extends Omit<ChosenAchievementProps, 'choice'> {
  readonly choices: readonly ResolutionChoice[];
  readonly chosen: ResolutionChoice;
  readonly onChoose: (achievementId: number) => void;
}

const OfferedChoices = (props: OfferedChoicesProps) => (
  <div class={[styles['choices'], scrollStyles['steady']]}>
    <For each={props.choices} keyed={({ achievementId }) => achievementId}>
      {(offered) => (
        <button
          class={styles['choice']}
          type="button"
          aria-pressed={offered().achievementId === props.chosen.achievementId ? 'true' : 'false'}
          aria-label={props.describe(offered().badgeCode).title}
          data-is-refused={offered().refusal === undefined ? undefined : ''}
          onClick={() => props.onChoose(offered().achievementId)}
        >
          <img src={props.badges.locateBadge(offered().badgeCode)} alt="" decoding="async" />
        </button>
      )}
    </For>
  </div>
);

const ChosenAchievement = (props: ChosenAchievementProps) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['chosen']}>
      <span class={styles['star']}>
        <img src={props.badges.locateBadge(props.choice.badgeCode)} alt="" decoding="async" />
      </span>
      <div class={styles['words']}>
        <strong>{props.describe(props.choice.badgeCode).title}</strong>
        <p>{props.describe(props.choice.badgeCode).text}</p>
        <p class={styles['level']}>
          {readText('resolution.achievement.level')}
          <strong>{props.choice.level}</strong>
        </p>
        <p class={styles['level']}>
          {readText('resolution.achievement.target')}
          <strong>{readText('resolution.achievement.target.value', { level: props.choice.targetLevel })}</strong>
        </p>
      </div>
    </div>
  );
};

const ChooserAnswer = (props: { readonly choice: ResolutionChoice; readonly onAsk: () => void }) => {
  const readText = useWindowTexts();
  return (
    <div class={styles['answer']}>
      <Show
        when={props.choice.refusal}
        fallback={<PushButton onPress={() => props.onAsk()}>{readText('resolution.button.ok')}</PushButton>}
      >
        {(refusal) => <strong>{readText(refusal() === 1 ? 'resolution.disabled.1' : 'resolution.disabled.2')}</strong>}
      </Show>
    </div>
  );
};

export const ResolutionChooser = (props: ResolutionChooserProps) => {
  loadPanelArt('resolutions');
  const { badges, campaigns } = props.controls;
  const { resolutionCommands: commands } = campaigns;
  const readText = useWindowTexts();
  const describer = createMemo(() => badges.loadDescriber());
  const [chosenId, choose] = createSignal<number>();
  const [isAsking, setIsAsking] = createSignal(false);
  const chosen = createMemo(
    () => props.offer.choices.find(({ achievementId }) => achievementId === chosenId()) ?? props.offer.choices[0],
  );
  return (
    <Show when={chosen()}>
      {(choice) => (
        <Show
          when={!isAsking()}
          fallback={
            <ConfirmationCard
              question={readText('resolution.confirmation.title')}
              consequence={readText('resolution.confirmation.text')}
              confirmTitle={readText('generic.ok')}
              onConfirm={() => commands.choose(props.offer.furnitureId, choice().achievementId)}
              onClose={() => setIsAsking(false)}
            />
          }
        >
          <Panel title={readText('resolution.title')} rules={CHOOSER_RULES} onClose={commands.close}>
            <div class={styles['page']}>
              <p class={styles['header']}>{readText('resolution.header')}</p>
              <OfferedChoices
                choices={props.offer.choices}
                chosen={choice()}
                describe={describer()}
                badges={badges}
                onChoose={choose}
              />
              <ChosenAchievement choice={choice()} describe={describer()} badges={badges} />
            </div>
            <ChooserAnswer choice={choice()} onAsk={() => setIsAsking(true)} />
            <CountdownClock endsAt={props.offer.endsAt} />
          </Panel>
        </Show>
      )}
    </Show>
  );
};
