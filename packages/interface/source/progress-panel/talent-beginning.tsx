import type { Player, TalentTrackName } from '@volt/world';
import { Loading, Show, useContext } from 'solid-js';
import { followSource } from '../follow-source.ts';
import { LookButton } from '../look-button/look-button.tsx';
import { PainterProvider } from '../painters.ts';
import { readPlainText } from '../read-plain-text.ts';
import { TurnedFigureImage } from '../turned-figure-image/turned-figure-image.tsx';
import { useWindowTexts } from '../window-texts.tsx';
import styles from './talent-beginning.module.css';

interface TalentBeginningProps {
  readonly trackName: TalentTrackName;
  readonly player: Player;
  readonly onShowCitizenship: () => void;
}

const AVATAR_DIRECTION = 2;

export const TalentBeginning = (props: TalentBeginningProps) => {
  const { loadTurnedFigure } = useContext(PainterProvider);
  const text = useWindowTexts();
  const figure = followSource(props.player, ({ details }) => details?.figure);
  return (
    <li class={styles['beginning']}>
      <Show
        when={props.trackName === 'helper'}
        fallback={
          <>
            <h3 class={styles['title']}>{text('talent.track.citizenship.begin.title')}</h3>
            <p class={styles['words']}>{readPlainText(text('talent.track.citizenship.begin.description'))}</p>
            <span class={styles['label']}>{text('talent.track.citizenship.begin.register')}</span>
            <span class={styles['figure']}>
              <Loading>
                <Show when={figure()}>
                  {(ownFigure) => (
                    <TurnedFigureImage
                      figure={ownFigure()}
                      direction={AVATAR_DIRECTION}
                      loadTurnedFigure={loadTurnedFigure}
                    />
                  )}
                </Show>
              </Loading>
            </span>
          </>
        }
      >
        <h3 class={styles['title']}>{text('talent.track.helper.guide.begin.title')}</h3>
        <p class={styles['words']}>{readPlainText(text('talent.track.helper.guide.begin.description'))}</p>
        <span class={styles['label']} data-is-citizen="">
          {text('talent.track.helper.begin.citizenship')}
        </span>
        <span class={styles['passport']} />
        <span class={styles['button']}>
          <LookButton look="etched-bright" onPress={props.onShowCitizenship}>
            {text('talent.track.citizenship.button')}
          </LookButton>
        </span>
      </Show>
    </li>
  );
};
