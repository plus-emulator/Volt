import { Portal } from '@solidjs/web';
import type { ClubOffer } from '@volt/world';
import type { CatalogueControls } from '../catalogue-controls.ts';
import type { OngoingPurchase } from '../catalogue-panel/create-purchase.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { Panel } from '../panel/panel.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { PriceTag } from '../price-tag/price-tag.tsx';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './club-question.module.css';

interface MembershipQuestionProps {
  readonly offer: ClubOffer;
  readonly isExtension: boolean;
  readonly purchase: OngoingPurchase;
  readonly locateImage: CatalogueControls['locateImage'];
  readonly onHelp: (() => void) | undefined;
  readonly onConfirm: () => void;
}

const MEMBERSHIP_RULES: WindowRules = { size: [369, 'auto'], place: 'center' };

const MembershipTerms = (props: Pick<MembershipQuestionProps, 'offer' | 'isExtension' | 'locateImage'>) => {
  const readText = useWindowTexts();
  const describeOffer = (): string => {
    const { extraDays, months } = props.offer;
    if (months > 0) {
      return readText(
        props.isExtension ? 'catalog.vip.buy.confirm.extension.months' : 'catalog.vip.buy.confirm.subscription.months',
        { num_months: months },
      );
    }
    return readText(
      props.isExtension ? 'catalog.vip.buy.confirm.extension.days' : 'catalog.vip.buy.confirm.subscription.days',
      { num_days: extraDays },
    );
  };
  const describeEnd = (): string => {
    const { endsOn } = props.offer;
    return readText('catalog.vip.buy.confirm.end_date', {
      day: endsOn.getDate(),
      month: endsOn.getMonth() + 1,
      year: endsOn.getFullYear(),
    });
  };
  return (
    <div class={styles['terms']}>
      <strong>{describeOffer()}</strong>
      <span>{describeEnd()}</span>
      <span class={styles['cost']}>
        {readText('catalog.purchase.confirmation.dialog.cost')}
        <PriceTag price={props.offer} locateImage={props.locateImage} />
      </span>
    </div>
  );
};

export const MembershipQuestion = (props: MembershipQuestionProps) => {
  const readText = useWindowTexts();
  const isWaiting = () => props.purchase.stage() === 'waiting';
  const close = (): void => {
    if (!isWaiting()) props.purchase.cancel();
  };
  return (
    <Portal>
      <Panel
        title={readText('catalog.club.buy.confirm')}
        rules={MEMBERSHIP_RULES}
        onHelp={props.onHelp}
        onClose={close}
      >
        <div class={styles['membership']}>
          <MembershipTerms offer={props.offer} isExtension={props.isExtension} locateImage={props.locateImage} />
          <div class={styles['commands']}>
            <PushButton isDisabled={isWaiting()} onPress={close}>
              {readText('generic.cancel')}
            </PushButton>
            <LookButton look="thick" isMainAction isDisabled={isWaiting()} onPress={props.onConfirm}>
              {readText('catalog.club.buy.subscribe')}
            </LookButton>
          </div>
        </div>
      </Panel>
    </Portal>
  );
};
