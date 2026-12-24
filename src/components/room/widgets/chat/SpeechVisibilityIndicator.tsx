import { FC } from 'react';
import { isSpeechIndicatorColor } from '../../../../api';
import indicators from '../../../../assets/images/chat/speech-visibility-indicator.png';

const SIZE = 9;

/** The dot on a message that only some users can see. The image holds one dot per colour. */
export const SpeechVisibilityIndicator: FC<{ color?: number; inline?: boolean }> = ({ color = -1, inline = false }) =>
    isSpeechIndicatorColor(color) ? (
        <span
            aria-hidden="true"
            style={{
                ...(inline ? { display: 'inline-block', marginRight: 4 } : { position: 'absolute', left: -3, top: -2, zIndex: 2 }),
                width: SIZE,
                height: SIZE,
                backgroundImage: `url(${indicators})`,
                backgroundPosition: `${-SIZE * color}px 0`,
                imageRendering: 'pixelated',
                pointerEvents: 'none'
            }}
        />
    ) : null;
