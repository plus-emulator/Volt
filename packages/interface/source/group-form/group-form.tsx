import type { BadgeKit, GroupDraft } from '@volt/world';
import { createMemo, type Element as SolidElement, Match, Show, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { BadgeEditor } from './badge-editor.tsx';
import { GroupColorStep } from './group-color-step.tsx';
import type { GroupFormPage } from './group-form-page.ts';
import { GroupIdentityFields } from './group-identity-fields.tsx';
import styles from './group-window.module.css';

interface GroupFormProps {
  readonly draft: GroupDraft;
  readonly page: GroupFormPage;
  readonly controls: GroupControls;
  readonly saved?: GroupDraft;
  readonly identityExtra: (badgeKit: () => BadgeKit) => SolidElement;
  readonly children: (badgeKit: () => BadgeKit) => SolidElement;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupForm = (props: GroupFormProps) => {
  const readText = useWindowTexts();
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  return (
    <div class={styles['step']} data-step={props.page}>
      <Switch fallback={props.children(badgeKit)}>
        <Match when={props.page === 'identity'}>
          <GroupIdentityFields draft={props.draft} onChange={props.onChange} />
          {props.identityExtra(badgeKit)}
        </Match>
        <Match when={props.page === 'badge'}>
          <BadgeEditor
            badgeKit={badgeKit()}
            pieces={props.draft.badgePieces}
            savedPieces={props.saved?.badgePieces}
            onChange={(badgePieces) => props.onChange({ badgePieces })}
          />
        </Match>
        <Match when={props.page === 'colors'}>
          <GroupColorStep badgeKit={badgeKit()} draft={props.draft} onChange={props.onChange} />
          <Show when={props.saved}>
            {(saved) => (
              <span class={styles['resetColors']}>
                <PushButton
                  onPress={() =>
                    props.onChange({ firstColorId: saved().firstColorId, secondColorId: saved().secondColorId })
                  }
                >
                  {readText('group.edit.reset.color')}
                </PushButton>
              </span>
            )}
          </Show>
        </Match>
      </Switch>
    </div>
  );
};
