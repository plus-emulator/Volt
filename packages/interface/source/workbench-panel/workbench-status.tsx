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
  readonly productName?: string | undefined;
}

export const WorkbenchStatus = (props: WorkbenchStatusProps) => {
  const text = useWindowTexts();
  const isWorking = () => !props.workbench.craftables || props.workbench.isCrafting;
  const made = (): Material | undefined => {
    const className = props.workbench.outcome?.madeClassName;
    return className ? props.findMaterial(className) : undefined;
  };
  const describe = (): string => {
    if (isWorking()) return text('crafting.info.working');
    return made() ? text('crafting.info.result.ok') : props.advice;
  };
  const productName = () => made()?.title ?? (isWorking() ? undefined : props.productName);
  return (
    <div class={styles['status']}>
      <p>{describe()}</p>
      <Show when={productName()}>{(name) => <p class={styles['product']}>{name()}</p>}</Show>
      <Show when={made() ?? props.product}>
        {(shown) => (
          <span class={styles['picture']}>
            <img src={shown().iconUrl} alt="" />
          </span>
        )}
      </Show>
    </div>
  );
};
