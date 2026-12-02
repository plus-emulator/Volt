import { ConditionDefinition, Triggerable, TriggerDefinition, WiredActionDefinition, WiredValidationErrorEvent } from '@volt/renderer';
import { FC, Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { ErrorBoundary } from 'react-error-boundary';
import type { WiredBoxValues, WiredEditorEntry, WiredField, WiredKind } from '../../../../../packages/plugin-sdk';
import { GetWiredTimeLocale, LocalizeText, localizeWithFallback, WiredFurniType } from '../../../../api';
import { Slider, Text } from '../../../../common';
import { useMessageEvent, useWired } from '../../../../hooks';
import { guard, reportPluginError } from '../../../../plugins/pluginRuntime';
import { PluginScopeContext } from '../../../../plugins/publicParts';
import { slotCount, useWiredEditorEntry, useWiredEditors, WiredEditorRegistration } from '../../../../plugins/wiredEditors';
import { WiredActionDelaySection } from '../actions/WiredActionDelaySection';
import { WiredBaseView } from '../WiredBaseView';
import { WiredFurniSelectorSection } from '../WiredFurniSelectorView';
import { WiredSection } from '../WiredSection';
import { WiredSourcesSelector } from '../WiredSourcesSelector';
import { WiredText } from '../WiredText';
import { PluginWiredCheckField, PluginWiredChoiceField, PluginWiredNumberField, PluginWiredTeamField, PluginWiredTextField } from './WiredPluginFormParts';

const WIRED_TYPES: Record<WiredKind, string> = { effect: 'action', condition: 'condition', trigger: 'trigger' };
/** The source that the hotel's editors start with: the picked furni. */
const PICKED_FURNI_SOURCE = 100;
const INT_MIN = -0x80000000;
const INT_MAX = 0x7fffffff;

type WiredSlotField = Extract<WiredField, { slot: number }>;

/** The kind of a Wired editor packet that a plugin box can use, or null. */
export const pluginWiredKind = (trigger: Triggerable): WiredKind | null =>
    trigger instanceof WiredActionDefinition ? 'effect' : trigger instanceof ConditionDefinition ? 'condition' : trigger instanceof TriggerDefinition ? 'trigger' : null;

const hasField = (entry: WiredEditorEntry, type: WiredField['type']) => entry.fields.some((field) => field.type === type);

/** The `max` of the text or the furni picker field, or null when the box has no such field. */
const limitOf = (entry: WiredEditorEntry, type: 'text' | 'furni') => {
    const field = entry.fields.find((candidate) => candidate.type === type);

    return field && 'max' in field ? field.max : null;
};

const slotField = (entry: WiredEditorEntry, slot: number) => entry.fields.find((candidate) => 'slot' in candidate && candidate.slot === slot) as WiredSlotField | undefined;

/** A slot without a field holds 0. A value outside the field's range opens as the field's default. */
const slotValue = (entry: WiredEditorEntry, slot: number, value: number | undefined) => {
    const field = slotField(entry, slot);

    if (!field) return 0;

    return value !== undefined && value >= field.min && value <= field.max ? value : field.default;
};

const readValues = (trigger: Triggerable, entry: WiredEditorEntry, kind: WiredKind): WiredBoxValues => ({
    numbers: Array.from({ length: slotCount(entry) }, (_, slot) => slotValue(entry, slot, trigger.intData[slot])),
    text: trigger.stringData ?? '',
    furniSource: trigger.furniSources[0] ?? PICKED_FURNI_SOURCE,
    userSource: trigger.userSources[0] ?? 0,
    delay: kind === 'effect' ? ((trigger as WiredActionDefinition).delayInPulses ?? 0) : 0
});

const toInt = (value: unknown) => {
    const number = Number(value);

    return Number.isFinite(number) ? Math.min(INT_MAX, Math.max(INT_MIN, Math.trunc(number))) : 0;
};

/**
 * Reads a change into plain values. It reads a plugin's object once, here, so a getter or a value that cannot become a number
 * throws in the call of the plugin and not later while Volt draws. The emulator checks the ranges when the player saves.
 */
const readChange = (change: Partial<WiredBoxValues>): Partial<WiredBoxValues> => {
    if (typeof change !== 'object' || change === null) return {};

    const { numbers, text, furniSource, userSource, delay } = change;

    return {
        ...(Array.isArray(numbers) ? { numbers: Array.from(numbers, toInt) } : {}),
        ...(text === undefined ? {} : { text: String(text) }),
        ...(furniSource === undefined ? {} : { furniSource: toInt(furniSource) }),
        ...(userSource === undefined ? {} : { userSource: toInt(userSource) }),
        ...(delay === undefined ? {} : { delay: toInt(delay) })
    };
};

/** Puts plain values from `readChange` over the current values. */
const merge = (values: WiredBoxValues, change: Partial<WiredBoxValues>): WiredBoxValues => ({
    ...values,
    ...change,
    numbers: change.numbers ? values.numbers.map((value, slot) => (slot < change.numbers.length ? change.numbers[slot] : value)) : values.numbers
});

interface FormProps {
    entry: WiredEditorEntry;
    values: WiredBoxValues;
    change: (values: Partial<WiredBoxValues>) => void;
    setSlot: (slot: number, value: number) => void;
}

/** Way 2: one Wired form part for each field that edits an int slot or the text. */
const DescribedForm: FC<FormProps> = ({ entry, values, change, setSlot }) => {

    return (
        <>
            {entry.fields.map((field, index) => {
                switch (field.type) {
                    case 'number':
                        return <PluginWiredNumberField key={index} label={field.label} max={field.max} min={field.min} value={values.numbers[field.slot]} onChange={(value) => setSlot(field.slot, value)} />;
                    case 'check':
                        return <PluginWiredCheckField key={index} checked={values.numbers[field.slot] === 1} label={field.label} onChange={(checked) => setSlot(field.slot, checked ? 1 : 0)} />;
                    case 'choice':
                        return <PluginWiredChoiceField key={index} label={field.label} options={field.options} value={values.numbers[field.slot]} onChange={(value) => setSlot(field.slot, value)} />;
                    case 'team':
                        return <PluginWiredTeamField key={index} label={field.label} value={values.numbers[field.slot]} onChange={(value) => setSlot(field.slot, value)} />;
                    case 'text':
                        return <PluginWiredTextField key={index} disabled={field.max < 1} label={field.label} maxLength={field.max} value={values.text} onChange={(text) => change({ text })} />;
                    default:
                        return null;
                }
            })}
        </>
    );
};

/** Way 3: the editor of the client part. When it throws, the form of way 2 takes its place and the error counts for the plugin. */
const PluginEditor: FC<FormProps & { registration: WiredEditorRegistration }> = ({ registration, entry, values, change, setSlot }) => {
    const { trigger } = useWired();
    const { plugin, component: Editor } = registration;
    const errorKind = `the Wired editor ${entry.component}`;
    const scope = useMemo(() => ({ plugin, windowId: '', close: () => {} }), [plugin]);
    const box = useMemo(() => structuredClone(entry), [entry]);
    const copy = useMemo(() => ({ ...values, numbers: [...values.numbers] }), [values]);
    const pluginChange = useMemo(() => guard(plugin, errorKind, change), [plugin, errorKind, change]);
    const described = <DescribedForm change={change} entry={entry} setSlot={setSlot} values={values} />;

    return (
        <PluginScopeContext value={scope}>
            <ErrorBoundary fallback={described} resetKeys={[trigger]} onError={(error) => reportPluginError(plugin, errorKind, error)}>
                <Suspense fallback={null}>
                    <Editor box={box} change={pluginChange} values={copy} />
                </Suspense>
            </ErrorBoundary>
        </PluginScopeContext>
    );
};

const PluginBoxEditor: FC<{ entry: WiredEditorEntry; kind: WiredKind }> = ({ entry, kind }) => {
    const {
        trigger,
        setIntParams,
        setStringParam,
        setFurniIds,
        setSecondaryFurniIds,
        setFurniSources,
        setUserSources,
        setVariableIds,
        setActionDelay,
        setQuantifier,
        furniIds,
        setAllowedFurniCheck
    } = useWired();
    const [values, setValues] = useState(() => readValues(trigger, entry, kind));
    const [isRefused, setIsRefused] = useState(false);
    const change = useCallback((next: Partial<WiredBoxValues>) => {
        const plain = readChange(next);

        setValues((current) => merge(current, plain));
    }, []);
    const setSlot = useCallback(
        (slot: number, value: number) => setValues((current) => ({ ...current, numbers: current.numbers.map((number, index) => (index === slot ? value : number)) })),
        []
    );
    const registration = useWiredEditors((state) => (entry.way === 3 && entry.component ? state.editors[entry.component] : undefined));
    const mostFurni = limitOf(entry, 'furni');
    const longestText = limitOf(entry, 'text');
    const hasDelay = kind === 'effect' && hasField(entry, 'delay');
    const hasFurniSource = hasField(entry, 'furniSource');
    const hasUserSource = hasField(entry, 'userSource');

    useEffect(() => {
        setValues(readValues(trigger, entry, kind));
        setIsRefused(false);
    }, [trigger, entry, kind]);

    useMessageEvent<WiredValidationErrorEvent>(WiredValidationErrorEvent, () => setIsRefused(true));

    // The editor packet carries the pick limit of the hotel. The field may allow fewer picks; a picked furni can always be dropped.
    const pickLimit = mostFurni === null ? 0 : Math.min(mostFurni, trigger.maximumItemSelectionCount);

    useEffect(() => {
        if (mostFurni === null || pickLimit >= trigger.maximumItemSelectionCount) return;

        setAllowedFurniCheck((roomObject) => furniIds.includes(roomObject.id) || furniIds.length < pickLimit);

        return () => setAllowedFurniCheck(null);
    }, [furniIds, mostFurni, pickLimit, trigger, setAllowedFurniCheck]);

    /** Puts the values into the save packet: one int per slot, and only the parts that the box has fields for. */
    const save = () => {
        setIsRefused(false);
        setIntParams(values.numbers.map((number, slot) => (slotField(entry, slot) ? number : 0)));
        setStringParam(longestText === null ? '' : values.text.slice(0, longestText));
        setFurniIds((current) => (mostFurni === null ? [] : current.filter((id) => id > 0).slice(0, mostFurni)));
        setSecondaryFurniIds([]);
        setFurniSources(hasFurniSource ? [values.furniSource] : []);
        setUserSources(hasUserSource ? [values.userSource] : []);
        setVariableIds([]);
        setActionDelay(hasDelay ? values.delay : 0);
        setQuantifier(0);
    };

    // A client part editor counts only while its own plugin runs.
    const editor = registration && registration.plugin.id === entry.plugin && !registration.plugin.stopped ? registration : null;
    const form = { change, entry, setSlot, values };

    return (
        <WiredBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            requiresFurni={mostFurni !== null ? WiredFurniType.STUFF_SELECTION_OPTION_BY_ID : WiredFurniType.STUFF_SELECTION_OPTION_NONE}
            save={save}
            wiredType={WIRED_TYPES[kind]}
            selectionPreview={<WiredFurniSelectorSection limit={pickLimit} />}
            pickLimit={mostFurni === null ? null : pickLimit}
            delay={hasDelay && <WiredActionDelaySection className="volt-wired__section--delay" value={values.delay} onChange={(delay) => change({ delay })} />}
            legacyDelay={
                hasDelay && (
                    <>
                        <div className="volt-wired__divider" />
                        <div className="flex flex-col volt-wired__section volt-wired__section--delay">
                            <Text bold>{LocalizeText('wiredfurni.params.delay', ['seconds'], [GetWiredTimeLocale(values.delay)])}</Text>
                            <Slider max={20} min={0} value={values.delay} onChange={(delay) => change({ delay })} />
                        </div>
                    </>
                )
            }
            footer={
                (hasFurniSource || hasUserSource) && (
                    <WiredSourcesSelector
                        furniSource={values.furniSource}
                        showFurni={hasFurniSource}
                        showUsers={hasUserSource}
                        userSource={values.userSource}
                        onChangeFurni={(furniSource) => change({ furniSource })}
                        onChangeUsers={(userSource) => change({ userSource })}
                    />
                )
            }
        >
            {editor ? <PluginEditor registration={editor} {...form} /> : <DescribedForm {...form} />}
            {isRefused && (
                <WiredSection>
                    <WiredText wrap text={localizeWithFallback('wiredfurni.plugin.refused', 'The hotel did not save these settings. The box keeps its old settings.')} />
                </WiredSection>
            )}
        </WiredBaseView>
    );
};

/** A code in the plugin range without an entry in the list: the plugin box cannot be edited, so Volt says so. */
const UnknownPluginBox: FC<{ kind: WiredKind }> = ({ kind }) => (
    <WiredBaseView hasSpecialInput={false} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE} save={() => {}} validate={() => false} wiredType={WIRED_TYPES[kind]}>
        <WiredSection>
            <WiredText
                wrap
                text={localizeWithFallback('wiredfurni.plugin.unknown', 'This box belongs to a server plugin, and Volt has no editor for it. Its settings stay as they are.')}
            />
        </WiredSection>
    </WiredBaseView>
);

/** The editor of a plugin box whose editor packet holds a code from 20000 to 29999. */
export const WiredPluginEditorView: FC<{ kind: WiredKind }> = ({ kind }) => {
    const { trigger } = useWired();
    const entry = useWiredEditorEntry(kind, trigger.code);

    if (!entry) return <UnknownPluginBox kind={kind} />;

    return <PluginBoxEditor key={`${entry.plugin}.${entry.box}`} entry={entry} kind={kind} />;
};
