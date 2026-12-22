import { FC, useEffect, useState } from 'react';
import { createNativeVariableToken, LocalizeText, NotificationAlertType, tokenOfVariableSlot, variableSlotOf, WiredFurniType } from '../../../../api';
import { useNotification, useWired, useWiredNativeVariables } from '../../../../hooks';
import { normalizeWiredValueTarget } from '../actions/WiredActionValueOrVariableSection';
import { WiredButtonRow } from '../WiredButtonRow';
import { WiredDropdown } from '../WiredDropdown';
import { WiredCheckboxOption } from '../WiredOptions';
import { WiredSection } from '../WiredSection';
import { WiredSourceType, WiredSourceTypeSelector } from '../WiredSourceTypeSelector';
import { WiredText } from '../WiredText';
import { WiredTextInput } from '../WiredTextInput';
import { WiredContextMenuCondition, WiredContextMenuConditionFrame, WiredContextMenuConditionRow } from './WiredContextMenuConditionFrame';
import { WiredExtraBaseView } from './WiredExtraBaseView';

const USER_MENU = 1;
const CONDITIONS = 3;
const SOURCES = 12;
const RESTRICTIONS_OFFSET = 43;
const UNUSED_CONDITION = [0, 0, 1, 1, 0, 0, -10];
const DEFAULT_RESTRICTIONS = [1, 1, 1, 1, 1, 0, 0];
const USER_SCOPES = [0, 1, 4, 2, 3];
const USER_SCOPE_KEYS = ['everyone', 'team', 'others', 'me', 'other_teams'];
const PET_SCOPE_KEYS = ['all', 'mine', 'others'];

const readCondition = (ints: number[], variableIds: string[], index: number): WiredContextMenuCondition => {
    const [enabled, mode, target, comparison, option, value, referenceTarget] = UNUSED_CONDITION.map((fallback, field) => ints[1 + index * 7 + field] ?? fallback);

    return { enabled: enabled !== 0, mode, target, comparison, option, value, referenceTarget,
        variable: tokenOfVariableSlot(variableIds[index * 2]), reference: tokenOfVariableSlot(variableIds[index * 2 + 1]) };
};

const sanitizeButtonId = (value: string) => value.replace(/[^a-zA-Z0-9_ ]/g, '').replace(/ /g, '_').toLowerCase().slice(0, 32);

/**
 * `wf_xtra_context_menu_item` (add-on 2004). The six conditions are stored visibility 1, enable 1, visibility 2, ... with
 * 7 ints and 2 variable ids each; condition k uses the merged sources 2k (its variable) and 2k + 1 (its reference).
 */
