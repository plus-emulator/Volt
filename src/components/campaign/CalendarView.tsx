import { GetSessionDataManager } from '@volt/renderer';
import { FC, useEffect, useRef, useState } from 'react';
import { CalendarItemState, IsTouchLayout, useVoltLayout, ICalendarItem, LocalizeText } from '../../api';
import { Permission } from '../../api/permissions';
import backIcon from '../../assets/images/campaign/back.png';
import forwardIcon from '../../assets/images/campaign/forward.png';
import adventIcon from '../../assets/images/campaign/icon_advent.png';
import { VoltCardHeaderView, VoltCardView } from '../../common';
import { AirSkinButton } from '../../common/air/AirSkinButton';
import { NativeText } from '../../common/native-text/NativeText';
import { useHasPermission } from '../../hooks';
import '../../css/campaign/CalendarView.css';
import { CalendarItemView } from './CalendarItemView';

interface CalendarViewProps {
    onClose(): void;
    openPackage(id: number, asStaff: boolean): void;
    receivedProducts: Map<number, ICalendarItem>;
    currentDay: number;
    numDays: number;
    openedDays: number[];
    missedDays: number[];
}

// Sizes from the AIR campaign_calendar layout.
const ITEM_WIDTH = 202;
const ITEM_GAP = 4;
const ARROW_MARGIN = 4;
const ARROW_WIDTH = 33;
const STAGE_MARGIN = 150;
const BACKGROUND_COLOR = 0x0e0f1f;

const itemListWidth = (count: number) => count * ITEM_WIDTH + Math.max(0, count - 1) * ITEM_GAP;

const getScrollerWidth = () => IsTouchLayout() ? Math.min(window.innerWidth - 16, 820) : itemListWidth(Math.max(1, Math.floor((window.innerWidth - STAGE_MARGIN) / (ITEM_WIDTH + ITEM_GAP))));

const STATE_MESSAGES: Record<number, string> = {
    [CalendarItemState.STATE_UNLOCKED]: 'campaign.calendar.info.unlocked',
    [CalendarItemState.STATE_LOCKED_AVAILABLE]: 'campaign.calendar.info.available.desktop',
    [CalendarItemState.STATE_LOCKED_EXPIRED]: 'campaign.calendar.info.expired',
    [CalendarItemState.STATE_LOCKED_FUTURE]: 'campaign.calendar.info.future'
};

