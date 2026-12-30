import { For } from 'solid-js';
import { HelpBubble } from '../help-bubble/help-bubble.tsx';
import type { LinkControls } from '../link-controls.ts';
import { StyledText } from '../styled-text/styled-text.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './chest-footer.module.css';

const SUBJECTS = [
  {
    name: 'lock',
    rules: [
      'wiredchests.lock_info.rule_1',
      'wiredchests.lock_info.rule_2',
      'wiredchests.lock_info.rule_3',
      'wiredchests.lock_info.rule_4',
      'wiredchests.lock_info.rule_5',
      'wiredchests.lock_info.rule_6',
      'wiredchests.lock_info.rule_7',
    ],
  },
  {
    name: 'capacity',
    rules: [
      'wiredchests.capacity_info.rule_1',
      'wiredchests.capacity_info.rule_2',
      'wiredchests.capacity_info.rule_3',
      'wiredchests.capacity_info.rule_4',
    ],
  },
] as const;

const WIRED_MENU_LINK = /^(?:event:)?wiredmenu\//;

interface ChestGuideProps {
  readonly links: LinkControls;
}

export const ChestGuide = (props: ChestGuideProps) => {
  const readText = useWindowTexts();
  const follow = (link: string): void => {
    if (WIRED_MENU_LINK.test(link)) props.links.follow(link);
  };
  return (
    <HelpBubble label={readText('wiredchests.lock_info.title')}>
      <div class={styles['rules']}>
        <For each={SUBJECTS}>
          {({ name, rules }) => (
            <>
              <h4>{readText(`wiredchests.${name}_info.title`)}</h4>
              <p>{readText(`wiredchests.${name}_info.desc`)}</p>
              <For each={rules}>
                {(rule) => (
                  <p>
                    <StyledText name={rule} onFollow={follow} />
                  </p>
                )}
              </For>
            </>
          )}
        </For>
      </div>
    </HelpBubble>
  );
};
