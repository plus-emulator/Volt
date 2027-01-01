import { LookButton, type PluginApi } from '@volt/plugin-api';
import styles from './tier-pages.module.css';

interface TierPagesProps {
  readonly canGoBack: boolean;
  readonly canGoOn: boolean;
  readonly hotel: PluginApi;
  readonly onTurn: (direction: number) => void;
}

export const TierPages = (props: TierPagesProps) => (
  <div class={styles['pages']}>
    <LookButton
      look="plain"
      label={props.hotel.text('earlier')}
      isDisabled={!props.canGoBack}
      onPress={() => props.onTurn(-1)}
    >
      {'<'}
    </LookButton>
    <LookButton
      look="plain"
      label={props.hotel.text('later')}
      isDisabled={!props.canGoOn}
      onPress={() => props.onTurn(1)}
    >
      {'>'}
    </LookButton>
  </div>
);
