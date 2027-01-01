import type { CataloguePage, OwnGroup } from '@volt/world';
import { chooseGroup, FORUM_LAYOUT } from './choose-group.ts';
import { ForumPage } from './forum-page.tsx';
import { OfferBrowser } from './offer-browser.tsx';
import type { HotelControls } from '../hotel-controls.ts';

export const GROUP_OFFER_LAYOUTS = new Set(['guild_custom_furni', FORUM_LAYOUT]);

interface GroupOfferBrowserProps {
  readonly page: CataloguePage;
  readonly controls: HotelControls;
}

export const GroupOfferBrowser = (props: GroupOfferBrowserProps) => {
  const canBuyFor = ({ hasForum, isOwner }: OwnGroup): boolean =>
    props.page.layout !== FORUM_LAYOUT || hasForum || isOwner;
  const groupChoice = chooseGroup(props.controls.groups, canBuyFor);
  return props.page.layout === FORUM_LAYOUT ? (
    <ForumPage page={props.page} controls={props.controls} groupChoice={groupChoice} />
  ) : (
    <OfferBrowser page={props.page} controls={props.controls} groupChoice={groupChoice} />
  );
};
