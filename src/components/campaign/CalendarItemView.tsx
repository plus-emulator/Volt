import { GetRoomEngine, GetSessionDataManager } from '@volt/renderer';
import { FC, useEffect, useState } from 'react';
import { CalendarItemState, GetConfigurationValue, ICalendarItem } from '../../api';
import dayActivated from '../../assets/images/campaign/day_generic_activated.png';
import dayBackground from '../../assets/images/campaign/day_generic_bg.png';
import dayButton from '../../assets/images/campaign/day_generic_button.png';
import lockIcon from '../../assets/images/campaign/generic_lock.png';
import openedBackground from '../../assets/images/campaign/opened.png';

interface CalendarItemViewProps {
    day: number;
    state: number;
    selected: boolean;
    product?: ICalendarItem;
    onClick: (day: number) => void;
}

const WIGGLE_INTERVAL = 80;
const WIGGLE_HEIGHT = 10;
const WIGGLE_SPEED = 40;
const WIGGLE_BOUNCES = 7;

// AIR CalendarItemWiggle: the window jumps up and bounces with a shrinking height. Window y is an int, so each step truncates.
const useWiggle = (trigger: unknown, enabled: boolean) => {
    const [offset, setOffset] = useState(0);

    useEffect(() => {
        if (!enabled) return;

        let y = -WIGGLE_HEIGHT;
        let direction = 1;
        let bounces = 0;

        setOffset(y);

        const timer = window.setInterval(() => {
            const height = WIGGLE_HEIGHT * ((WIGGLE_BOUNCES - bounces) / WIGGLE_BOUNCES);
            const step = Math.max(2, Math.sin(Math.abs(y) / height) * WIGGLE_SPEED) * direction;

            y = Math.trunc(y + step);

            if (direction > 0) {
                if (y > 0) {
                    direction = -1;
                    y = 0;
                    bounces++;
                }
            } else if (y <= -height) {
                direction = 1;
                y = Math.trunc(-height);
                bounces++;
            }

            if (bounces >= WIGGLE_BOUNCES) {
                window.clearInterval(timer);
                y = 0;
            }

            setOffset(y);
        }, WIGGLE_INTERVAL);

        return () => {
            window.clearInterval(timer);
            setOffset(0);
        };
    }, [trigger, enabled]);

    return offset;
};

const getFurnitureIcon = (className: string) => {
    const floorItem = GetSessionDataManager().getFloorItemDataByName(className);

    if (floorItem) return GetRoomEngine().getFurnitureFloorIconUrl(floorItem.id);

    const wallItem = GetSessionDataManager().getWallItemDataByName(className);

    return wallItem ? GetRoomEngine().getFurnitureWallIconUrl(wallItem.id) : null;
};

const getProductImage = (product: ICalendarItem) => {
    if (!product) return null;

    if (product.customImage) return GetConfigurationValue<string>('image.library.url') + product.customImage;

    return product.furnitureClassName ? getFurnitureIcon(product.furnitureClassName) : null;
};

export const CalendarItemView: FC<CalendarItemViewProps> = ({ day, state, selected, product = null, onClick }) => {
    const isUnlocked = state === CalendarItemState.STATE_UNLOCKED;
    const isLocked = state === CalendarItemState.STATE_LOCKED_EXPIRED || state === CalendarItemState.STATE_LOCKED_FUTURE;
    const productImage = getProductImage(product);
    const backgroundOffset = useWiggle(selected, selected && state === CalendarItemState.STATE_LOCKED_AVAILABLE);
    const iconOffset = useWiggle(productImage, !!productImage);

    return (
        <div className="volt-calendar-day" style={{ backgroundImage: `url(${dayBackground})` }}>
            <div className="volt-calendar-present" onMouseDown={() => onClick(day)}>
                <div
                    className="volt-calendar-bitmap"
                    style={{ top: backgroundOffset, backgroundImage: `url(${isUnlocked || productImage ? dayActivated : dayButton})` }}
                />
                {(isUnlocked || productImage) && <div className="volt-calendar-bitmap" style={{ backgroundImage: `url(${openedBackground})` }} />}
                {productImage && <div className="volt-calendar-bitmap" style={{ top: iconOffset - 6, backgroundImage: `url(${productImage})` }} />}
            </div>
            {isLocked && <div className="volt-calendar-lock" style={{ backgroundImage: `url(${lockIcon})` }} />}
        </div>
    );
};
