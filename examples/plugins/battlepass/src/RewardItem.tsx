import { type ReactNode, type SyntheticEvent, useLayoutEffect, useRef, useState } from 'react';
import { BadgeImage } from 'volt-plugin-sdk';
import type { VoltPluginApi } from 'volt-plugin-sdk';
import { TickMark } from './Icons';
import { CURRENCY_TYPES, type Reward } from './pass';

interface Size {
    width: number;
    height: number;
}

const even = (size: number) => size + (size % 2);

/**
 * A box of even width and height around a picture, so a centred picture starts on a whole pixel and stays sharp. A picture
 * knows its size only after it is loaded, so the box follows it.
 */
const EvenBox = ({ children }: { children: ReactNode }) => {
    const box = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const element = box.current;
        const picture = element?.firstElementChild;

        if (!element || !(picture instanceof HTMLElement)) return;

        const fit = () => {
            element.style.width = `${even(picture.offsetWidth)}px`;
            element.style.height = `${even(picture.offsetHeight)}px`;
        };
        const observer = new ResizeObserver(fit);

        fit();
        observer.observe(picture);

        return () => observer.disconnect();
    }, []);

    return (
        <div className="battlepass-pixel-box" ref={box}>
            {children}
        </div>
    );
};

/** The largest size of a badge of the hotel. */
const BADGE = 40;
const LARGEST_FACTOR = 3;

/** How many times a pixel picture fits into the room. Pixel art stays sharp only at a whole factor. */
const wholeFactor = (picture: Size, room: Size | null) =>
    room ? Math.max(1, Math.min(LARGEST_FACTOR, Math.floor(room.width / picture.width), Math.floor(room.height / picture.height))) : 1;

/** The inner size of an element. It follows the element, so a card of another size gets a picture of another size. */
const useRoom = () => {
    const ref = useRef<HTMLDivElement>(null);
    const [room, setRoom] = useState<Size | null>(null);

    useLayoutEffect(() => {
        const element = ref.current;

        if (!element) return;

        const measure = () => setRoom((before) => (before?.width === element.clientWidth && before.height === element.clientHeight ? before : { width: element.clientWidth, height: element.clientHeight }));
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(element);

        return () => observer.disconnect();
    }, []);

    return [ref, room] as const;
};

/**
 * How a name fits under its picture: `whole` in two lines, `smaller` in three lines of a smaller size, `cut` not even then.
 * A cut name keeps two lines with an ellipsis and shows in full over the card while the card is hovered, has the keyboard
 * focus or a finger rests on it.
 */
type LabelFit = 'whole' | 'smaller' | 'cut';
const LABEL_FITS: LabelFit[] = ['whole', 'smaller', 'cut'];

const useLabelFit = (text: string) => {
    const ref = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState<LabelFit>('whole');

    useLayoutEffect(() => {
        const element = ref.current;

        if (!element) return;

        let isGone = false;
        const measure = () => {
            if (isGone) return;

            const found = LABEL_FITS.find((step) => {
                element.dataset.fit = step;

                return step === 'cut' || element.scrollHeight <= element.clientHeight + 1;
            }) as LabelFit;

            setFit(found);
        };
        const observer = new ResizeObserver(measure);

        measure();
        observer.observe(element);
        document.fonts?.ready.then(measure);

        return () => {
            isGone = true;
            observer.disconnect();
        };
    }, [text]);

    return [ref, fit] as const;
};

/**
 * A picture of the game data. Without `room` it is drawn 1:1, with `room` at the largest whole factor that fits. The size
 * belongs to one address, so a new address starts fresh.
 */
export const PixelPicture = ({ src, room = null }: { src: string; room?: Size | null }) => {
    const [loaded, setLoaded] = useState<({ src: string } & Size) | null>(null);
    const size = loaded?.src === src ? loaded : null;
    const factor = size ? wholeFactor(size, room) : 1;
    const onLoad = (event: SyntheticEvent<HTMLImageElement>) => setLoaded({ src, width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight });

    if (!src) return null;

    return (
        <EvenBox>
            <img src={src} alt="" draggable={false} onLoad={onLoad} style={size ? { width: size.width * factor, height: size.height * factor } : { visibility: 'hidden' }} />
        </EvenBox>
    );
};

/** The name of a reward with its amount, from the game data of the hotel. */
export const rewardName = (volt: VoltPluginApi, reward: Reward) => {
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();

    if (currency !== undefined) return volt.text('battlepass.reward.currency', { amount, name: volt.gameData.currency(currency).name });
    if (reward.kind === 'Badge') return volt.gameData.badge(reward.badge).name || reward.badge;

    const name = volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.name || volt.text('battlepass.reward.unknown_furni');

    return reward.amount > 1 ? volt.text('battlepass.reward.furni', { amount, name }) : name;
};

/**
 * The picture of a reward, as large as its card allows, and its amount or name. `small` is a reward that shares its card with
 * others. A claimed reward shows a tick on its picture.
 */
export const RewardItem = ({ volt, reward, small, claimed }: { volt: VoltPluginApi; reward: Reward; small?: boolean; claimed?: boolean }) => {
    const [pictureRef, room] = useRoom();
    const currency = CURRENCY_TYPES[reward.kind];
    const amount = reward.amount.toLocaleString();
    const name = rewardName(volt, reward);
    let picture;
    let label: string;
    let isAmount = currency !== undefined;

    if (currency !== undefined) {
        picture = <PixelPicture src={volt.gameData.currency(currency).iconUrl} room={room} />;
        label = amount;
    } else if (reward.kind === 'Badge') {
        picture = (
            <EvenBox>
                <BadgeImage code={reward.badge} scale={wholeFactor({ width: BADGE, height: BADGE }, room)} />
            </EvenBox>
        );
        label = volt.text('battlepass.reward.badge');
    } else {
        picture = <PixelPicture src={volt.gameData.furni(reward.furniClientId, reward.wallFurni ? 'wall' : 'floor')?.iconUrl ?? ''} room={room} />;
        label = name;
    }

    // Beside other rewards there is room for a number only, and a badge has none. The name is in the tooltip.
    if (small) {
        isAmount = reward.kind !== 'Badge';
        label = isAmount ? amount : '';
    }

    const [labelRef, fit] = useLabelFit(label);
    const [isHeld, setHeld] = useState(false);
    const release = () => setHeld(false);

    return (
        <div
            className="battlepass-reward"
            data-kind={reward.kind}
            data-small={small || undefined}
            data-held={isHeld || undefined}
            title={name}
            onPointerDown={(event) => setHeld(event.pointerType === 'touch')}
            onPointerUp={release}
            onPointerCancel={release}
            onPointerLeave={release}
        >
            <div className="battlepass-reward__picture" ref={pictureRef}>
                <div className="battlepass-reward__art">
                    {picture}
                    {claimed && (
                        <div className="battlepass-card__claimed">
                            <TickMark />
                        </div>
                    )}
                </div>
            </div>
            <div className="battlepass-reward__label" data-amount={isAmount || undefined} data-fit={fit} ref={labelRef}>
                {label}
            </div>
            {fit === 'cut' && (
                <div className="battlepass-reward__full" aria-hidden>
                    {label}
                </div>
            )}
        </div>
    );
};
