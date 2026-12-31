import type { WorkbenchContent } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import type { Material, MaterialFinder } from './follow-stock.ts';
import styles from './workbench-panel.module.css';

interface WorkbenchStatusProps {
  readonly workbench: WorkbenchContent;
  readonly findMaterial: MaterialFinder;
  readonly advice: string;
  readonly product?: Material | undefined;
}

export const WorkbenchStatus = (props: WorkbenchStatusProps) => {
  const text = useWindowTexts();
  const isWorking = () => !props.workbench.craftables || props.workbench.isCrafting;
  const product = (): Material | undefined => {
    const { outcome } = props.workbench;
    if (outcome?.madeClassName) return props.findMaterial(outcome.madeClassName);
    return outcome || isWorking() ? undefined : props.product;
  };
  const describe = (): string => {
    const { outcome } = props.workbench;
    if (isWorking()) return text('crafting.info.working');
    if (!outcome) return props.advice;
    return text(outcome.madeClassName ? 'crafting.info.result.ok' : 'crafting.failed.alert.body');
  };
  return (
    <div class={styles['status']}>
      <p>{describe()}</p>
      <Show when={product()}>
        {(shown) => (
          <>
            <p class={styles['product']}>{shown().title}</p>
            <span class={styles['picture']}>
              <img src={shown().iconUrl} alt="" />
            </span>
          </>
        )}
      </Show>
    </div>
  );
};
