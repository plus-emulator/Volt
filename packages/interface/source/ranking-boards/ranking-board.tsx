import { Show } from 'solid-js';
import { PageTurner } from '../page-turner/page-turner.tsx';
import { SelectField } from '../select-field/select-field.tsx';
import styles from './ranking-boards.module.css';
import { RankingTable, type RankingTableProps } from './ranking-table.tsx';

interface RankingBoardProps extends RankingTableProps {
  readonly isOpen: boolean;
  readonly onFold: () => void;
  readonly onChoose: (variableId: string) => void;
  readonly onTurn: (pageNumber: number) => void;
}

export const RankingBoard = (props: RankingBoardProps) => {
  const choices = () => props.ranking.choices.map(({ name, variableId }) => ({ title: name, value: variableId }));
  return (
    <section class={styles['board']} aria-label={props.ranking.title}>
      <h2 class={styles['title']}>
        <button
          class={styles['fold']}
          type="button"
          aria-expanded={props.isOpen ? 'true' : 'false'}
          onClick={() => props.onFold()}
        >
          {props.ranking.title}
        </button>
      </h2>
      <Show when={props.isOpen}>
        <Show when={props.ranking.description}>
          <p class={styles['description']}>{props.ranking.description}</p>
        </Show>
        <Show when={choices().length > 1}>
          <SelectField
            title="Variable"
            isTitleHidden
            options={choices()}
            value={props.ranking.variableId}
            onChange={props.onChoose}
          />
        </Show>
        <RankingTable ranking={props.ranking} loadPortrait={props.loadPortrait} onOpenProfile={props.onOpenProfile} />
        <PageTurner pageNumber={props.ranking.pageNumber} pageCount={props.ranking.pageCount} onTurn={props.onTurn} />
      </Show>
    </section>
  );
};
