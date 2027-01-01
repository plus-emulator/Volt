import type { ContestantResult, MatchResult } from '@volt/world';
import { For, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { AskFriend } from './ask-friend.tsx';
import { ContestantRow } from './contestant-row.tsx';
import outlineStyles from '../outlined-text/outlined-text.module.css';
import styles from './team-result.module.css';

interface TeamResultProps {
  readonly team: number;
  readonly result: MatchResult;
  readonly controls: Pick<HotelControls, 'friends' | 'player' | 'snowstorm'>;
  readonly onAskFriend: (contestant: ContestantResult) => void;
}

export const TeamResult = (props: TeamResultProps) => {
  const readText = useWindowTexts();
  const contestants = () => props.result.contestants.filter(({ team }) => team === props.team);
  return (
    <For each={contestants()} keyed={({ playerId }) => playerId}>
      {(contestant) => (
        <ContestantRow
          contestant={contestant()}
          isMarked={false}
          controls={props.controls.snowstorm}
          corner={<AskFriend contestant={contestant()} {...props} />}
          score={
            <>
              {contestant().score}
              <Show when={props.result.rematchIds.has(contestant().playerId)}>
                <span class={styles['glow']} />
              </Show>
            </>
          }
        >
          <dl class={styles['counts']} data-team={props.team}>
            <dt>{readText('snowwar.results.hits')}</dt>
            <dd class={outlineStyles['outlined']}>{contestant().hits}</dd>
            <dt>{readText('snowwar.results.kills')}</dt>
            <dd class={outlineStyles['outlined']}>{contestant().knockouts}</dd>
          </dl>
        </ContestantRow>
      )}
    </For>
  );
};
