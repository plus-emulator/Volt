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

const NO_FURNITURE = 0;
const NO_PLAYER = -1;
const NO_BOXES: readonly number[] = [];

const isChosen = ({ holder, objectId }: WiredSubject): boolean =>
  objectId !== (holder === FURNITURE_HOLDER ? NO_FURNITURE : NO_PLAYER);

const isSameSubject = (first: WiredSubject | undefined, second: WiredSubject): boolean =>
  first?.holder === second.holder && first.objectId === second.objectId;

const followSelection = (selection: RoomSelection, inspect: (holder: number, objectId: number) => void): void => {
  createEffect(selection.furniture, (furniture) => {
    if (furniture) inspect(FURNITURE_HOLDER, writePick(furniture));
  });
  createEffect(
    () => selection.avatar()?.roomIndex,
    (roomIndex) => {
      if (roomIndex !== undefined) inspect(PLAYER_HOLDER, roomIndex);
    },
  );
};

export const InspectionPage = (props: WiredPageProps) => {
  const text = useWiredTexts();
  const { checkVariables, commands, menu, selection } = props.controls;
  const [isPinned, setIsPinned] = createSignal(false);
  const inspected = followSource(menu, ({ content }) => content.inspected);
  const shown = createMemo(() => (isSameSubject(inspected(), props.subject) ? inspected() : undefined));
  const isPickable = () => props.subject.holder === FURNITURE_HOLDER || props.subject.holder === PLAYER_HOLDER;
  const inspect = (holder: number, objectId: number): void => {
    if (props.subject.holder !== holder || props.subject.objectId === objectId || (isPinned() && shown())) return;
    props.onInspect({ holder, objectId });
  };
  checkVariables();
  followSelection(selection, inspect);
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
