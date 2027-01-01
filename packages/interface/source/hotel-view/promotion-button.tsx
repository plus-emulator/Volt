import { Match, onSettled, Switch } from 'solid-js';
import { followSource } from '../follow-source.ts';
import type { HotelControls } from '../hotel-controls.ts';
import { isWebAddress } from '../is-web-address.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { WebLink } from '../push-button/web-link.tsx';

const BADGE_LINK = 'badge/request/';

interface PromotionButtonProps {
  readonly link: string;
  readonly text: string;
  readonly controls: Pick<HotelControls, 'hotelNews' | 'links'>;
}

interface BadgeButtonProps {
  readonly requestCode: string;
  readonly text: string;
  readonly controls: Pick<HotelControls, 'hotelNews'>;
}

const BadgeButton = (props: BadgeButtonProps) => {
  const { hotelNews: news } = props.controls;
  const hasBadge = followSource(news.hotelNews, (source) => source.hasGivenBadge(props.requestCode));
  onSettled(() => news.commands.checkBadgeRequest(props.requestCode));
  return (
    <PushButton isDisabled={hasBadge() !== false} onPress={() => news.commands.requestBadge(props.requestCode)}>
      {props.text || 'Get the badge'}
    </PushButton>
  );
};

export const PromotionButton = (props: PromotionButtonProps) => {
  const text = () => props.text || 'Read more';
  const requestCode = () => (props.link.startsWith(BADGE_LINK) ? props.link.slice(BADGE_LINK.length) : undefined);
  return (
    <Switch fallback={<PushButton onPress={() => props.controls.links.follow(props.link)}>{text()}</PushButton>}>
      <Match when={requestCode()} keyed>
        {(code) => <BadgeButton requestCode={code} text={props.text} controls={props.controls} />}
      </Match>
      <Match when={isWebAddress(props.link)}>
        <WebLink address={props.link}>{text()}</WebLink>
      </Match>
    </Switch>
  );
};
