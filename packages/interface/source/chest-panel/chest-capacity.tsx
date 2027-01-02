import { Show } from 'solid-js';
import { NumberInput } from '../number-field/number-input.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chest-footer.module.css';
import type { ChestPageProps } from './chest-page-props.ts';
import { followCapacity } from './follow-capacity.ts';

interface ChestCapacityProps extends ChestPageProps {
  readonly onUpgrade: () => void;
}

export const ChestCapacity = (props: ChestCapacityProps) => {
  const readText = useWindowTexts();
  const { isStarter, most } = followCapacity(props);
  const change = (capacity: number): void => {
    const { isLocked, isLockedOnLeaving } = props.settings;
    props.controls.wiredChests.commands.changeSafety(props.chest.furnitureId, {
      isLocked,
      isLockedOnLeaving,
      capacity,
    });
  };
  const findRefusal = (): string | undefined => {
    if (isStarter()) return readText('wiredchests.upgrade.result.error.10');
    return props.rights.canManage ? undefined : readText('wiredchests.upgrade.error.reason.not_owner');
  };
  return (
    <div class={[styles['options'], styles['capacity']]}>
      <Show
        when={props.settings.isWired}
        fallback={
          <span class={styles['faint']}>
            {readText('wiredchests.space_used2', { count: props.settings.amount, total: props.settings.capacity })}
          </span>
        }
      >
        <fieldset class={styles['wanted']} disabled={!props.rights.canManage}>
          {readText('wiredchests.capacity')}
          <NumberInput
            label={readText('wiredchests.capacity')}
            least={0}
            most={most()}
            value={props.settings.capacity}
            onChange={change}
          />
        </fieldset>
      </Show>
      <span class={styles['most']}>
        <span class={styles['faint']}>{readText('wiredchests.max_capacity', { max_capacity: most() })}</span>
        <button
          type="button"
          aria-label={readText('wiredchests.upgrade.title')}
          title={findRefusal()}
          disabled={findRefusal() !== undefined}
          onClick={() => props.onUpgrade()}
        />
      </span>
    </div>
  );
};
