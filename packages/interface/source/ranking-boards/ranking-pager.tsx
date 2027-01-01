import { PushButton } from '../push-button/push-button.tsx';
import { useWiredTexts } from '../wired-texts.tsx';
import styles from './ranking-boards.module.css';
import type { PagedRanking } from './ranking-pages.ts';

interface RankingPagerProps {
  readonly ranking: PagedRanking;
  readonly onTurn: (pageNumber: number) => void;
}

export const RankingPager = (props: RankingPagerProps) => {
  const text = useWiredTexts();
  const page = () => props.ranking.pageNumber;
  return (
    <div class={[styles['bar'], styles['pager']]}>
      <PushButton label={text('groups.previous')} isDisabled={page() === 0} onPress={() => props.onTurn(page() - 1)}>
        &lt;
      </PushButton>
      <span>{text('wiredfurni.variable_leaderboard.page', { page: page() + 1, pages: props.ranking.pageCount })}</span>
      <PushButton
        label={text('groups.next')}
        isDisabled={page() + 1 >= props.ranking.pageCount}
        onPress={() => props.onTurn(page() + 1)}
      >
        &gt;
      </PushButton>
    </div>
  );
};
