import { FC, ReactNode, useEffect, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../../api';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRows } from '../../WiredAdvancedSourceRows';
import { WiredDropdown } from '../../WiredDropdown';
import { WiredNumberInput } from '../../WiredNumberInput';
import { WiredCheckboxGroup, WiredCheckboxOption, WiredRadioGroup } from '../../WiredOptions';
import { WiredSection } from '../../WiredSection';
import { WiredMergedSourceSection } from '../../WiredSourcesSelector';
import { WiredText } from '../../WiredText';
import { WiredActionBaseView } from '../WiredActionBaseView';
import {
    CINEMATIC_VIEWERS,
    clampInt,
    readCinematicInts,
    WIRED_WARNING_TEXT_COLOR,
    useWiredSourceSlots,
    WiredCinematicTargetSection,
    WiredLabelledNumber
} from './WiredCinematicParts';

const ZOOM_MIN = 50;
const ZOOM_MAX = 1600;

const l = (key: string) => LocalizeText(`wiredfurni.params.${key}`);

const CinematicView: FC<{ save: () => void; furni?: boolean; footer?: ReactNode; children?: ReactNode }> = ({
    save,
    furni = false,
    footer = null,
    children = null
}) => (
    <WiredActionBaseView
        hasSpecialInput={true}
        nativeLayout={true}
        advancedAlwaysVisible={true}
        showSelection={false}
        requiresFurni={furni ? WiredFurniType.STUFF_SELECTION_OPTION_BY_ID : WiredFurniType.STUFF_SELECTION_OPTION_NONE}
        save={save}
        footer={footer ?? <WiredAdvancedSourceRows rows={[CINEMATIC_VIEWERS]} />}
    >
        {children}
    </WiredActionBaseView>
);

/** Permission option ids in their AIR order, with the int each one is saved to. */
const PERMISSIONS: { id: number; key: string; index: number }[] = [
    { id: 4, key: 'cinematic.allow_skip', index: 6 },
    { id: 0, key: 'cinematic.allow_walking', index: 0 },
    { id: 1, key: 'cinematic.keep_room_speech_visible', index: 7 },
    { id: 2, key: 'cinematic.allow_zoom', index: 2 },
    { id: 5, key: 'cinematic.allow_clicking_users', index: 8 },
    { id: 6, key: 'cinematic.allow_clicking_furni', index: 9 },
    { id: 3, key: 'cinematic.allow_furniture_interaction', index: 5 }
];

/** `wf_act_cine_control_camera` (76): ints [walk, chat, zoom, zoomLevel, zoomMs, furniInteraction, skip, keepSpeech, clickUsers, clickFurni]. */
export const WiredActionCinematicControlView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [permissions, setPermissions] = useState<Record<number, boolean>>({});
    const [chatEnabled, setChatEnabled] = useState(false);
    const [zoom, setZoom] = useState(200);
    const [zoomMs, setZoomMs] = useState(800);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, [0, 0, 0, 200, 800, 0, 1, 0, 0, 0]);
        const next: Record<number, boolean> = {};

        for (const permission of PERMISSIONS) next[permission.id] = (data[permission.index] ?? 0) !== 0;

        setPermissions(next);
        setChatEnabled(next[1] && (data[1] ?? 0) !== 0);
        setZoom(clampInt(data[3], ZOOM_MIN, ZOOM_MAX, 200));
        setZoomMs(clampInt(data[4], 0, 20000, 800));
    }, [trigger]);

    const setPermission = (id: number, selected: boolean) => {
        setPermissions((current) => ({ ...current, [id]: selected }));

        if (id === 1 && !selected) setChatEnabled(false);
    };

    const save = () => {
        const ints = new Array<number>(10).fill(0);

        for (const permission of PERMISSIONS) ints[permission.index] = permissions[permission.id] ? 1 : 0;

        ints[1] = permissions[1] && chatEnabled ? 1 : 0;
        ints[3] = zoom;
        ints[4] = zoomMs;

        setIntParams(ints);
        setStringParam('');
    };

    return (
        <CinematicView save={save}>
            <WiredSection title={l('cinematic.permissions')}>
                <WiredCheckboxGroup>
                    {PERMISSIONS.map((permission, index) => (
                        <div key={permission.id} className={permission.id === 4 || permission.id === 1 ? 'volt-wired__option-block' : undefined}>
                            <WiredCheckboxOption
                                label={l(permission.key)}
                                checked={!!permissions[permission.id]}
                                last={index === PERMISSIONS.length - 1}
                                onChange={(selected) => setPermission(permission.id, selected)}
                            />
                            {permission.id === 4 && (
                                <div className="volt-wired__option-extra">
                                    <WiredText soft wrap text={l('cinematic.allow_skip.info')} />
                                </div>
                            )}
                            {permission.id === 1 && (
                                <div className="volt-wired__option-extra">
                                    <WiredCheckboxOption
                                        label={l('cinematic.allow_chat')}
                                        checked={chatEnabled}
                                        disabled={!permissions[1]}
                                        last={true}
                                        onChange={setChatEnabled}
                                    />
                                </div>
                            )}
                        </div>
                    ))}
                </WiredCheckboxGroup>
            </WiredSection>
            <WiredSection title={l('cinematic.camera')}>
                <WiredLabelledNumber
                    label="wiredfurni.params.cinematic.initial_zoom"
                    value={zoom}
                    min={ZOOM_MIN}
                    max={ZOOM_MAX}
                    precision={2}
                    onChange={setZoom}
                />
                <WiredLabelledNumber label="wiredfurni.params.cinematic.zoom_duration" value={zoomMs} min={0} max={20000} onChange={setZoomMs} />
            </WiredSection>
        </CinematicView>
    );
};

