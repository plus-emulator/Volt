import type { CataloguePage } from '@volt/world';
import { Show } from 'solid-js';
import { PageText } from '../page-text/page-text.tsx';
import type { HotelControls } from '../hotel-controls.ts';
import { PushButton } from '../push-button/push-button.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './group-front-page.module.css';

interface GroupFrontPageProps {
  readonly page: CataloguePage;
  readonly controls: Pick<HotelControls, 'groups' | 'links' | 'locateImage'>;
}

export const GroupFrontPage = (props: GroupFrontPageProps) => {
  const readText = useWindowTexts();
  return (
    <article class={styles['page']}>
      <h4 class={styles['headline']}>
        <PageText markup={props.page.texts[2]} links={props.controls.links} />
      </h4>
      <p class={styles['description']}>
        <PageText markup={props.page.texts[1]} links={props.controls.links} />
      </p>
      <span class={styles['found']}>
        <PushButton onPress={props.controls.groups.commands.prepareFounding}>
          {readText('catalog.start.guild.purchase.button')}
        </PushButton>
      </span>
      <Show when={props.page.images[1]}>
        {(image) => (
          <img class={styles['teaser']} src={props.controls.locateImage(`catalogue/${image()}.gif`)} alt="" />
        )}
      </Show>
    </article>
  );
};
