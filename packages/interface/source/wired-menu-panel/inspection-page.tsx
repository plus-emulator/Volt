import { FURNITURE_HOLDER, readPick, ROOM_HOLDER, type WiredSubject, type WiredVariable } from '@volt/world';
import { createEffect, createMemo, createSignal, Show } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { createSubjectNamer } from './create-subject-namer.ts';
import { repeatRequest } from './repeat-request.ts';
import { pickSubjects } from './pick-subjects.ts';
import { UsingBoxes } from './using-boxes.tsx';
import { ValueList } from './value-list.tsx';
import styles from './wired-menu-panel.module.css';
import type { WiredPageProps } from './wired-page-props.ts';

const listVariablesOf = (
  variables: ReadonlyMap<string, WiredVariable>,
  wantedHolder: number,
): readonly WiredVariable[] =>
  [...variables.values()].filter(({ holder, isHidden }) => holder === wantedHolder && !isHidden);

const listFurniture = ({ holder, objectId }: WiredSubject) => (holder === FURNITURE_HOLDER ? [readPick(objectId)] : []);

export const InspectionPage = (props: WiredPageProps) => {
  const { commands, menu, picking, refreshVariables, wired } = props.controls;
  const nameSubject = createSubjectNamer(props.controls);
  const [isPicking, setIsPicking] = createSignal(true);
  const canChange = followSource(wired, (source) => source.canChange);
  const allVariables = followSource(wired, ({ variables }) => variables);
  const variables = createMemo(() => listVariablesOf(allVariables(), props.subject.holder));
  const inspected = followSource(menu, ({ content }) => content.inspected);
  const shown = createMemo(() => {
    const object = inspected();
    const { holder, objectId } = props.subject;
    return object?.holder === holder && object.objectId === objectId ? object : undefined;
  });
  refreshVariables();
  createEffect(isPicking, (canPick) => (canPick ? pickSubjects(picking, props.onInspect) : undefined));
  repeatRequest(() => props.subject, commands.inspect);
  createEffect(
    () => listFurniture(props.subject),
    (furniture) => picking.highlight(furniture, 'green'),
  );
  return (
    <div class={styles['page']}>
      <div class={styles['bar']}>
        <h3 class={styles['heading']}>{nameSubject(props.subject)}</h3>
        <PushButton isPressed={isPicking()} onPress={() => setIsPicking(!isPicking())}>
          {isPicking() ? 'Click furniture or an avatar' : 'Choose in the room'}
        </PushButton>
        <PushButton onPress={() => props.onInspect({ holder: ROOM_HOLDER, objectId: 0 })}>The room</PushButton>
      </div>
      <Show when={shown()} fallback={<p class={styles['text']}>The hotel shows nothing about this.</p>}>
        {(object) => (
          <ValueList
            variables={variables()}
            values={object().values}
            canChange={canChange()}
            onChange={(write) => commands.changeValue(props.subject, write)}
          />
        )}
      </Show>
      <UsingBoxes boxIds={shown()?.boxIds ?? []} nameSubject={nameSubject} onInspect={props.onInspect} />
    </div>
  );
};