/** `wf_act_cine_stop_camera` (70): ints [zoomBackMs, stopEffects]. */
export const WiredActionCinematicStopView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [zoomBackMs, setZoomBackMs] = useState(800);
    const [stopEffects, setStopEffects] = useState(true);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, [800, 1]);

        setZoomBackMs(clampInt(data[0], 0, 20000, 800));
        setStopEffects(data[1] !== 0);
    }, [trigger]);

    const save = () => {
        setIntParams([zoomBackMs, stopEffects ? 1 : 0]);
        setStringParam('');
    };

    return (
        <CinematicView save={save}>
            <WiredSection title={l('cinematic.camera')}>
                <WiredLabelledNumber label="wiredfurni.params.cinematic.zoom_back_duration" value={zoomBackMs} min={0} max={20000} onChange={setZoomBackMs} />
                <WiredCheckboxOption label={l('cinematic.stop_effects')} checked={stopEffects} last={true} onChange={setStopEffects} />
            </WiredSection>
        </CinematicView>
    );
};

/** `wf_act_cine_camera_shake` (71): ints [durationMs, strengthPx]. */
export const WiredActionCinematicShakeView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [durationMs, setDurationMs] = useState(1000);
    const [strength, setStrength] = useState(8);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, [1000, 8]);

        setDurationMs(clampInt(data[0], 0, 60000, 1000));
        setStrength(clampInt(data[1], 1, 20, 8));
    }, [trigger]);

    const save = () => {
        setIntParams([durationMs, strength]);
        setStringParam('');
    };

    return (
        <CinematicView save={save}>
            <WiredSection title={l('cinematic.shake')}>
                <WiredLabelledNumber label="wiredfurni.params.cinematic.duration" value={durationMs} min={0} max={60000} onChange={setDurationMs} />
                <WiredLabelledNumber label="wiredfurni.params.cinematic.shake_strength" value={strength} min={1} max={20} onChange={setStrength} />
            </WiredSection>
        </CinematicView>
    );
};

/** `wf_act_cine_zoom_camera` (74): ints [durationMs, zoomX100]. */
export const WiredActionCinematicZoomView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [durationMs, setDurationMs] = useState(800);
    const [zoom, setZoom] = useState(200);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, [800, 200]);

        setDurationMs(clampInt(data[0], 0, 20000, 800));
        setZoom(clampInt(data[1], ZOOM_MIN, ZOOM_MAX, 200));
    }, [trigger]);

    const save = () => {
        setIntParams([durationMs, zoom]);
        setStringParam('');
    };

    return (
        <CinematicView save={save}>
            <WiredSection title={l('cinematic.camera')}>
                <WiredLabelledNumber label="wiredfurni.params.cinematic.duration" value={durationMs} min={0} max={20000} onChange={setDurationMs} />
                <WiredLabelledNumber label="wiredfurni.params.cinematic.zoom" value={zoom} min={ZOOM_MIN} max={ZOOM_MAX} precision={2} onChange={setZoom} />
            </WiredSection>
        </CinematicView>
    );
};

/** Merged 0 is the furni-or-user target, merged 1 the viewers (users only). */
const TargetAndViewers: FC<{ title: string; targetIsUser: boolean; onTargetChange: (isUser: boolean) => void }> = ({ title, targetIsUser, onTargetChange }) => {
    const slots = useWiredSourceSlots();

    return (
        <>
            <WiredCinematicTargetSection title={title} targetIsUser={targetIsUser} onTargetChange={onTargetChange} furniSlot={0} userSlot={1} />
            <WiredMergedSourceSection
                scope="users"
                title="wiredfurni.params.cinematic.viewers"
                userSlot={0}
                userSource={slots.users(0)}
                onChangeUsers={(value) => slots.setUsers(0, value)}
            />
        </>
    );
};

