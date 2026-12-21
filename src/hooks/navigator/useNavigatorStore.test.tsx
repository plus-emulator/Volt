import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SharedHookRegistry } from '../../state/useSharedHook';
import { useNavigatorData } from './index';
import { useNavigatorUiStore } from './navigatorUiStore';

vi.mock('@volt/renderer', async () => {
    const actual = await vi.importActual<typeof import('@volt/renderer')>('@volt/renderer');

    return {
        ...actual,
        NavigatorAddCollapsedCategoryComposer: class {
            constructor(_code?: string) {}
        },
        NavigatorRemoveCollapsedCategoryComposer: class {
            constructor(_code?: string) {}
        },
        NavigatorSearchCodeViewModeComposer: class {
            constructor(_code?: string, _mode?: number) {}
        },
        NavigatorWindowPreferencesComposer: class {
            constructor(_x?: number, _y?: number, _w?: number, _h?: number, _open?: boolean, _mode?: number) {}
        }
    };
});

vi.mock('../../api', async () => {
    const actual = await vi.importActual<typeof import('../../api')>('../../api');

    return {
        ...actual,
        SendMessageComposer: vi.fn()
    };
});

const wrapper = ({ children }: { children: React.ReactNode }) => <SharedHookRegistry>{children}</SharedHookRegistry>;

beforeEach(() => {
    window.localStorage.clear();
});

describe('navigator filter shapes (smoke)', () => {
    it('useNavigatorData returns the documented keys', async () => {
        const { result } = renderHook(() => useNavigatorData(), { wrapper });

        await waitFor(() => expect(result.current).not.toBeNull());

        expect(Object.keys(result.current).sort()).toEqual(
            ['categories', 'eventCategories', 'navigatorData', 'navigatorSearches', 'topLevelContext', 'topLevelContexts'].sort()
        );
    });
});
