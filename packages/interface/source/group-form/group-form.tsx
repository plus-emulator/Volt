import type { GroupDraft } from '@volt/world';
import { createMemo, type Element as SolidElement, Match, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { BadgeEditor } from './badge-editor.tsx';
import { GroupColorFields } from './group-color-fields.tsx';
import type { GroupFormPage } from './group-form-page.ts';
import styles from './group-form.module.css';
import { GroupIdentityFields } from './group-identity-fields.tsx';
import { GroupLookPreview } from './group-look-preview.tsx';

interface GroupFormProps {
  readonly draft: GroupDraft;
  readonly page: GroupFormPage;
  readonly controls: Pick<GroupControls, 'loadBadgeImage' | 'loadBadgeKit'>;
  readonly roomField?: SolidElement;
  readonly children: SolidElement;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

export const GroupForm = (props: GroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  return (
    <div class={styles['form']}>
      <GroupLookPreview badgeKit={badgeKit()} draft={props.draft} loadBadgeImage={props.controls.loadBadgeImage} />
      <div class={styles['fields']}>
        <Switch fallback={props.children}>
          <Match when={props.page === 'identity'}>
            <GroupIdentityFields draft={props.draft} onChange={props.onChange} />
            {props.roomField}
          </Match>
          <Match when={props.page === 'badge'}>
            <BadgeEditor
              badgeKit={badgeKit()}
              pieces={props.draft.badgePieces}
              loadBadgeImage={props.controls.loadBadgeImage}
              onChange={(badgePieces) => props.onChange({ badgePieces })}
            />
          </Match>
          <Match when={props.page === 'colors'}>
            <GroupColorFields badgeKit={badgeKit()} draft={props.draft} onChange={props.onChange} />
          </Match>
        </Switch>
      </div>
    </div>
  );
};
