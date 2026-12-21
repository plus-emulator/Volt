import { FC, ReactNode, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LocalizeText, WiredUiCutsceneWindow, wiredUiCutsceneOptionName } from '../../../api';
import { NativeText } from '../../../common/native-text/NativeText';
import { useCinematicCameraControlled } from '../../../hooks';

const SINGLE_PAGE_LIMIT = 5;
const PAGE_SIZE = 4;
const MAX_WIDTH = 520;
const TEXT_COLOR = 0xfff8e8;
const SOFT_TEXT_COLOR = 0xc7c3b7;
const SURFACE = 0x24282c;
// A one-line option: its label is the text height plus 4, and 10 above and below it.
const ONE_LINE_OPTION_HEIGHT = 44;
const OPTION_SPACING = 6;

const useDesktopSize = () => {
    const [size, setSize] = useState(() => ({ width: globalThis.innerWidth, height: globalThis.innerHeight }));

    useEffect(() => {
        const onResize = () => setSize({ width: globalThis.innerWidth, height: globalThis.innerHeight });

        globalThis.addEventListener('resize', onResize);

        return () => globalThis.removeEventListener('resize', onResize);
    }, []);

    return size;
};

/** CutsceneWiredUIOptionView: a choice with a face and an outline that change on hover and press. */
const CutsceneChoice: FC<{ className: string; disabled?: boolean; onClick: () => void; children: ReactNode }> = ({
    className,
    disabled = false,
    onClick,
    children
}) => (
    <button className={`volt-wui-cutscene-choice ${ className }`} disabled={disabled} type="button" onClick={onClick}>
        <span aria-hidden="true" className="volt-wui-cutscene-face" />
        <span aria-hidden="true" className="volt-wui-cutscene-rim" />
        <span className="volt-wui-cutscene-label">{children}</span>
    </button>
);

/**
 * `wired_ui_cutscene_xml` (CutsceneWiredUIDialogView): the choices at the bottom of the screen, at most 520 wide. Up to five options
 * show on one page; more options show four per page with Previous and Next.
 */
export const WiredUiCutsceneView: FC<{ window: WiredUiCutsceneWindow; isWaiting: boolean; onInput: (inputName: string) => void }> = ({
    window,
    isWaiting,
    onInput
}) => {
    const [page, setPage] = useState(0);
    // A page turn waits like an option does while an input is answered.
    const turnPage = (step: number) => !isWaiting && setPage(page + step);
    const { width: desktopWidth, height: desktopHeight } = useDesktopSize();
    // While the Wired camera holds the room, the choices stay clear of its letterbox bars.
    const barHeight = useCinematicCameraControlled() ? Math.round(desktopHeight * 0.12) : 0;
    const top = barHeight + 12;
    const bottom = Math.max(80, top);
    const width = Math.min(MAX_WIDTH, desktopWidth - 32);
    const optionsWidth = width - 32;
    const total = window.options.length;
    const isPaged = total > SINGLE_PAGE_LIMIT;
    const pageCount = Math.ceil(total / PAGE_SIZE);
    const first = isPaged ? page * PAGE_SIZE : 0;
    const count = isPaged ? Math.min(PAGE_SIZE, total - first) : total;
    const reserved = isPaged ? (PAGE_SIZE - count) * (ONE_LINE_OPTION_HEIGHT + OPTION_SPACING) : 0;
    const pageButtonWidth = Math.min(132, Math.max(0, Math.floor((optionsWidth - 64) / 2)));
    const title = window.title.length ? window.title : LocalizeText('wired.ui.cutscene.default_title');

    // The choices sit above the toolbar and its chat bar.
    return createPortal(
        <div className="volt-wui-cutscene" style={{ width, left: Math.floor((desktopWidth - width) / 2), bottom, maxHeight: desktopHeight - bottom - top }}>
            <NativeText
                transparent
                background={SURFACE}
                className="volt-wui-cutscene-source"
                overrides={{ color: SOFT_TEXT_COLOR }}
                text={LocalizeText('wired.ui.room_source')}
                textStyle="u_regular"
            />
            <div className="volt-wui-cutscene-title">
                <NativeText
                    transparent
                    background={SURFACE}
                    leading={2}
                    maxWidth={width - 48}
                    overrides={{ size: 20, bold: true, color: TEXT_COLOR }}
                    text={title}
                    textStyle="u_regular"
                />
            </div>
            <div aria-hidden="true" className="volt-wui-cutscene-divider" />
            <div className="volt-wui-cutscene-options" style={{ paddingBottom: reserved }}>
                {window.options.slice(first, first + count).map((option, index) => (
                    <CutsceneChoice key={first + index} className="is-option" onClick={() => onInput(wiredUiCutsceneOptionName(window, first + index))}>
                        <NativeText
                            transparent
                            background={SURFACE}
                            leading={2}
                            maxWidth={optionsWidth - 32}
                            overrides={{ size: 16, color: TEXT_COLOR }}
                            text={option.text}
                            textStyle="u_regular"
                        />
                    </CutsceneChoice>
                ))}
            </div>
            {isPaged && (
                <div className="volt-wui-cutscene-pagination">
                    <div aria-hidden="true" className="volt-wui-cutscene-page-divider" />
                    <div className="volt-wui-cutscene-page-buttons">
                        <span style={{ width: pageButtonWidth }}>
                            <CutsceneChoice className="is-page" disabled={page === 0} onClick={() => turnPage(-1)}>
                                <NativeText
                                    transparent
                                    align="center"
                                    background={SURFACE}
                                    overrides={{ size: 15, color: TEXT_COLOR }}
                                    text={LocalizeText('wired.ui.cutscene.previous')}
                                    textStyle="u_regular"
                                />
                            </CutsceneChoice>
                        </span>
                        <NativeText
                            transparent
                            background={SURFACE}
                            overrides={{ size: 14, color: SOFT_TEXT_COLOR }}
                            text={`${ page + 1 } / ${ pageCount }`}
                            textStyle="u_regular"
                        />
                        <span style={{ width: pageButtonWidth }}>
                            <CutsceneChoice className="is-page" disabled={page + 1 === pageCount} onClick={() => turnPage(1)}>
                                <NativeText
                                    transparent
                                    align="center"
                                    background={SURFACE}
                                    overrides={{ size: 15, color: TEXT_COLOR }}
                                    text={LocalizeText('wired.ui.cutscene.next')}
                                    textStyle="u_regular"
                                />
                            </CutsceneChoice>
                        </span>
                    </div>
                </div>
            )}
        </div>,
        document.getElementById('draggable-windows-container') ?? document.body
    );
};
