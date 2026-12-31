import { ArtIcon } from '../art-icon/art-icon.tsx';
import { HotelPicture } from '../hotel-picture/hotel-picture.tsx';
import type { WindowRules } from '../panel/window-rules.ts';
import { useWindowTexts } from '../window-texts.tsx';
import { Booklet, type BookletWindowProps } from './booklet.tsx';
import styles from './safety-booklet.module.css';

const PAGES = [0, 1, 2, 3, 4, 5, 6] as const;
const SAFETY_BOOKLET_RULES: WindowRules = { size: [500, 530], place: 'center', margins: [70, 1, 1] };

export const SafetyBooklet = (props: BookletWindowProps) => {
  const readText = useWindowTexts();
  const { locateImage } = props.controls;
  return (
    <Booklet
      {...props}
      title={readText('safety.booklet.frame.title')}
      subtitle={readText('safety.booklet.frame.subtitle')}
      rules={SAFETY_BOOKLET_RULES}
      pages={PAGES}
      quizCode="SafetyQuiz1"
      lastPage={{
        title: readText('safety.booklet.end.title'),
        text: readText('safety.booklet.end.content'),
        picturePath: 'safetyquiz/start_quiz.png',
      }}
      mark={(isAtEnd) => <HotelPicture url={locateImage(`safetyquiz/safety_${isAtEnd ? 'on' : 'off'}.png`)} />}
      note={
        <div class={styles['note']}>
          <ArtIcon name="help-information" title="" />
          <p>
            <b>{readText('safety.booklet.explanation.1')}</b>
            <br />
            {readText('safety.booklet.explanation.2')}
          </p>
        </div>
      }
    >
      {(page) => (
        <div class={styles['page']}>
          <div class={styles['picture']}>
            <HotelPicture url={locateImage(`safetyquiz/page_${page}.png`)} />
          </div>
          <section>
            <h3>{readText(`safety.booklet.page.${page}.title`)}</h3>
            <p>{readText(`safety.booklet.page.${page}.description`)}</p>
          </section>
        </div>
      )}
    </Booklet>
  );
};
