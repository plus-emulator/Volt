import type { CataloguePage } from '@volt/world';
import type { CatalogueControls } from '../catalogue-controls.ts';
import { chooseGroup } from './choose-group.ts';
import { OfferBrowser } from './offer-browser.tsx';

interface GroupOfferBrowserProps {
  readonly page: CataloguePage;
  readonly controls: CatalogueControls;
}

export const GroupOfferBrowser = (props: GroupOfferBrowserProps) => {
  const groupChoice = chooseGroup(props.controls.groups);
  return <OfferBrowser page={props.page} controls={props.controls} groupChoice={groupChoice} />;
};
