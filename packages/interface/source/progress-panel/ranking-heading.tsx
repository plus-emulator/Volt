import type { RankingScope } from '@volt/world';
import { SelectField, type SelectOption } from '../select-field/select-field.tsx';
import styles from './ranking-section.module.css';

interface RankingHeadingProps {
  readonly title: string;
  readonly options: readonly SelectOption<RankingScope>[];
  readonly value: RankingScope;
  readonly onChange: (scope: RankingScope) => void;
}

export const RankingHeading = (props: RankingHeadingProps) => (
  <div class={styles['heading']}>
    <span aria-hidden="true">{props.title}</span>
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
