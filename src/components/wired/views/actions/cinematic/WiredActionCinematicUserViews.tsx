import { FC, ReactNode, useEffect, useState } from 'react';
import { LocalizeText, localizeWithFallback, WiredFurniType } from '../../../../../api';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRows } from '../../WiredAdvancedSourceRows';
import { WiredCollapsibleSection } from '../../WiredCollapsibleSection';
import { WiredDropdown } from '../../WiredDropdown';
import { WiredNumberInput } from '../../WiredNumberInput';
import { WiredSection } from '../../WiredSection';
import { WiredText } from '../../WiredText';
import { WiredActionBaseView } from '../WiredActionBaseView';
import { clampInt, WiredCinematicTargetSection, WiredLabelledNumber } from './WiredCinematicParts';

/** The speech visibility indicator colours, by the index the effect saves. */
export const SPEECH_INDICATOR_COLORS = [0x64b5f6, 0x66cdaa, 0xf3c447, 0xb39ddb, 0xef8f8f, 0xf3a261, 0xdd88bc, 0x4fcbd3, 0xe5e9ef];

const RED_TEXT_COLOR = 0xed3033;
const USE_FX_FURNI = -1;

export const WiredUsageInfoSection: FC<{ text: string; collapsed?: boolean }> = ({ text, collapsed = false }) => (
    <WiredCollapsibleSection defaultExpanded={!collapsed} title={LocalizeText('wiredfurni.params.general_box_info')}>
        <WiredText soft wrap text={LocalizeText(text)} />
    </WiredCollapsibleSection>
);

const WiredUsageWarningSection: FC<{ text: string }> = ({ text }) => (
    <WiredCollapsibleSection defaultExpanded title={localizeWithFallback('wiredfurni.params.general_box_warning', 'Usage warning:')}>
        <WiredText wrap color={RED_TEXT_COLOR} text={LocalizeText(text)} />
    </WiredCollapsibleSection>
);

/** The effect ids the server allows, from wired context 13. */
export const useWiredUserEffectIds = (): number[] => {
    const { trigger = null } = useWired();
    const context = trigger?.contexts?.find((entry): entry is { type: 13; effectIds: number[] } => entry.type === 13);

    return context?.effectIds ?? [0];
};

/** Id 0 reads "None" and is followed by "Use selected effect furniture"; other ids use their fx_ name. */
export const userEffectOptions = (effectIds: number[]) =>
    effectIds.flatMap((id) =>
        id === 0
            ? [
                  { id: 0, label: LocalizeText('wiredfurni.params.user_effect.none') },
                  { id: USE_FX_FURNI, label: LocalizeText('wiredfurni.params.user_effect.from_fx_furniture') }
              ]
            : [{ id, label: localizeWithFallback(`fx_${id}`, `${id}`) }]
    );

/** The effect dropdown shared by Give User Effect and the has-effect conditions: ints [effectId or 0, useFxFurni]. */
export const useUserEffectSelection = () => {
    const { trigger = null } = useWired();
    const [effect, setEffect] = useState(0);

    useEffect(() => {
        if (!trigger) return;

        setEffect((trigger.intData?.[1] ?? 0) !== 0 ? USE_FX_FURNI : (trigger.intData?.[0] ?? 0));
    }, [trigger]);

    const useFxFurni = effect === USE_FX_FURNI;

    return { effect, setEffect, useFxFurni, ints: [useFxFurni ? 0 : effect, useFxFurni ? 1 : 0] };
};

export const WiredUserEffectSection: FC<{ effect: number; onChange: (effect: number) => void }> = ({ effect, onChange }) => {
    const effectIds = useWiredUserEffectIds();
    const listed = userEffectOptions(effectIds);
    const options = listed.some((option) => option.id === effect)
        ? listed
        : [...listed, { id: effect, label: localizeWithFallback(`fx_${effect}`, `${effect}`) }];

    return (
        <WiredSection title={LocalizeText('wiredfurni.params.user_effect.selection')}>
            <WiredDropdown value={effect} onChange={onChange} caption={LocalizeText('wiredfurni.params.user_effect.selection')} options={options} />
        </WiredSection>
    );
};

const UserView: FC<{ save: () => void; furni?: boolean; hideDelay?: boolean; footer: ReactNode; children?: ReactNode }> = ({
    save,
    furni = false,
    hideDelay = false,
    footer,
    children = null
}) => (
    <WiredActionBaseView
        hasSpecialInput={true}
        nativeLayout={true}
        advancedAlwaysVisible={true}
        showSelection={false}
        hideDelay={hideDelay}
        requiresFurni={furni ? WiredFurniType.STUFF_SELECTION_OPTION_BY_ID : WiredFurniType.STUFF_SELECTION_OPTION_NONE}
        save={save}
        footer={footer}
    >
        {children}
    </WiredActionBaseView>
);

/** `wf_act_user_walk_to_furni` (78): no ints. */
export const WiredActionUserWalkToFurniView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();

    const save = () => {
        setIntParams([]);
        setStringParam('');
    };

    return (
        <UserView
            save={save}
            furni={true}
            footer={
                <WiredAdvancedSourceRows
                    rows={[
                        { kind: 'furni', slot: 0, title: 'wiredfurni.params.sources.furni.title.mv.1', pickCount: true },
                        { kind: 'users', slot: 0, title: 'wiredfurni.params.sources.furni.title.mv_user2' }
                    ]}
                />
            }
        >
            <WiredUsageInfoSection text="wiredfurni.params.user_walk_to_furni.usage_info" />
        </UserView>
    );
};

