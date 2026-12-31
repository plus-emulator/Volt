import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { Booklet, type BookletWindowProps } from './booklet.tsx';
import styles from './habbo-way.module.css';

const PAGES = [0, 1, 2, 3, 4, 5] as const;
const SIDES = ['correct', 'wrong'] as const;
const HABBO_WAY_RULES: WindowRules = { size: [500, 470], place: 'center', margins: [70, 1, 1] };

export const HabboWay = (props: BookletWindowProps) => {
  const readText = useWindowTexts();
  return (
    <Booklet
      {...props}
      title={readText('habbo.way.frame.title')}
      subtitle={readText('habbo.way.frame.subtitle')}
      rules={HABBO_WAY_RULES}
      pages={PAGES}
      quizCode="HabboWay1"
      lastPage={{
        title: readText('habbo.way.end.title'),
        text: readText('habbo.way.end.content'),
        picturePath: 'habboway/quiz_title.png',
      }}
      mark={(isAtEnd) => <ArtIcon name={isAtEnd ? 'help-dove' : 'help-dove-off'} title="" />}
    >
      {(page) => (
        <div class={styles['page']}>
          <div class={styles['picture']}>
            <HotelPicture url={props.controls.locateImage(`habboway/page_${page}.png`)} />
          </div>
          {SIDES.map((side) => (
            <section class={styles['side']}>
              <h3>
                <ArtIcon name={`help-${side}`} title="" />
                {readText(`habbo.way.page.${page}.${side}.title`)}
              </h3>
              <p>{readText(`habbo.way.page.${page}.${side}.description`)}</p>
            </section>
          ))}
        </div>
      )}
    </Booklet>
  );
};
