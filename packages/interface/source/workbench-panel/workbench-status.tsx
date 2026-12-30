import type { WorkbenchContent } from '@volt/world';
import { Show } from 'solid-js';
import { useWindowTexts } from '../window-texts.tsx';
import type { MaterialFinder } from './follow-stock.ts';

interface WorkbenchStatusProps {
  readonly workbench: WorkbenchContent;
  readonly findMaterial: MaterialFinder;
}

export const WorkbenchStatus = (props: WorkbenchStatusProps) => {
  const text = useWindowTexts();
  const describe = (): string => {
    const { craftables, outcome } = props.workbench;
    if (!craftables || props.workbench.isCrafting) return text('crafting.info.working');
    if (!outcome) return text('crafting.info.start');
    return text(outcome.madeClassName ? 'crafting.info.result.ok' : 'crafting.failed.alert.body');
  };
  return (
    <p>
      {describe()}
      <Show when={props.workbench.outcome?.madeClassName}>
        {(className) => (
          <>
            <br />
            {props.findMaterial(className()).title}
          </>
        )}
      </Show>
    </p>
  );
};