/** `wf_act_cine_move_camera` (72): ints [durationMs, easing, targetIsUser]. */
export const WiredActionCinematicMoveView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [durationMs, setDurationMs] = useState(800);
    const [easing, setEasing] = useState(1);
    const [targetIsUser, setTargetIsUser] = useState(false);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, [800, 1, 0]);

        setDurationMs(clampInt(data[0], 100, 20000, 800));
        setEasing(clampInt(data[1], 0, 4, 1) || 1);
        setTargetIsUser(data[2] !== 0);
    }, [trigger]);

    const save = () => {
        setIntParams([durationMs, easing, targetIsUser ? 1 : 0]);
        setStringParam('');
    };

    return (
        <CinematicView
            save={save}
            furni={true}
            footer={<TargetAndViewers title="wiredfurni.params.cinematic.subject" targetIsUser={targetIsUser} onTargetChange={setTargetIsUser} />}
        >
            <WiredSection title={l('cinematic.movement')}>
                <WiredDropdown
                    value={easing}
                    onChange={setEasing}
                    caption={l('cinematic.movement')}
                    options={[1, 2, 3, 4].map((id) => ({ id, label: l(`cinematic.easing.${id}`) }))}
                />
                <WiredLabelledNumber label="wiredfurni.params.cinematic.duration" value={durationMs} min={100} max={20000} onChange={setDurationMs} />
            </WiredSection>
        </CinematicView>
    );
};

/** `wf_act_cine_follow_object` (73, default furni) and `wf_act_cine_close_speech` (86, default user): ints [targetIsUser]. */
export const WiredActionCinematicTargetView: FC<{ title: string; defaultIsUser: boolean }> = ({ title, defaultIsUser }) => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [targetIsUser, setTargetIsUser] = useState(defaultIsUser);

    useEffect(() => {
        if (trigger) setTargetIsUser(readCinematicInts(trigger.intData, [defaultIsUser ? 1 : 0])[0] !== 0);
    }, [trigger, defaultIsUser]);

    const save = () => {
        setIntParams([targetIsUser ? 1 : 0]);
        setStringParam('');
    };

    return <CinematicView save={save} furni={true} footer={<TargetAndViewers title={title} targetIsUser={targetIsUser} onTargetChange={setTargetIsUser} />} />;
};

const FX_TYPES = [0, 1, 2, 3, 4, 5, 6, 8, 9];
const FX_NEEDS_CONTROL = [2, 3, 9];
const FX_CAN_STAY = [1, 2, 6, 9];
const FX_CLEAR = 8;
const FX_SHOCK = 5;

/** `wf_act_cine_camera_fx` (75): ints [type, durationMs (0 stays active), strength, shake]. */
export const WiredActionCinematicFxView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null } = useWired();
    const [type, setType] = useState(0);
    const [durationMs, setDurationMs] = useState(1000);
    const [stayActive, setStayActive] = useState(false);
    const [strength, setStrength] = useState(50);
    const [shake, setShake] = useState(false);
    const canStay = FX_CAN_STAY.includes(type);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, [0, 1000, 50, 0]);
        const nextType = FX_TYPES.includes(data[0]) ? data[0] : 0;
        const duration = data[1] ?? 0;

        setType(nextType);
        setDurationMs(duration > 0 ? clampInt(duration, 1000, 60000, 1000) : 1000);
        setStayActive(duration === 0 && FX_CAN_STAY.includes(nextType));
        setStrength(clampInt(data[2], 0, 100, 50));
        setShake(data[3] !== 0);
    }, [trigger]);

    const changeType = (next: number) => {
        setType(next);

        if (!FX_CAN_STAY.includes(next)) setStayActive(false);
    };

    const save = () => {
        setIntParams([type, stayActive && canStay ? 0 : durationMs, strength, shake ? 1 : 0]);
        setStringParam('');
    };

    return (
        <CinematicView save={save}>
            <WiredSection title={l('cinematic.fx.type')}>
                <WiredDropdown
                    value={type}
                    onChange={changeType}
                    caption={l('cinematic.fx.type')}
                    options={FX_TYPES.map((id) => ({ id, label: l(`cinematic.fx.${id}`) }))}
                />
                {FX_NEEDS_CONTROL.includes(type) && <WiredText wrap color={WIRED_WARNING_TEXT_COLOR} text={l('cinematic.fx.camera_control_warning')} />}
            </WiredSection>
            <WiredSection title={l('cinematic.fx.settings')}>
                <WiredRadioGroup
                    name="cinematic-fx-duration"
                    value={stayActive ? 1 : 0}
                    onChange={(id) => setStayActive(id === 1)}
                    options={[
                        {
                            id: 0,
                            label: l('cinematic.duration'),
                            // AIR moves the label by 1px each time a row below it is shown or hidden; both rows start shown.
                            inlineOffset: type === FX_CLEAR || type === FX_SHOCK ? 2 : 1,
                            inlineExtra: (
                                <WiredNumberInput
                                    ariaLabel={l('cinematic.duration')}
                                    width={45}
                                    value={durationMs}
                                    min={1000}
                                    max={60000}
                                    onChange={setDurationMs}
                                />
                            )
                        },
                        { id: 1, label: l('cinematic.fx.duration.stay_active'), disabled: !canStay }
                    ]}
                />
                {type !== FX_CLEAR && (
                    <WiredLabelledNumber label="wiredfurni.params.cinematic.fx.strength" value={strength} min={0} max={100} onChange={setStrength} />
                )}
                {type === FX_SHOCK && <WiredCheckboxOption label={l('cinematic.fx.shake')} checked={shake} onChange={setShake} />}
            </WiredSection>
        </CinematicView>
    );
};
