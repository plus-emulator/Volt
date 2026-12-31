import type { ShownRanking } from '@volt/world';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './ranking-boards.module.css';

interface RankingPagerProps {
  readonly ranking: ShownRanking;
  readonly onTurn: (pageNumber: number) => void;
}

export const RankingPager = (props: RankingPagerProps) => {
  const readText = useWindowTexts();
  const pageNumber = () => props.ranking.pageNumber;
  return (
    <div class={styles['pager']}>
      <PushButton isDisabled={pageNumber() === 0} onPress={() => props.onTurn(pageNumber() - 1)}>
        {'<'}
      </PushButton>
      <span>
        {readText('wiredfurni.variable_leaderboard.page', { page: pageNumber() + 1, pages: props.ranking.pageCount })}
      </span>
      <PushButton
        isDisabled={pageNumber() + 1 >= props.ranking.pageCount}
        onPress={() => props.onTurn(pageNumber() + 1)}
      >
        {'>'}
      </PushButton>
    </div>
  );
};