/** `wf_act_move_furni_towards` (81): ints [targetIsUser, tiles]. Furni 0 moves, merged 0 (furni 1, users 0) is the target. */
export const WiredActionMoveFurniTowardsView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [targetIsUser, setTargetIsUser] = useState(true);
    const [tiles, setTiles] = useState(1);

    useEffect(() => {
        if (!trigger) return;

        setTargetIsUser(trigger.intData?.length ? trigger.intData[0] !== 0 : true);
        setTiles(clampInt(trigger.intData?.[1], 1, 100, 1));
    }, [trigger]);

    const save = () => {
        setIntParams([targetIsUser ? 1 : 0, tiles]);
        setStringParam('');
    };

    return (
        <UserView
            save={save}
            furni={true}
            footer={
                <>
                    <WiredAdvancedSourceRows rows={[{ kind: 'furni', slot: 0, title: 'wiredfurni.params.sources.furni.title.mv.0', pickCount: true }]} />
                    <WiredCinematicTargetSection
                        title="wiredfurni.params.sources.merged.title.target_location"
                        targetIsUser={targetIsUser}
                        onTargetChange={setTargetIsUser}
                        furniSlot={1}
                        userSlot={0}
                    />
                </>
            }
        >
            <WiredUsageInfoSection text="wiredfurni.params.move_towards.usage_info" />
            <WiredCollapsibleSection title={LocalizeText('wiredfurni.params.move_towards.distance')}>
                <WiredLabelledNumber label="wiredfurni.params.move_towards.tiles" value={tiles} min={1} max={100} onChange={setTiles} />
            </WiredCollapsibleSection>
        </UserView>
    );
};

const toHex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** ColorPalettePreset: 18px swatches 3px apart, grey edge, and white and black edges on the picked one. */
export const WiredColorPalette: FC<{ colors: number[]; value: number; onChange: (index: number) => void }> = ({ colors, value, onChange }) => (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 3, width: Math.min(10, colors.length) * 21 - 3 }}>
        {colors.map((color, index) => {
            const selected = index === value;

            return (
                <button
                    key={color}
                    type="button"
                    aria-label={toHex(color)}
                    aria-pressed={selected}
                    style={{
                        width: 18,
                        height: 18,
                        padding: 0,
                        border: `1px solid ${selected ? '#ffffff' : '#555555'}`,
                        boxShadow: selected ? 'inset 0 0 0 1px #000000' : undefined,
                        background: toHex(color),
                        cursor: 'pointer'
                    }}
                    onClick={() => onChange(index)}
                />
            );
        })}
    </div>
);

/** `wf_act_set_speech_visibility` (82): ints [colourIndex], no delay. */
export const WiredActionSetSpeechVisibilityView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [color, setColor] = useState(0);
    const context = trigger?.contexts?.find((entry): entry is { type: 12; hasKeywordTrigger: boolean } => entry.type === 12);

    useEffect(() => {
        if (!trigger) return;

        const index = trigger.intData?.[0] ?? 0;

        setColor(index >= 0 && index < SPEECH_INDICATOR_COLORS.length ? index : 0);
    }, [trigger]);

    const save = () => {
        setIntParams([color]);
        setStringParam('');
    };

    return (
        <UserView
            save={save}
            hideDelay={true}
            footer={<WiredAdvancedSourceRows rows={[{ kind: 'users', slot: 0, title: 'wiredfurni.params.speech_visibility.audience' }]} />}
        >
            {!context?.hasKeywordTrigger && <WiredUsageWarningSection text="wiredfurni.params.speech_visibility.warning" />}
            <WiredUsageInfoSection text="wiredfurni.params.speech_visibility.usage_info" />
            <WiredSection title={LocalizeText('wiredfurni.params.speech_visibility.indicator_color')}>
                <WiredColorPalette colors={SPEECH_INDICATOR_COLORS} value={color} onChange={setColor} />
            </WiredSection>
        </UserView>
    );
};

/** `wf_act_give_user_effect` (83): ints [effectId or 0, useFxFurni]. Furni 0 is the effect furniture. */
export const WiredActionGiveUserEffectView: FC<{}> = () => {
    const { setIntParams = null, setStringParam = null } = useWired();
    const selection = useUserEffectSelection();

    const save = () => {
        setIntParams(selection.ints);
        setStringParam('');
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            showSelection={false}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
            save={save}
            footer={
                <WiredAdvancedSourceRows
                    rows={[
                        { kind: 'furni', slot: 0, title: 'wiredfurni.params.user_effect.fx_furniture', disabled: !selection.useFxFurni, pickCount: true },
                        { kind: 'users', slot: 0 }
                    ]}
                />
            }
        >
            <WiredUsageInfoSection text="wiredfurni.params.user_effect.usage_info" />
            <WiredUserEffectSection effect={selection.effect} onChange={selection.setEffect} />
        </WiredActionBaseView>
    );
};

/** `wf_act_give_user_effect_sandbox` (84): ints [effectId]; 0 removes the Wired effect. */
export const WiredActionGiveUserEffectSandboxView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [effectId, setEffectId] = useState(0);

    useEffect(() => {
        if (trigger) setEffectId(clampInt(trigger.intData?.[0], 0, 2147483647, 0));
    }, [trigger]);

    const save = () => {
        setIntParams([effectId]);
        setStringParam('');
    };

    return (
        <WiredActionBaseView
            hasSpecialInput={true}
            nativeLayout={true}
            requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_NONE}
            save={save}
            footer={<WiredAdvancedSourceRows rows={[{ kind: 'users', slot: 0 }]} />}
        >
            <WiredUsageInfoSection text="wiredfurni.params.user_effect.sandbox_usage_info" />
            <WiredSection title={localizeWithFallback('wiredfurni.params.give_effect.id', 'Effect ID:')}>
                <WiredNumberInput min={0} max={2147483647} value={effectId} onChange={setEffectId} />
            </WiredSection>
        </WiredActionBaseView>
    );
};