export const WiredExtraContextMenuItemView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null, setVariableIds = null, setFurniSources = null, setUserSources = null } = useWired();
    const { userVariableDefinitions = [], furniVariableDefinitions = [], roomVariableDefinitions = [] } = useWiredNativeVariables();
    const { simpleAlert = null } = useNotification();
    const [menuType, setMenuType] = useState(USER_MENU);
    const [buttonId, setButtonId] = useState('');
    const [buttonText, setButtonText] = useState('');
    const [restrictions, setRestrictions] = useState(DEFAULT_RESTRICTIONS);
    const [conditions, setConditions] = useState<WiredContextMenuCondition[]>([]);
    const [furniSources, setLocalFurniSources] = useState<number[]>([]);
    const [userSources, setLocalUserSources] = useState<number[]>([]);
    const [editing, setEditing] = useState(-1);
    const userMenu = menuType === USER_MENU;
    const targets = userMenu ? [-10, 1] : [-10, 0, 1];

    useEffect(() => {
        if (!trigger) return;

        const ints = trigger.intData ?? [];
        const [id = '', text = ''] = (trigger.stringData ?? '').split('\t');

        setMenuType(ints[0] ?? USER_MENU);
        setButtonId(id);
        setButtonText(text);
        setRestrictions(DEFAULT_RESTRICTIONS.map((fallback, index) => ints[RESTRICTIONS_OFFSET + index] ?? fallback));
        setConditions(Array.from({ length: CONDITIONS * 2 }, (_, index) => readCondition(ints, trigger.variableIds ?? [], index)));
        setLocalFurniSources(Array.from({ length: SOURCES }, (_, index) => trigger.furniSources?.[index] ?? 0));
        setLocalUserSources(Array.from({ length: SOURCES }, (_, index) => trigger.userSources?.[index] ?? 0));
        setEditing(-1);
    }, [trigger]);

    const definitionsOf = (target: number) => target === 0 ? furniVariableDefinitions : target === 1 ? userVariableDefinitions : roomVariableDefinitions;
    const definitionOf = (target: number, token: string) => definitionsOf(target).find(definition => createNativeVariableToken(definition.variableId) === token);

    const changeMenuType = (type: WiredSourceType) => {
        const next = type === 'user' ? USER_MENU : 0;
        const allowed = next === USER_MENU ? [-10, 1] : [-10, 0, 1];
        const fit = (target: number) => (allowed.includes(target) ? target : allowed[0]);

        setMenuType(next);
        setConditions(list => list.map(condition => ({ ...condition, target: fit(condition.target), referenceTarget: fit(condition.referenceTarget) })));
        if (next !== USER_MENU) setLocalUserSources(list => list.map(() => 0));
    };

    const updateCondition = (index: number, patch: Partial<WiredContextMenuCondition>) => setConditions(list => list.map((entry, entryIndex) => (entryIndex === index ? { ...entry, ...patch } : entry)));
    const updateSource = (setter: typeof setLocalUserSources, index: number, value: number) => setter(list => list.map((entry, entryIndex) => (entryIndex === index ? value : entry)));
    const setRestriction = (index: number, value: number) => setRestrictions(list => list.map((entry, entryIndex) => (entryIndex === index ? value : entry)));

    const conditionError = (condition: WiredContextMenuCondition) => {
        if (!condition.enabled) return null;

        const definition = definitionOf(condition.target, condition.variable);

        if (!definition || definition.requiresExecutionContext || (condition.mode === 2 && !definition.hasValue)) return 'wiredfurni.error.context_menu.invalid_predicate';
        if (condition.mode === 2 && condition.option === 1 && !condition.reference) return 'wiredfurni.params.variables.reference_value.invalid';

        return null;
    };

    const validate = () => {
        let error: string = null;

        if (buttonId.length && !/^\w{1,32}$/.test(buttonId)) error = 'wiredfurni.error.context_menu.invalid_id';
        else if ((buttonId.length && !buttonText.trim().length) || buttonText.length > 100 || /[\t\r\n]/.test(buttonText)) error = 'wiredfurni.error.context_menu.invalid_text';
        else error = [0, 2, 4, 1, 3, 5].map(index => conditionError(conditions[index])).find(Boolean) ?? null;

        if (error) simpleAlert?.(LocalizeText(error), NotificationAlertType.WINDOW, null, null, LocalizeText('wiredfurni.error.title'));

        return !error;
    };

    const save = () => {
        setIntParams([menuType, ...conditions.flatMap(condition => [condition.enabled ? 1 : 0, condition.mode, condition.target, condition.comparison,
            condition.option, condition.value, condition.referenceTarget]), ...restrictions]);
        setVariableIds(conditions.flatMap(condition => [variableSlotOf(condition.variable), variableSlotOf(condition.reference)]));
        setStringParam(`${buttonId}\t${buttonText}`);
        setFurniSources(furniSources);
        setUserSources(userSources);
    };

    const conditionSection = (kind: number, title: string, emptyHint: string) => {
        const slots = [kind, kind + 2, kind + 4];
        const count = slots.filter(index => conditions[index]?.enabled).length;
        const add = () => {
            const index = slots.find(slot => !conditions[slot].enabled);

            updateCondition(index, { ...readCondition([], [], 0), enabled: true });
            setEditing(index);
        };

        return (
            <WiredSection title={title} headerOptionsRight={<WiredText text={LocalizeText('wiredfurni.context_menu.conditions.count', ['count', 'max'], [String(count), String(CONDITIONS)])} />}>
                <WiredText soft text={LocalizeText(count ? 'wiredfurni.context_menu.conditions.all' : emptyHint)} />
                {slots.filter(index => conditions[index]?.enabled).map(index => (
                    <WiredContextMenuConditionRow key={index} condition={conditions[index]} variableName={definitionOf(conditions[index].target, conditions[index].variable)?.name}
                        referenceName={definitionOf(conditions[index].referenceTarget, conditions[index].reference)?.name}
                        onEdit={() => setEditing(index)} onRemove={() => { updateCondition(index, readCondition([], [], 0)); if (editing === index) setEditing(-1); }} />
                ))}
                {count < CONDITIONS && <WiredButtonRow buttons={[{ id: 'add', label: LocalizeText('wiredfurni.context_menu.conditions.add'), onClick: add }]} />}
            </WiredSection>
        );
    };

    return (
        <WiredExtraBaseView hasSpecialInput={true} nativeLayout={true} requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE} save={save} validate={validate}
            headerControls={<WiredSourceTypeSelector types={['furni', 'user']} value={userMenu ? 'user' : 'furni'} onChange={changeMenuType} />}>
            <WiredSection title={LocalizeText('wiredfurni.context_menu.id')}>
                <WiredTextInput maxLength={32} value={buttonId} onChange={value => setButtonId(sanitizeButtonId(value))} />
            </WiredSection>
            <WiredSection title={LocalizeText('wiredfurni.context_menu.text')}>
                <div title={LocalizeText('wiredfurni.context_menu.text.tooltip')}>
                    <WiredTextInput maxLength={100} value={buttonText} onChange={setButtonText} />
                </div>
            </WiredSection>
            {userMenu ? (
                <WiredSection title={LocalizeText('wiredfurni.context_menu.restrictions.users')}>
                    <div className="volt-wired__restriction-row">
                        <WiredCheckboxOption checked={restrictions[2] !== 0} label={LocalizeText('wiredfurni.context_menu.restrictions.user')} last={true} wrap={false} onChange={checked => setRestriction(2, checked ? 1 : 0)} />
                        <WiredDropdown value={restrictions[5]} onChange={value => setRestriction(5, value)}
                            options={USER_SCOPES.map(id => ({ id, label: LocalizeText(`wiredfurni.context_menu.restrictions.user.${USER_SCOPE_KEYS[id]}`) }))} />
                    </div>
                    <div className="volt-wired__restriction-row">
                        <WiredCheckboxOption checked={restrictions[3] !== 0} label={LocalizeText('wiredfurni.context_menu.restrictions.pet')} last={true} wrap={false} onChange={checked => setRestriction(3, checked ? 1 : 0)} />
                        <WiredDropdown value={restrictions[6]} onChange={value => setRestriction(6, value)}
                            options={PET_SCOPE_KEYS.map((key, id) => ({ id, label: LocalizeText(`wiredfurni.context_menu.restrictions.pet.${key}`) }))} />
                    </div>
                    <WiredCheckboxOption checked={restrictions[4] !== 0} label={LocalizeText('wiredfurni.context_menu.restrictions.bot')} last={true} onChange={checked => setRestriction(4, checked ? 1 : 0)} />
                </WiredSection>
            ) : (
                <WiredSection title={LocalizeText('wiredfurni.context_menu.restrictions.furni')}>
                    <WiredCheckboxOption checked={restrictions[0] !== 0} label={LocalizeText('wiredfurni.context_menu.restrictions.floor')} onChange={checked => setRestriction(0, checked ? 1 : 0)} />
                    <WiredCheckboxOption checked={restrictions[1] !== 0} label={LocalizeText('wiredfurni.context_menu.restrictions.wall')} last={true} onChange={checked => setRestriction(1, checked ? 1 : 0)} />
                </WiredSection>
            )}
            {conditionSection(0, LocalizeText('wiredfurni.context_menu.visibility'), 'wiredfurni.context_menu.conditions.always_visible')}
            {conditionSection(1, LocalizeText('wiredfurni.context_menu.enabled'), 'wiredfurni.context_menu.conditions.always_enabled')}
            {editing >= 0 && conditions[editing] && (
                <WiredContextMenuConditionFrame
                    condition={conditions[editing]}
                    furniSources={[furniSources[editing * 2], furniSources[editing * 2 + 1]]}
                    furniSourceOptions={[0, 1].map(offset => trigger?.inputSources?.furniAllowed[editing * 2 + offset]?.length ? trigger.inputSources.furniAllowed[editing * 2 + offset] : [0])}
                    targets={targets.map(normalizeWiredValueTarget)}
                    title={LocalizeText(editing % 2 ? 'wiredfurni.context_menu.enabled' : 'wiredfurni.context_menu.visibility')}
                    userSourceOptions={userMenu ? [0, 11] : [0]}
                    userSources={[userSources[editing * 2], userSources[editing * 2 + 1]]}
                    onChange={patch => updateCondition(editing, patch)}
                    onChangeFurniSource={(offset, value) => updateSource(setLocalFurniSources, editing * 2 + offset, value)}
                    onChangeUserSource={(offset, value) => updateSource(setLocalUserSources, editing * 2 + offset, value)}
                    onClose={() => setEditing(-1)} />
            )}
        </WiredExtraBaseView>
    );
};
