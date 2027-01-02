import { COMPETITION_ROOMS } from '@volt/world';
import { Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { NavigatorControls } from '../navigator-controls.ts';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { RunningSearch } from './follow-room-search.ts';
import styles from './navigator-panel.module.css';

interface CompetitionPagerProps {
  readonly controls: NavigatorControls;
  readonly running: RunningSearch;
}

export const CompetitionPager = (props: CompetitionPagerProps) => {
  const { browsing, navigator } = props.controls;
  const readText = useWindowTexts();
  const pages = followSource(navigator, (source) => source.competitionPages);
  const isShown = (): boolean => browsing.search().category === COMPETITION_ROOMS;
  return (
    <Show when={isShown() && pages()}>
      {(shown) => (
        <Show when={shown().pageCount > 1}>
          <div class={styles['pager']}>
            <PageTurner
              pageNumber={shown().page}
              pageCount={shown().pageCount}
              hotelText={readText('navigator.roomcompetitionspager', {
                page: shown().page + 1,
                total: shown().pageCount,
              })}
              isDisabled={props.running.isBusy()}
              onTurn={(page) =>
                browsing.changeSearch({ category: COMPETITION_ROOMS, query: `${shown().competitionId}/${page}` })
              }
            />
          </div>
        </Show>
      )}
    </Show>
  );
};
