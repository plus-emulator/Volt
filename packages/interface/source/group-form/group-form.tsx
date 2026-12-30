import type { GroupDraft } from '@volt/world';
import { createMemo, type Element as SolidElement, Match, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import type { GroupWord } from '../group-words/group-words.ts';
import { BadgeEditor } from './badge-editor.tsx';
import { GroupColorStep } from './group-color-step.tsx';
import type { GroupFormPage } from './group-form-page.ts';
import { GroupIdentityFields } from './group-identity-fields.tsx';
import { findStepNumber } from './group-steps.ts';
import styles from './group-window.module.css';

interface GroupFormProps {
  readonly draft: GroupDraft;
  readonly page: GroupFormPage;
  readonly isEditing: boolean;
  readonly controls: GroupControls;
  readonly word: GroupWord;
  readonly identityExtra: SolidElement;
  readonly children: SolidElement;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupForm = (props: GroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  return (
    <div class={styles['step']} data-step={findStepNumber(props.page, props.isEditing)}>
      <Switch fallback={props.children}>
        <Match when={props.page === 'identity'}>
          <GroupIdentityFields draft={props.draft} word={props.word} onChange={props.onChange} />
          {props.identityExtra}
        </Match>
        <Match when={props.page === 'badge'}>
          <BadgeEditor
            badgeKit={badgeKit()}
            pieces={props.draft.badgePieces}
            word={props.word}
            onChange={(badgePieces) => props.onChange({ badgePieces })}
          />
        </Match>
        <Match when={props.page === 'colors'}>
          <GroupColorStep badgeKit={badgeKit()} draft={props.draft} word={props.word} onChange={props.onChange} />
        </Match>
      </Switch>
    </div>
  );
};
