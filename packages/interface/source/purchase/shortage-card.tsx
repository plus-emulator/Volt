import { Show } from 'solid-js';
import { ConfirmationCard } from '../confirmation-card/confirmation-card.tsx';
import type { LinkControls } from '../link-controls.ts';
import { PlainAlert } from '../plain-alert/plain-alert.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { Shortage } from './create-shortage.ts';

interface ShortageCardProps {
  readonly purchase: Shortage;
  readonly links?: LinkControls;
}

const FRONT_PAGE_LINK = 'catalog/open/front_page';

export const ShortageCard = (props: ShortageCardProps) => {
  const readText = useWindowTexts();
  const isCreditsMissing = () => props.purchase.shortCurrency() === 'credits';
  return (
    <Show when={props.purchase.shortCurrency()}>
      {(currencyname) => (
        <Show
          when={isCreditsMissing() && props.links}
          fallback={
            <PlainAlert
              title={
                isCreditsMissing()
                  ? readText('catalog.alert.notenough.title')
                  : readText('catalog.alert.notenough.activitypoints.title', { currencyname: currencyname() })
              }
              text={readText('catalog.alert.notenough.activitypoints.description', { currencyname: currencyname() })}
              onClose={props.purchase.dismissShortage}
            />
          }
        >
          {(links) => (
            <ConfirmationCard
              question={readText('catalog.alert.notenough.title')}
              consequence={readText('catalog.alert.notenough.credits.description')}
              confirmTitle={readText('generic.ok')}
              onConfirm={() => links().follow(FRONT_PAGE_LINK)}
              onClose={props.purchase.dismissShortage}
            />
          )}
        </Show>
      )}
    </Show>
  );
};
