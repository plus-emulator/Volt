import { Portal } from '@solidjs/web';
import type { Quest } from '@volt/world';
import { createMemo, Show } from 'solid-js';
import type { HotelControls } from '../hotel-controls.ts';
import { SHOP_LINK } from '../link-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import type { ProgressDescriber } from '../progress-controls.ts';
import { QuestEntry } from '../quest-entry/quest-entry.tsx';
import type { WindowTextKey } from '../window-text-keys/window-text-keys.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { describeQuest } from './describe-quest.ts';
import styles from './quest-details.module.css';

interface QuestDetailsProps {
  readonly quest: Quest;
  readonly describe: ProgressDescriber;
  readonly controls: Pick<HotelControls, 'links' | 'locateImage' | 'progress'>;
  readonly onClose: () => void;
}

const DETAILS_RULES: WindowRules = { size: [493, 'auto'], place: 'center', margins: [44, 11, 12] };
const SHOP_ACTIONS: ReadonlySet<string> = new Set([
  'PLACE_ITEM',
  'PLACE_FLOOR',
  'PLACE_WALLPAPER',
  'PET_DRINK',
  'PET_EAT',
]);

interface QuestLink {
  readonly titleKey: WindowTextKey;
  readonly address: string;
}

const findQuestLink = (quest: Quest, describe: ProgressDescriber): QuestLink | undefined => {
  if (SHOP_ACTIONS.has(quest.actionName)) return { titleKey: 'quests.list.opencatalog', address: SHOP_LINK };
  const categoryTag = describe(`quests.${quest.category}`).searchTag;
  const searchTag = describeQuest(describe, quest).searchTag || categoryTag;
  return categoryTag ? { titleKey: 'quests.list.opennavigator', address: `navigator/tag/${searchTag}` } : undefined;
};

export const QuestDetails = (props: QuestDetailsProps) => {
  const text = useWindowTexts();
  const link = createMemo(() => findQuestLink(props.quest, props.describe));
  return (
    <Portal>
      <Panel title={text('quests.details.caption')} rules={DETAILS_RULES} onClose={props.onClose}>
        <QuestEntry
          categoryName={props.quest.category}
          quest={props.quest}
          describe={props.describe}
          controls={props.controls}
          details={
            <>
              <p class={styles['hint']}>{describeQuest(props.describe, props.quest).hint}</p>
              <Show when={link()}>
                {(shown) => (
                  <span class={styles['link']}>
                    <LinkButton onPress={() => props.controls.links.follow(shown().address)}>
                      {text(shown().titleKey)}
                    </LinkButton>
                  </span>
                )}
              </Show>
            </>
          }
        />
      </Panel>
    </Portal>
  );
};
