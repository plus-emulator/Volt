import { ComponentType } from 'react';
import type { WiredEditorEntry, WiredEditorProps, WiredField, WiredKind } from '../../packages/plugin-sdk';
import { createVoltStore } from '../state/createVoltStore';
import { ID_PATTERN } from './loading';
import type { PluginInstance } from './pluginRuntime';

/** The codes that the emulator gives to the editors of plugin boxes. Each kind has its own code space. */
export const FIRST_PLUGIN_CODE = 20000;
export const LAST_PLUGIN_CODE = 29999;

/** The highest int slot that Volt accepts in a field. A box has far fewer slots. */
const LAST_SLOT = 63;
const LONGEST_LABEL = 200;
const MOST_OPTIONS = 64;
const KINDS: readonly string[] = ['effect', 'condition', 'trigger'];
const MAX_INT = 0x7fffffff;
const MIN_INT = -0x80000000;

export interface WiredEditorRegistration {
    plugin: PluginInstance;
    component: ComponentType<WiredEditorProps>;
}

interface WiredEditorsState {
    /** The entries of the last `volt.wired` message, by `<kind>:<code>`. */
    entries: Readonly<Record<string, WiredEditorEntry>>;
    /** The editors that client parts registered for way 3, by name. */
    editors: Readonly<Record<string, WiredEditorRegistration>>;
}

export const useWiredEditors = createVoltStore<WiredEditorsState>()(() => ({ entries: {}, editors: {} }));

export const isPluginCode = (code: number) => code >= FIRST_PLUGIN_CODE && code <= LAST_PLUGIN_CODE;

const entryKey = (kind: WiredKind, code: number) => `${kind}:${code}`;

export const useWiredEditorEntry = (kind: WiredKind, code: number) => useWiredEditors((state) => state.entries[entryKey(kind, code)] ?? null);

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);

const isInt = (value: unknown, min: number, max: number): value is number => Number.isInteger(value) && (value as number) >= min && (value as number) <= max;

const isText = (value: unknown, longest: number): value is string => typeof value === 'string' && value.length <= longest;

const readField = (value: unknown): WiredField | null => {
    if (!isObject(value) || !isText(value.label, LONGEST_LABEL)) return null;

    const { type, label } = value;

    switch (type) {
        case 'number':
        case 'check':
        case 'choice':
        case 'team': {
            const { slot, min, max } = value;
            const fallback = value.default;

            if (!isInt(slot, 0, LAST_SLOT) || !isInt(min, MIN_INT, MAX_INT) || !isInt(max, min, MAX_INT) || !isInt(fallback, min, max)) return null;

            // The form of these fields can only give these values, so another range would let a value outside the field through.
            if ((type === 'check' && (min !== 0 || max !== 1)) || (type === 'team' && (min !== 1 || max !== 4))) return null;

            if (type !== 'choice') return { type, label, slot, min, max, default: fallback };

            const { options } = value;

            if (!Array.isArray(options) || !options.length || options.length > MOST_OPTIONS || !options.every((option) => isText(option, LONGEST_LABEL))) return null;
            if (min !== 0 || max !== options.length - 1) return null;

            return { type, label, slot, min, max, default: fallback, options: [...options] };
        }
        case 'text':
        case 'furni':
            return isInt(value.max, 1, MAX_INT) ? { type, label, max: value.max } : null;
        case 'userSource':
        case 'furniSource':
        case 'delay':
            return { type, label };
        default:
            return null;
    }
};

const readEntry = (value: unknown): WiredEditorEntry | null => {
    if (!isObject(value)) return null;

    const { kind, code, plugin, box, way, component } = value;

    if (!KINDS.includes(kind as string) || !isInt(code, FIRST_PLUGIN_CODE, LAST_PLUGIN_CODE) || typeof plugin !== 'string' || !ID_PATTERN.test(plugin)) return null;
    if (typeof box !== 'string' || !box || (way !== 2 && way !== 3) || (way === 3 && (typeof component !== 'string' || !component))) return null;
    if (!Array.isArray(value.fields)) return null;

    const fields = value.fields.map(readField);

    if (fields.some((field) => !field)) return null;

    return { kind: kind as WiredKind, code, plugin, box, way, ...(way === 3 ? { component: component as string } : {}), fields };
};

/** Takes the editor list of `volt.wired`. Each list replaces the one before. An entry that Volt cannot read is left out. */
export const takeWiredList = (body: Record<string, unknown>) => {
    if (!Array.isArray(body.editors)) {
        console.warn('[plugins] the emulator sent a list of Wired editors that Volt cannot read');
        return;
    }

    const before = useWiredEditors.getState().entries;
    const entries: Record<string, WiredEditorEntry> = {};

    for (const value of body.editors) {
        const entry = readEntry(value);

        if (!entry) {
            console.warn('[plugins] Volt left out a Wired editor that it cannot read', value);
            continue;
        }

        const key = entryKey(entry.kind, entry.code);

        // An unchanged entry keeps its object, so an open editor keeps the values that the player changed.
        entries[key] = before[key] && JSON.stringify(before[key]) === JSON.stringify(entry) ? before[key] : entry;
    }

    useWiredEditors.setState({ entries });
};

/** The highest int slot of the fields plus one. The save sends one int for each slot. */
export const slotCount = (entry: WiredEditorEntry) => entry.fields.reduce((count, field) => ('slot' in field ? Math.max(count, field.slot + 1) : count), 0);
