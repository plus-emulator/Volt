import type { GroupDraft } from '@volt/world';
import { createMemo, type Element as SolidElement, Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import type { TextReader } from '../window-texts.tsx';
import { BadgeEditor } from './badge-editor.tsx';
import { GroupColorStep } from './group-color-step.tsx';
import type { GroupFormPage } from './group-form-page.ts';
import { GroupIdentityFields } from './group-identity-fields.tsx';
import styles from './group-window.module.css';

interface GroupFormProps {
  readonly draft: GroupDraft;
  readonly page: GroupFormPage;
  readonly controls: GroupControls;
  readonly word: TextReader;
  readonly saved?: GroupDraft;
  readonly identityExtra: SolidElement;
  readonly children: SolidElement;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupForm = (props: GroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  return (
    <div class={styles['step']} data-step={props.page}>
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
          <Show when={props.saved}>
            {(saved) => (
              <span class={styles['resetBadge']}>
                <PushButton onPress={() => props.onChange({ badgePieces: saved().badgePieces })}>
                  {props.word('group.edit.reset.badge')}
                </PushButton>
              </span>
            )}
          </Show>
        </Match>
        <Match when={props.page === 'colors'}>
          <GroupColorStep badgeKit={badgeKit()} draft={props.draft} word={props.word} onChange={props.onChange} />
          <Show when={props.saved}>
            {(saved) => (
              <span class={styles['resetColors']}>
                <PushButton
                  onPress={() =>
                    props.onChange({ firstColorId: saved().firstColorId, secondColorId: saved().secondColorId })
                  }
                >
                  {props.word('group.edit.reset.color')}
                </PushButton>
              </span>
            )}
          </Show>
        </Match>
      </Switch>
    </div>
  );
};
