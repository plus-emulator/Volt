import { type Element as SolidElement, Show } from 'solid-js';
import { ArtIcon } from '../art-icon/art-icon.tsx';
import { LinkButton } from '../link-button/link-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import type { HelpStartProps } from './help-start.tsx';
import styles from './safety-panel.module.css';

const HelpLink = (props: { readonly children: SolidElement }) => (
  <li>
    <ArtIcon name="help-link" title="" />
    {props.children}
  </li>
);

export const HelpLinks = (props: HelpStartProps) => {
  const readText = useWindowTexts();
  return (
    <ul class={styles['links']}>
      <Show when={props.faqUrl}>
        {(address) => (
          <HelpLink>
            <a href={address()} target="_blank" rel="noreferrer">
              {readText('help.main.faq.link.text')}
            </a>
          </HelpLink>
        )}
      </Show>
      <HelpLink>
        <LinkButton onPress={() => props.onChoose('blocked')}>Blocked players</LinkButton>
      </HelpLink>
      <HelpLink>
        <LinkButton onPress={() => props.onOpen('own-reports')}>{readText('help.main.my.reports.status')}</LinkButton>
      </HelpLink>
      <HelpLink>
        <LinkButton onPress={() => props.onOpen('own-sanctions')}>
          {readText('help.main.my.sanction.status')}
        </LinkButton>
      </HelpLink>
      <HelpLink>
        <LinkButton onPress={() => props.onOpen('licenses')}>{readText('memenu.settings.other.licenses')}</LinkButton>
      </HelpLink>
    </ul>
  );
};
