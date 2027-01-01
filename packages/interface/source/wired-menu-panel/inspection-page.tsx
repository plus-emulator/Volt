import { FURNITURE_HOLDER, PLAYER_HOLDER, type WiredSubject, writePick } from '@volt/world';
import { createEffect, createMemo, createSignal } from 'solid-js';
import { CheckField } from '../check-field/check-field.tsx';
import { followSource } from '../follow-source.ts';
import type { RoomSelection } from '../room-selection.ts';
import { useWiredTexts } from '../wired-texts.tsx';
import { INSPECTED_KINDS } from './holder-kinds.ts';
import { HolderPicker } from './holder-picker.tsx';
import styles from './inspection-page.module.css';
import { InspectionPreview } from './inspection-preview.tsx';
import { repeatRequest } from './repeat-request.ts';
import { VariableValues } from './variable-values.tsx';
import type { WiredPageProps } from './wired-page-props.ts';

type InspectionPageProps = WiredPageProps<
  'building' | 'locateImage' | 'picking' | 'room' | 'selection' | 'wired' | 'wiredMenu'
>;

const NO_FURNITURE = 0;
const NO_PLAYER = -1;
const NO_BOXES: readonly number[] = [];

const isChosen = ({ holder, objectId }: WiredSubject): boolean =>
  objectId !== (holder === FURNITURE_HOLDER ? NO_FURNITURE : NO_PLAYER);

const isSameSubject = (first: WiredSubject | undefined, second: WiredSubject): boolean =>
  first?.holder === second.holder && first.objectId === second.objectId;

const readSelected = ({ avatar, furniture }: RoomSelection, holder: number): number | undefined => {
  const selected = furniture();
  if (holder === FURNITURE_HOLDER) return selected && writePick(selected);
  return holder === PLAYER_HOLDER ? avatar()?.roomIndex : undefined;
};

const followSelected = (selection: RoomSelection, readHolder: () => number) => {
  const holder = createMemo(readHolder);
  return createMemo((): WiredSubject | undefined => {
    const objectId = readSelected(selection, holder());
    return objectId === undefined ? undefined : { holder: holder(), objectId };
  });
};

export const InspectionPage = (props: InspectionPageProps) => {
  const text = useWiredTexts();
  const { commands, menu } = props.controls.wiredMenu;
  const [isPinned, setIsPinned] = createSignal(false);
  const inspected = followSource(menu, ({ content }) => content.inspected);
  const shown = createMemo(() => (isSameSubject(inspected(), props.subject) ? inspected() : undefined));
  const isPickable = () => props.subject.holder === FURNITURE_HOLDER || props.subject.holder === PLAYER_HOLDER;
  const selected = followSelected(props.controls.selection, () => props.subject.holder);
  props.controls.wired.commands.checkVariables();
  createEffect(selected, (subject) => {
    if (subject && !isSameSubject(props.subject, subject) && !(isPinned() && shown())) props.onInspect(subject);
  });
  repeatRequest(
    () => (isChosen(props.subject) ? props.subject : undefined),
    (subject) => {
      if (subject) commands.inspect(subject);
    },
  );
  return (
    <div class={styles['page']}>
      <div class={styles['choice']}>
        <HolderPicker
          title={text('wiredmenu.inspection.type')}
          kinds={INSPECTED_KINDS}
          chosen={props.subject.holder}
          onChoose={(holder) =>
            props.onInspect({ holder, objectId: holder === PLAYER_HOLDER ? NO_PLAYER : NO_FURNITURE })
          }
        />
        <InspectionPreview controls={props.controls} subject={props.subject} boxIds={shown()?.boxIds ?? NO_BOXES} />
        <div class={styles['pin']}>
          <CheckField
            title={text('wiredmenu.inspection.pin')}
            isChecked={isPinned()}
            isDisabled={!isPickable()}
            onChange={setIsPinned}
          />
        </div>
      </div>
      <VariableValues
        title={text('wiredmenu.inspection.variables')}
        controls={props.controls}
        holder={props.subject.holder}
        values={shown()?.values}
        onChange={(write) => commands.changeValue(props.subject, write)}
      />
    </div>
  );
};
