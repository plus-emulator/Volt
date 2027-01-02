import type { RankingScope } from '@volt/world';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import styles from './badge-ranking-panel.module.css';

interface BadgeRankingHeadingProps {
  readonly title: string;
  readonly options: readonly SelectOption<RankingScope>[];
  readonly value: RankingScope;
  readonly onChange: (scope: RankingScope) => void;
}

export const BadgeRankingHeading = (props: BadgeRankingHeadingProps) => (
  <div class={styles['heading']}>
    <span aria-hidden="true" data-part="title">
      {props.title}
    </span>
    <span class={styles['opener']}>
      <SelectField
        title={props.title}
        isTitleHidden
        options={props.options}
        value={props.value}
        onChange={props.onChange}
      />
    </span>
  </div>
);
