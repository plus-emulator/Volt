import type { ThemeLinks, VoltThemeApi } from 'volt-plugin-sdk';

/** A purse with credits and diamonds only. The rest of the right side stays Volt's, because the theme replaces only `core.purse`. */
export const SunsetPurse = ({ state, links }: { state: VoltThemeApi['state']; links: ThemeLinks }) => {
    const { credits, points } = state.currencies.use();

    return (
        <button type="button" className="pointer-events-auto rounded-md bg-orange-900 px-3 py-1 text-xs font-bold text-white" onClick={() => links.open('catalog/open')}>
            {`${credits} credits, ${points[5] ?? 0} diamonds`}
        </button>
    );
};
