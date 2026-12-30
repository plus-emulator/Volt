import type { BadgeRanking } from '@volt/world';
import { For } from 'solid-js';
import { PushButton } from '../push-button/push-button.tsx';
import { RankedPlayerRow } from './ranked-player-row.tsx';
import styles from './ranking-section.module.css';
import { useWindowTexts } from '../window-texts.tsx';

interface RankingPageProps {
  readonly ranking: BadgeRanking;
  readonly onPage: (page: number) => void;
  readonly onOpenProfile: (accountId: number) => void;
}

export const RankingPage = (props: RankingPageProps) => {
  const text = useWindowTexts();
  return (
    <>
      <ol class={styles['list']}>
        <For each={props.ranking.players} keyed={({ accountId }) => accountId}>
          {(player) => (
            <RankedPlayerRow player={player()} scope={props.ranking.scope} onOpenProfile={props.onOpenProfile} />
          )}
        </For>
      </ol>
      <RankedPlayerRow
        player={props.ranking.ownRank}
        scope={props.ranking.scope}
        isOwn
        onOpenProfile={props.onOpenProfile}
      />
      <div class={styles['pages']}>
        <PushButton isDisabled={props.ranking.page === 0} onPress={() => props.onPage(props.ranking.page - 1)}>
          {text('badge_leaderboard.previous')}
        </PushButton>
        <PushButton
          isDisabled={(props.ranking.page + 1) * props.ranking.pageSize >= props.ranking.playerCount}
          onPress={() => props.onPage(props.ranking.page + 1)}
        >
          {text('badge_leaderboard.next')}
        </PushButton>
      </div>
    </>
  );
};
