import type { NoteContent, Room } from '@volt/world';
import { createMemo, createSignal } from 'solid-js';
import type { ContentsControls } from '../contents-controls.ts';
import { NotePaper, PLAIN_PAPER } from './note-paper.tsx';

interface NotePanelProps {
  readonly note: NoteContent;
  readonly canWrite: boolean;
  readonly room: Room;
  readonly controls: ContentsControls;
}

const PRINTED_PAPERS = ['dreams', 'juninas', 'shakesp', 'vd', 'xmas'];

export const NotePanel = (props: NotePanelProps) => {
  const { commands } = props.controls;
  const [text, setText] = createSignal(() => props.note.text);
  const finder = createMemo(() => props.controls.loadFurnitureFinder());
  const paper = createMemo(() => {
    const typeId = props.room.wallFurniture.get(props.note.furnitureId)?.typeId;
    return PRINTED_PAPERS.find((name) => finder()(`post_it_${name}`)?.typeId === typeId) ?? PLAIN_PAPER;
  });
  return (
    <NotePaper
      paper={paper()}
      color={props.note.color}
      text={text()}
      canWrite={props.canWrite}
      onWrite={setText}
      onFinish={() => commands.writeNote({ ...props.note, text: text() })}
      onColor={(color) => commands.writeNote({ ...props.note, text: text(), color })}
      onThrowAway={() => commands.removeNote(props.note.furnitureId)}
      onClose={props.controls.close}
    />
  );
};
