import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WIRED_FX_CATEGORY, WIRED_FX_RENDERER, WIRED_FX_SHOW_MODE } from '../../../../api';
import { WiredVariableFxStatusView } from './WiredVariableFxStatusView';

const config = (overrides: Record<string, unknown> = {}) => ({
    configId: 7,
    userFx: true,
    showMode: WIRED_FX_SHOW_MODE.ALWAYS,
    updateMask: 0,
    showOnMouseHover: false,
    showDurationMs: 3000,
    category: WIRED_FX_CATEGORY.PROGRESS_BAR,
    styleId: 0,
    colorId: -1,
    widthId: 2,
    rendererId: WIRED_FX_RENDERER.PLAIN,
    defaultMinValue: 0,
    defaultMaxValue: 100,
    extra: {} as Record<string, string>,
    ...overrides
});

const entry = (value: number, overrides: Record<string, unknown> = {}, changedAt = 0) => ({
    key: '7|user:20|u|100',
    status: { configId: 7, variableId: 'user:20', initialize: false, userEntity: true, entityId: 100, value, overrideMinValue: null, overrideMaxValue: null, extra: {} as Record<string, string>, ...overrides },
    changedAt,
    previousValue: null as number | null
});

describe('WiredVariableFxStatusView', () => {
    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    it('writes the boss bar and number display values', () => {
        const { unmount } = render(
            <WiredVariableFxStatusView config={config({ category: WIRED_FX_CATEGORY.BOSS_BAR, rendererId: WIRED_FX_RENDERER.BOSS, defaultMaxValue: 5000, extra: { icon: 'misc_skull', icon_alignment: 'double' } })} entry={entry(1250)} />
        );
        expect(screen.getByText('1250 / 5000')).toBeTruthy();
        expect(screen.getAllByTitle('misc skull')).toHaveLength(2);
        unmount();

        render(<WiredVariableFxStatusView config={config({ category: WIRED_FX_CATEGORY.NUMBER_DISPLAY, rendererId: WIRED_FX_RENDERER.NUMBER_STYLED, extra: { design: 'blocky' } })} entry={entry(123456)} />);
        expect(screen.getByText('123k')).toBeTruthy();
    });

    it('hides a never-shown value and a changing one once its show duration is over', () => {
        vi.useFakeTimers();
        vi.setSystemTime(10000);

        const { unmount } = render(<WiredVariableFxStatusView config={config({ showMode: WIRED_FX_SHOW_MODE.NEVER })} entry={entry(50)} />);
        expect(screen.queryByTestId('fx-status')).toBeNull();
        unmount();

        render(<WiredVariableFxStatusView config={config({ showMode: WIRED_FX_SHOW_MODE.WHEN_CHANGES, showDurationMs: 2000 })} entry={{ ...entry(50, {}, 9000), visibleUntil: 11000 }} />);
        expect(screen.getByTestId('fx-status')).toBeTruthy();

        act(() => {
            vi.advanceTimersByTime(1100);
        });
        expect(screen.queryByTestId('fx-status')).toBeNull();
    });
});
