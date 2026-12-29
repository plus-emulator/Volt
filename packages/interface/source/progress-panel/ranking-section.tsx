import type { RankingScope } from '@volt/world';
import { createSignal, onSettled, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import { VirtualGrid } from '../virtual-grid/virtual-grid.tsx';
import styles from './progress-panel.module.css';
import { RankedPlayerRow } from './ranked-player-row.tsx';
import type { SectionProps } from './section-props.ts';

const ROW_HEIGHT = 44;
const SCOPE_OPTIONS: readonly SelectOption<RankingScope>[] = [
  { value: 'allBadges', title: 'All badges' },
  { value: 'achievementScore', title: 'Achievement score' },
  { value: 'uncommon', title: 'Uncommon badges' },
  { value: 'rare', title: 'Rare badges' },
  { value: 'epic', title: 'Epic badges' },
  { value: 'mythical', title: 'Mythical badges' },
  { value: 'legendary', title: 'Legendary badges' },
  { value: 'unique', title: 'Unique badges' },
];

export const RankingSection = (props: SectionProps) => {
  const { commands, progress } = props.controls;
  const [scope, setScope] = createSignal<RankingScope>('allBadges');
  const ranking = followSource(progress, ({ badgeRanking }) => badgeRanking);
  const shown = () => (ranking()?.scope === scope() ? ranking() : undefined);
  const counted = () => (scope() === 'achievementScore' ? 'points' : 'badges');
  const choose = (chosen: RankingScope): void => {
    setScope(chosen);
    commands.requestBadgeRanking(chosen);
  };
  onSettled(() => commands.requestBadgeRanking('allBadges'));
  return (
    <>
      <SelectField title="Players with the most" options={SCOPE_OPTIONS} value={scope()} onChange={choose} />
      <Show when={shown()} fallback={<p>Loading the ranking…</p>}>
        {(listed) => (
          <>
            <div class={styles['list']}>
              <Show when={listed().players.length > 0} fallback={<p>Nobody has one yet.</p>}>
                <VirtualGrid entries={listed().players} cellHeight={ROW_HEIGHT}>
                  {(player) => (
                    <RankedPlayerRow
                      player={player()}
                      scope={listed().scope}
                      counted={counted()}
                      loadPortrait={props.loadPortrait}
                      onOpenProfile={props.onOpenProfile}
                    />
                  )}
                </VirtualGrid>
              </Show>
            </div>
            <Show when={listed().ownRank.rank > 0} fallback={<p>You are not in this ranking yet.</p>}>
              <p>
                You are number <b>{listed().ownRank.rank}</b> with <b>{listed().ownRank.score}</b> {counted()}.
              </p>
            </Show>
          </>
        )}
      </Show>
    </>
  );
};