export const CalendarView: FC<CalendarViewProps> = ({ onClose, openPackage, receivedProducts, currentDay, numDays, openedDays, missedDays }) => {
    const touch = IsTouchLayout(useVoltLayout());
    const [selectedDay, setSelectedDay] = useState(currentDay);
    const [scrollerWidth, setScrollerWidth] = useState(getScrollerWidth);
    const [receivedDay, setReceivedDay] = useState(-1);
    const knownProducts = useRef(receivedProducts);
    const isModerator = useHasPermission(Permission.CampaignCalendarForce);

    useEffect(() => {
        const onResize = () => setScrollerWidth(getScrollerWidth());

        window.addEventListener('resize', onResize);

        return () => window.removeEventListener('resize', onResize);
    }, []);

    useEffect(() => {
        const newDay = [...receivedProducts.keys()].find((day) => !knownProducts.current.has(day));

        knownProducts.current = receivedProducts;

        if (newDay !== undefined) setReceivedDay(newDay);
    }, [receivedProducts]);

    const getDayState = (day: number) => {
        if (openedDays.includes(day)) return CalendarItemState.STATE_UNLOCKED;

        if (day > currentDay) return CalendarItemState.STATE_LOCKED_FUTURE;

        return missedDays.includes(day) ? CalendarItemState.STATE_LOCKED_EXPIRED : CalendarItemState.STATE_LOCKED_AVAILABLE;
    };

    const selectDay = (day: number) => {
        if (day < 0 || day >= numDays) return;

        setSelectedDay(day);
        setReceivedDay(-1);
    };

    const onClickDay = (day: number) => {
        if (day !== selectedDay) return selectDay(day);

        openPackage(day, false);
    };

    const selectedState = getDayState(selectedDay);
    const receivedProduct = receivedDay === selectedDay ? receivedProducts.get(receivedDay) : null;
    const heading = receivedProduct
        ? LocalizeText('campaign.calendar.heading.product.received')
        : LocalizeText('campaign.calendar.heading.day', ['number'], [(selectedDay + 1).toString()]);
    const body = receivedProduct
        ? (GetSessionDataManager().getProductData(receivedProduct.productName)?.name ?? receivedProduct.productName)
        : LocalizeText(STATE_MESSAGES[selectedState]);

    // AIR centres the selected day; its offset sums the gaps before it minus one, which keeps the client's 4px lean.
    const maxScroll = Math.max(0, itemListWidth(numDays) - scrollerWidth);
    const scroll = Math.min(maxScroll, Math.max(0, itemListWidth(selectedDay) - (scrollerWidth - ITEM_WIDTH) * 0.5));
    const leftShadeWidth = Math.max(1, itemListWidth(selectedDay) - scroll);
    const rightShadeWidth = Math.max(1, scrollerWidth - (leftShadeWidth + ITEM_WIDTH + ITEM_GAP));

    return (
        <VoltCardView
            className="volt-campaign-calendar"
            touchPresentation="dialog"
            frameStyle={3}
            isResizable={false}
            nativeShadow
            style={{ width: scrollerWidth }}
            uniqueKey="campaign-calendar"
        >
            <VoltCardHeaderView headerText="" onCloseClick={onClose} />
            <div className="volt-campaign-calendar-content">
                <div className="volt-calendar-spinner">
                    <div className="volt-calendar-itemlist" style={{ transform: `translateX(${-scroll}px)` }}>
                        {Array.from({ length: numDays }, (_, day) => (
                            <CalendarItemView
                                key={day}
                                day={day}
                                product={receivedProducts.get(day) ?? null}
                                selected={day === selectedDay}
                                state={getDayState(day)}
                                onClick={onClickDay}
                            />
                        ))}
                    </div>
                    <div className="volt-calendar-shade is-left" style={{ width: leftShadeWidth }} />
                    <div className="volt-calendar-shade is-right" style={{ width: rightShadeWidth }} />
                </div>
                <div className="volt-calendar-icon" style={{ backgroundImage: `url(${adventIcon})` }} />
                <div className="volt-calendar-info">
                    <NativeText
                        transparent
                        background={BACKGROUND_COLOR}
                        maxWidth={touch ? scrollerWidth - 110 : 500}
                        overrides={{ size: 20, color: 0x7ecaed }}
                        text={heading}
                        textStyle="ubuntu_condensed_title"
                    />
                    <NativeText transparent background={BACKGROUND_COLOR} maxWidth={touch ? scrollerWidth - 110 : 500} overrides={{ color: 0xffffff }} text={body} textStyle="u_regular" />
                </div>
                <button
                    aria-label="Back"
                    className="volt-calendar-arrow"
                    style={{ left: ARROW_MARGIN, backgroundImage: `url(${backIcon})` }}
                    type="button"
                    onClick={() => selectDay(selectedDay - 1)}
                />
                <button
                    aria-label="Forward"
                    className="volt-calendar-arrow"
                    style={{ left: scrollerWidth - ARROW_MARGIN - ARROW_WIDTH, backgroundImage: `url(${forwardIcon})` }}
                    type="button"
                    onClick={() => selectDay(selectedDay + 1)}
                />
                {isModerator && (
                    <AirSkinButton
                        caption="FORCE OPEN"
                        className="volt-calendar-force-open"
                        disabled={selectedState === CalendarItemState.STATE_UNLOCKED}
                        height={30}
                        kind="green"
                        widthMax={120}
                        widthMin={120}
                        onClick={() => openPackage(selectedDay, true)}
                    />
                )}
            </div>
        </VoltCardView>
    );
};
