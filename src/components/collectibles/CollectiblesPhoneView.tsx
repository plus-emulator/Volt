import { CSSProperties, FC, ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { useThemeLookActive } from '../../plugins/useThemeLookActive';
import { LocalizeText } from '../../api';
import levelBackground from '../../assets/images/collectibles/collectables-level-bg.png';
import scoreBackground from '../../assets/images/collectibles/collectables-score-background.png';
import scoreBackgroundGradient from '../../assets/images/collectibles/collectables-score-background-gradient.png';
import scoreBackgroundRight from '../../assets/images/collectibles/collectables-score-background-right.png';
import scoreElement2 from '../../assets/images/collectibles/collectables-score-element2.png';
import emeraldIcon from '../../assets/images/collectibles/pursearea-mid-emerald-icon.png';
import { CollectiblesEmeraldCounter } from './CollectiblesEmeraldCounter';
import { at, HubLoadingView, SlotBorder, TintedBitmap } from './CollectiblesSkinView';

/** The phone layout stacks the hub in one column: the score header, a tab row and a scrolling tab body. */

export const PHONE_FILL: CSSProperties = { left: 0, top: 0, width: '100%', height: '100%' };
const FILL = PHONE_FILL;
const HIDDEN: CSSProperties = { display: 'none' };

/** A dropmenu or search field that fills its place in the phone column at a touch height. */
export const PHONE_CONTROL: CSSProperties = { position: 'relative', left: 'auto', top: 'auto', width: '100%', height: 34 };
export const PHONE_WIDE_BUTTON: CSSProperties = { position: 'relative', width: '100%', height: 40 };
export const PHONE_SEARCH_INPUT: CSSProperties = { left: 7, top: 7, right: 34, height: 20 };

export interface CollectiblesPhoneTab {
    id: string;
    caption: string;
}

interface CollectiblesPhoneHeaderProps {
    level: number;
    levelColor: number;
    score: number;
    highestScore: number;
    emeralds: number;
    tabs: CollectiblesPhoneTab[];
    currentTab: string;
    onSelectTab: (id: string) => void;
}

const TAB_GAP = 2;

/** Whole-pixel tab widths that fill the row: the tab skin shows seams at fractional sizes. */
const useTabWidths = (count: number) => {
    const rowRef = useRef<HTMLDivElement>(null);
    const [widths, setWidths] = useState<number[]>([]);

    useLayoutEffect(() => {
        const row = rowRef.current;

        if (!row) return;

        const measure = () => {
            const free = Math.floor(row.clientWidth) - TAB_GAP * (count - 1);
            const base = Math.floor(free / count);
            const extra = free - base * count;

            setWidths(Array.from({ length: count }, (_, index) => base + (index < extra ? 1 : 0)));
        };

        measure();

        const observer = new ResizeObserver(measure);

        observer.observe(row);

        return () => observer.disconnect();
    }, [count]);

    return { rowRef, widths };
};

export const CollectiblesPhoneHeader: FC<CollectiblesPhoneHeaderProps> = ({ level, levelColor, score, highestScore, emeralds, tabs, currentTab, onSelectTab }) => {
    const themed = useThemeLookActive();
    const { rowRef, widths } = useTabWidths(tabs.length);

    return (
        <div className="volt-collectibles-phone-header" data-themed={themed}>
            <SlotBorder color={0x2c1d29} style={FILL}>
                <TintedBitmap color={0x804138} src={scoreBackgroundGradient} stretchY={false} style={FILL} />
                <TintedBitmap blend={0.25} color={0xfc7c5a} src={scoreBackground} stretchX={false} stretchY={false} style={at(0, 0, 166, 121)} />
                <TintedBitmap blend={0.25} color={0xfc7c5a} position="right top" src={scoreBackgroundRight} stretchX={false} stretchY={false} style={{ right: 0, top: -160, width: 166, height: 286 }} />
            </SlotBorder>
            <TintedBitmap color={levelColor} src={scoreElement2} style={{ left: 36, right: 0, top: 13, height: 54 }} />
            <div className="volt-collectibles-phone-scores">
                <div className="volt-collectibles-text is-score">
                    {LocalizeText('collectibles.score')} {score}
                </div>
                <div className="volt-collectibles-text is-score">
                    {LocalizeText('collectibles.high_score')} {highestScore}
                </div>
            </div>
            <div className="volt-collectibles-phone-emeralds">
                <SlotBorder color={0xa99490} style={at(0, 0, 70, 22)}>
                    <SlotBorder color={0x3a2f29} style={at(1, 1, 68, 20)}>
                        <CollectiblesEmeraldCounter emeralds={emeralds} />
                    </SlotBorder>
                </SlotBorder>
                <img alt="" className="volt-collectibles-abs" draggable={false} src={emeraldIcon} style={at(47, -1, 24, 24)} />
            </div>
            <div className="volt-collectibles-phone-level">
                <img alt="" className="volt-collectibles-abs" draggable={false} src={levelBackground} style={at(0, 0, 64, 68)} />
                <div className="volt-collectibles-text is-level is-center" style={at(11, 14, 40, 26)}>{String(level)}</div>
                <div className="volt-collectibles-text is-level-title is-center" style={at(12, 36, 41, 14)}>{LocalizeText('collectibles.level').toUpperCase()}</div>
            </div>
            <div ref={rowRef} className="volt-collectibles-phone-tabs" role="tablist">
                <SlotBorder blend={0.4} color={0x000000} style={{ left: -2, right: -2, top: 10, height: 39 }} />
                {tabs.map((tab, index) => (
                    <button
                        key={tab.id}
                        aria-selected={currentTab === tab.id}
                        className={`volt-collectibles-tab ${currentTab === tab.id ? 'is-selected' : ''}`}
                        data-volt-part="tab"
                        role="tab"
                        style={!themed && widths[index] ? { width: widths[index] } : undefined}
                        type="button"
                        onClick={() => onSelectTab(tab.id)}
                    >
                        {tab.caption}
                    </button>
                ))}
            </div>
        </div>
    );
};

/** One tab of the phone body; hidden tabs stay mounted so their requests and state live on, like the desktop tabs. */
export const CollectiblesPhoneTabView: FC<{ visible: boolean; className?: string; children?: ReactNode }> = ({ visible, className = '', children = null }) => (
    <div className={`volt-collectibles-phone-tab ${className}`.trim()} style={visible ? undefined : HIDDEN}>
        {children}
    </div>
);

export const CollectiblesPhoneLoadingView: FC = () => (
    <div className="volt-collectibles-phone-loading">
        <HubLoadingView style={at(-185, -155, 485, 429)} />
    </div>
);

/** The progress count of a collection: a slot in the progress colour with the collected and total amounts. */
export const CollectiblesPhoneCountView: FC<{ color: number; text: string }> = ({ color, text }) => (
    <span className="volt-collectibles-phone-count">
        <SlotBorder color={color} style={FILL} />
        <span className="volt-collectibles-phone-count-text">{text}</span>
    </span>
);

/** A fixed-size AIR panel (the 290x260 product preview) placed in the phone column. */
export const CollectiblesPhonePanelView: FC<{ width?: number; height: number; children?: ReactNode }> = ({ width = 290, height, children = null }) => (
    <div className="volt-collectibles-phone-panel" style={{ width, height }}>
        {children}
    </div>
);
