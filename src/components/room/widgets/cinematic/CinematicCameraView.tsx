import { CinematicCameraSkipComposer } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { LocalizeText, SendMessageComposer } from '../../../../api';
import indicatorFrames from '../../../../assets/images/cinematic/camera-indicator.png';
import skipIcon from '../../../../assets/images/cinematic/camera-skip.png';
import { NativeText } from '../../../../common/native-text/NativeText';
import { useCinematicCameraState, useCinematicLetterbox, useRoom, useWiredToolsState } from '../../../../hooks';
import { CinematicSpeechView } from './CinematicSpeechView';

const BAR_SHARE = 0.12;
const FRAME_COUNT = 8;
const FRAME_WIDTH = 32;
const FRAME_HEIGHT = 26;
const FRAME_MS = 150;
const SKIP_HEIGHT = 23;
const TEXT_HEIGHT = 18;

const useViewSize = () => {
    const [size, setSize] = useState(() => ({ width: globalThis.innerWidth, height: globalThis.innerHeight }));

    useEffect(() => {
        const onResize = () => setSize({ width: globalThis.innerWidth, height: globalThis.innerHeight });

        globalThis.addEventListener('resize', onResize);

        return () => globalThis.removeEventListener('resize', onResize);
    }, []);

    return size;
};

const useIndicatorFrame = (running: boolean) => {
    const [frame, setFrame] = useState(0);

    useEffect(() => {
        if (!running) return;

        const timer = globalThis.setInterval(() => setFrame((value) => (value + 1) % FRAME_COUNT), FRAME_MS);

        return () => {
            globalThis.clearInterval(timer);
            setFrame(0);
        };
    }, [running]);

    return frame;
};

/** The letterbox bars, the "WIRED CAMERA" indicator and the Skip button of a room camera held by Wired, and its speech cards. */
export const CinematicCameraView: FC<{}> = () => {
    const { roomSession = null } = useRoom();
    const state = useCinematicCameraState();
    const letterbox = useCinematicLetterbox();
    const { roomSettings = null, accountPreferences = null } = useWiredToolsState();
    const { width, height } = useViewSize();
    const frame = useIndicatorFrame(letterbox > 0);
    const [skipWidth, setSkipWidth] = useState(80);

    const bar = height * BAR_SHARE * letterbox;
    const barHeight = Math.round(bar);
    const canModify = !!roomSettings?.canModify && roomSettings.roomId === roomSession?.roomId;
    const skipAllowed = !!state?.controlled && (state.allowSkip || (canModify && !accountPreferences?.playTestMode));

    return (
        <>
            {letterbox > 0 && (
                <div className="volt-cinematic">
                    <div className="volt-cinematic__bar volt-cinematic__bar--top" style={{ height: barHeight }} />
                    <div className="volt-cinematic__bar volt-cinematic__bar--bottom" style={{ height: barHeight }} />
                    <div
                        className="volt-cinematic__indicator-icon"
                        style={{
                            top: Math.max(1, Math.round(bar / 2 - FRAME_HEIGHT / 2)),
                            opacity: letterbox,
                            backgroundImage: `url(${indicatorFrames})`,
                            backgroundPosition: `-${frame * FRAME_WIDTH}px 0`
                        }}
                    />
                    <div className="volt-cinematic__indicator" style={{ top: Math.max(1, Math.round(bar / 2 - TEXT_HEIGHT / 2)), opacity: letterbox }}>
                        <NativeText
                            transparent
                            background={0x000000}
                            width={135}
                            overrides={{ color: 0xffffff }}
                            text={LocalizeText('wired.cinematic.indicator')}
                            textStyle="bold"
                        />
                    </div>
                    {skipAllowed && (
                        <button
                            type="button"
                            className="volt-cinematic__skip"
                            ref={(element) => {
                                if (element && element.offsetWidth && element.offsetWidth !== skipWidth) setSkipWidth(element.offsetWidth);
                            }}
                            style={{
                                left: Math.round((width - skipWidth) / 2),
                                top: Math.max(0, Math.round((bar - SKIP_HEIGHT) / 2)),
                                opacity: letterbox
                            }}
                            onClick={() => SendMessageComposer(new CinematicCameraSkipComposer())}
                        >
                            <img alt="" draggable={false} src={skipIcon} />
                            {/* The renderer underlines ADVANCED text only, so this pixel font gets its underline from CSS. */}
                            <span className="volt-cinematic__skip-text">
                                <NativeText
                                    transparent
                                    background={0x000000}
                                    overrides={{ color: 0xffffff }}
                                    text={LocalizeText('wired.cinematic.skip')}
                                    textStyle="bold"
                                />
                            </span>
                        </button>
                    )}
                </div>
            )}
            {!!roomSession && <CinematicSpeechView key={roomSession.roomId} roomId={roomSession.roomId} barHeight={barHeight} />}
        </>
    );
};
