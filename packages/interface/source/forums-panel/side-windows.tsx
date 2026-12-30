import { Show } from 'solid-js';
import type { Place } from '../panel/window-rules.ts';
import type { createMessageDraft } from './create-message-draft.ts';
import type { OpenForumProps } from './forums-panel-props.ts';
import { MessageWriter } from './message-writer.tsx';
import { RulesWindow } from './rules-window.tsx';

export interface Corner {
  readonly x: number;
  readonly y: number;
}

interface SideWindowsProps extends OpenForumProps {
  readonly draft: ReturnType<typeof createMessageDraft>;
  readonly corner: Corner;
  readonly isSettling: boolean;
  readonly onSettled: () => void;
}

const WRITER_WIDTH = 455;
const RULES_WIDTH = 350;

export const SideWindows = (props: SideWindowsProps) => {
  const findPlace = (width: number): Place => [Math.min(props.corner.x, innerWidth - width), props.corner.y];
  return (
    <>
      <Show when={props.draft.find(props.forum.groupId)}>
        {(draft) => (
          <MessageWriter
            {...props}
            thread={draft().thread}
            text={props.draft.text()}
            place={findPlace(WRITER_WIDTH)}
            onTextChange={props.draft.setText}
            onClose={props.draft.close}
          />
        )}
      </Show>
      <Show when={props.isSettling}>
        <RulesWindow {...props} place={findPlace(RULES_WIDTH)} onClose={props.onSettled} />
      </Show>
    </>
  );
};
