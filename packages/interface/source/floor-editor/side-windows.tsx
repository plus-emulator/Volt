import type { FloorPlan } from '@volt/world';
import { Show } from 'solid-js';
import type { OwnershipControls } from '../ownership-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { FloorDraft } from './create-floor-draft.ts';
import { PlanTextWindow } from './plan-text-window.tsx';

interface SideWindowsProps {
  readonly controls: OwnershipControls;
  readonly floor: FloorDraft;
  readonly roomPlan: FloorPlan;
  readonly isPlanTextOpen: boolean;
  readonly onClosePlanText: () => void;
}

export const SideWindows = (props: SideWindowsProps) => {
  const text = useWindowTexts();
  return (
    <>
      <Show when={props.isPlanTextOpen}>
        <PlanTextWindow
          draftPlan={props.floor.draft().plan}
          roomPlan={props.roomPlan}
          onSave={(planText) => props.controls.commands.importFloorPlan(planText, props.floor.draft())}
          onClose={props.onClosePlanText}
        />
      </Show>
      <Show when={props.floor.isLimitShown()}>
        <PlainAlert
          title={text('floor.plan.editor.alert')}
          text={text('floor.plan.editor.size.limit.exceeded')}
          onClose={props.floor.hideLimit}
        />
      </Show>
    </>
  );
};
