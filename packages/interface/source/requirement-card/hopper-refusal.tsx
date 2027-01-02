import { CLUB_PAGE_LINK } from '../club-controls.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { LinkButton } from '../link-button/link-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import { Show } from 'solid-js';
import styles from './requirement-card.module.css';

interface HopperRefusalProps {
  readonly missing: keyof typeof REFUSALS;
  readonly controls: Pick<HotelControls, 'effects' | 'links'>;
  readonly onClose: () => void;
}

const REFUSAL_RULES: WindowRules = { size: [310, 149], place: 'center' };
const COSTUME_PAGE_LINK = 'catalog/open/costumes';
const OWNED_EFFECTS_LINK = 'inventory/open/effects';
const CLUB_BENEFITS_LINK = 'habboUI/open/hccenter';

const CLUB_WORDS = { header: 'viprequired.header', button: 'viprequired.buy.vip' } as const;

const REFUSALS = {
  costume: {
    header: 'costumehopper.costumerequired.header',
    title: 'costumehopper.costumerequired.title',
    text: 'costumehopper.costumerequired.bodytext',
    button: 'costumehopper.costumerequired.buy',
  },
  clubForHopper: {
    ...CLUB_WORDS,
    title: 'viphopper.viprequired.title',
    text: 'viphopper.viprequired.bodytext',
  },
  clubForGate: {
    ...CLUB_WORDS,
    title: 'gate.viprequired.title',
    text: 'gate.viprequired.bodytext',
  },
} as const;

export const HopperRefusal = (props: HopperRefusalProps) => {
  const readText = useWindowTexts();
  const words = () => REFUSALS[props.missing];
  const needsClub = () => props.missing !== 'costume';
  const follow = (link: string): void => {
    props.controls.links.follow(link);
    props.onClose();
  };
  const findRemedy = (): string => {
    if (needsClub()) return `catalog/open/${CLUB_PAGE_LINK}`;
    return props.controls.effects.effects.ownedById.size > 0 ? OWNED_EFFECTS_LINK : COSTUME_PAGE_LINK;
  };
  return (
    <Panel title={readText(words().header)} frame="illumina" rules={REFUSAL_RULES} onClose={props.onClose}>
      <div class={styles['hopper']}>
        <h3>{readText(words().title)}</h3>
        <p>{readText(words().text)}</p>
        <LookButton look="thick" isMainAction onPress={() => follow(findRemedy())}>
          {readText(words().button)}
        </LookButton>
        <Show when={needsClub()}>
          <LinkButton onPress={() => follow(CLUB_BENEFITS_LINK)}>{readText('viprequired.vip.benefits')}</LinkButton>
        </Show>
      </div>
    </Panel>
  );
};
