import { FC, HTMLAttributes, useCallback } from 'react';
import type { PlaceName, PlaceProps } from '../../packages/plugin-sdk';
import { createVoltStore } from '../state/createVoltStore';

/** The places a part holds for another part. The contract lists these names. */
export const PLACE_NAMES = ['toolbar.chat-field', 'toolbar.friend-bar'] as const satisfies readonly PlaceName[];

interface PlaceEntry {
    element: HTMLElement;
    /** Volt draws a standard place only while no part draws the place. */
    standard: boolean;
}

const usePlaces = createVoltStore<{ entries: Readonly<Partial<Record<PlaceName, readonly PlaceEntry[]>>> }>()(() => ({ entries: {} }));

const setEntries = (name: PlaceName, change: (entries: readonly PlaceEntry[]) => readonly PlaceEntry[]) =>
    usePlaces.setState((state) => ({ entries: { ...state.entries, [name]: change(state.entries[name] ?? []) } }));

/** The element where the part for this place goes: the newest place a part drew, or else the standard place. */
export const usePlaceElement = (name: PlaceName) =>
    usePlaces((state) => {
        const entries = state.entries[name] ?? [];

        return (entries.findLast((entry) => !entry.standard) ?? entries.at(-1))?.element ?? null;
    });

export const usePartDrawsPlace = (name: PlaceName) => usePlaces((state) => state.entries[name]?.some((entry) => !entry.standard) ?? false);

type PlaceViewProps = { name: PlaceName; standard: boolean } & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

export const PlaceView: FC<PlaceViewProps> = ({ name, standard, ...rest }) => {
    const register = useCallback(
        (element: HTMLDivElement | null) => {
            if (!element) return;

            const entry = { element, standard };

            setEntries(name, (entries) => [...entries, entry]);

            return () => setEntries(name, (entries) => entries.filter((other) => other !== entry));
        },
        [name, standard]
    );

    return <div ref={register} data-volt-place={name} {...rest} />;
};

/** The public `Place` part of the SDK. */
export const Place: FC<PlaceProps> = ({ name, id, className, style }) => <PlaceView name={name} standard={false} id={id} className={className} style={style} />;
