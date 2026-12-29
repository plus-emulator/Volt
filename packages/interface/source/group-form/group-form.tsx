import type { GroupDraft } from '@volt/world';
import { createMemo, createSignal, type Element as SolidElement, Match, Switch } from 'solid-js';
import type { GroupControls } from '../group-controls.ts';
import { TabBar } from '../tab-bar/tab-bar.tsx';
import { BadgeEditor } from './badge-editor.tsx';
import { GroupBanner } from './group-banner.tsx';
import { GroupColorFields } from './group-color-fields.tsx';
import { GroupIdentityFields } from './group-identity-fields.tsx';
import styles from './group-form.module.css';

interface GroupFormProps {
  readonly draft: GroupDraft;
  readonly controls: GroupControls;
  readonly children: SolidElement;
  readonly onChange: (change: Partial<GroupDraft>) => void;
}

const PAGES = [
  { value: 'details', title: 'Details' },
  { value: 'badge', title: 'Badge' },
  { value: 'colors', title: 'Colours' },
] as const;

export const GroupForm = (props: GroupFormProps) => {
  const badgeKit = createMemo(() => props.controls.loadBadgeKit());
  const [page, setPage] = createSignal<(typeof PAGES)[number]['value']>('details');
  return (
    <div class={styles['form']}>
      <GroupBanner badgeKit={badgeKit()} draft={props.draft} loadBadgeImage={props.controls.loadBadgeImage} />
      <TabBar tabs={PAGES} chosen={page()} onChoose={setPage} />
      <div class={styles['fields']}>
        <Switch>
          <Match when={page() === 'details'}>
            <GroupIdentityFields draft={props.draft} onChange={props.onChange} />
            {props.children}
          </Match>
          <Match when={page() === 'badge'}>
            <BadgeEditor
              badgeKit={badgeKit()}
              pieces={props.draft.badgePieces}
              loadBadgeImage={props.controls.loadBadgeImage}
              onChange={(badgePieces) => props.onChange({ badgePieces })}
            />
          </Match>
          <Match when={page() === 'colors'}>
            <GroupColorFields badgeKit={badgeKit()} draft={props.draft} onChange={props.onChange} />
          </Match>
        </Switch>
      </div>
    </div>
  );
};
