import { GetSoundManager, getTraxSampleId } from '@volt/renderer';
import { FC, useEffect, useRef, useState } from 'react';
import { LocalizeText, WiredFurniType } from '../../../../../api';
import traxModule from '../../../../../assets/images/cinematic/trax-module.png';
import traxModuleIcons from '../../../../../assets/images/cinematic/trax-module-icons.png';
import { useWired } from '../../../../../hooks';
import { WiredAdvancedSourceRows } from '../../WiredAdvancedSourceRows';
import { WiredButtonRow } from '../../WiredButtonRow';
import { WiredRadioGroup } from '../../WiredOptions';
import { WiredSection } from '../../WiredSection';
import { WiredText } from '../../WiredText';
import { WiredActionBaseView } from '../WiredActionBaseView';
import {
    isWiredOperandValid,
    readCinematicInts,
    readWiredOperand,
    WiredOperand,
    WiredOperandSection,
    wiredOperandInts,
    wiredOperandVariable
} from './WiredCinematicParts';
import { DEFAULT_TRAX_PACK, TRAX_PACK_IDS, TraxPackIcon, WiredTraxPackPickerView } from './WiredTraxPackPickerView';

const BUTTON_COLOR = '#efb100';
const SELECTED_COLOR = '#ffd051';
/** The one pack with a black colour shows its picked button in dark grey. */
const DARK_PACK = 32;
const SELECTED_DARK_COLOR = '#444444';
const DEFAULTS = [DEFAULT_TRAX_PACK, 0, 1, -20, 0, 0];

let images: Promise<[HTMLImageElement, HTMLImageElement]> | null = null;

const loadImage = (src: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();

        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = src;
    });

const loadImages = () => (images ??= Promise.all([loadImage(traxModule), loadImage(traxModuleIcons)]));

/** A 21x21 module button: a rounded colour fill, the module frame, then icon n of the strip. */
const TraxPreviewButton: FC<{ index: number; selected: boolean; packId: number; onClick: () => void }> = ({ index, selected, packId, onClick }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let cancelled = false;

        loadImages()
            .then(([module, icons]) => {
                const context = canvasRef.current?.getContext('2d');

                if (cancelled || !context) return;

                context.clearRect(0, 0, 21, 21);
                context.fillStyle = selected ? (packId === DARK_PACK ? SELECTED_DARK_COLOR : SELECTED_COLOR) : BUTTON_COLOR;
                context.fillRect(4, 0, 13, 21);
                context.fillRect(0, 4, 21, 13);
                context.fillRect(2, 2, 17, 17);
                context.drawImage(module, 0, 0);
                context.drawImage(icons, (index - 1) * 19, 0, 19, 19, 1, 1, 19, 19);
            })
            .catch(() => undefined);

        return () => {
            cancelled = true;
        };
    }, [index, selected, packId]);

    return (
        <button
            type="button"
            title={LocalizeText('wiredfurni.params.trax_sound.preview', ['index'], [String(index)])}
            style={{ width: 21, height: 21, padding: 0, border: 0, background: 'transparent', cursor: 'pointer' }}
            onClick={onClick}
        >
            <canvas ref={canvasRef} width={21} height={21} style={{ display: 'block', imageRendering: 'pixelated' }} />
        </button>
    );
};

/**
 * `wf_act_play_trax_sound` (85): ints [packId, sample option/number/target, packSource, audience], variables [sampleVariable].
 * Furni 0 is the custom Trax furni, users 0 the audience, merged 0 (furni 1, users 1) the sample variable holder.
 */
export const WiredActionPlayTraxSoundView: FC<{}> = () => {
    const { trigger = null, setIntParams = null, setStringParam = null, setVariableIds = null } = useWired();
    const [packId, setPackId] = useState(DEFAULT_TRAX_PACK);
    const [sample, setSample] = useState<WiredOperand>(() => readWiredOperand(DEFAULTS, 1, undefined, 1, 9));
    const [packSource, setPackSource] = useState(0);
    const [audience, setAudience] = useState(0);
    const [candidate, setCandidate] = useState(0);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [sampleValid, setSampleValid] = useState(true);

    useEffect(() => {
        if (!trigger) return;

        const data = readCinematicInts(trigger.intData, DEFAULTS);

        setPackId(TRAX_PACK_IDS.includes(data[0]) ? data[0] : DEFAULT_TRAX_PACK);
        setSample(readWiredOperand(data, 1, trigger.variableIds?.[0], 1, 9));
        setPackSource(data[4] === 1 ? 1 : 0);
        setAudience(data[5] === 1 ? 1 : 0);
        setCandidate(0);
        setPickerOpen(false);
        setSampleValid(true);
    }, [trigger]);

    useEffect(() => () => GetSoundManager().stopWiredPreview(), []);

    const changePack = (next: number) => {
        GetSoundManager().stopWiredPreview();
        setPackId(next);
        setCandidate(0);
    };

    const preview = (index: number) => {
        GetSoundManager().stopWiredPreview();
        setCandidate(index);
        GetSoundManager().playWiredSample(getTraxSampleId(packId, index));
    };

    const useSample = () => {
        if (!candidate) return;

        setSample((current) => ({ ...current, option: 0, literal: candidate }));
        setPackSource(0);
    };

    const validate = () => TRAX_PACK_IDS.includes(packId) && sampleValid && isWiredOperandValid(sample, 1, 9);

    const save = () => {
        setIntParams([packId, ...wiredOperandInts(sample), packSource, audience]);
        setVariableIds([wiredOperandVariable(sample)]);
        setStringParam('');
    };

    return (
        <>
            <WiredActionBaseView
                hasSpecialInput={true}
                nativeLayout={true}
                showSelection={false}
                requiresFurni={WiredFurniType.STUFF_SELECTION_OPTION_BY_ID}
                save={save}
                validate={validate}
                footer={
                    <WiredAdvancedSourceRows
                        rows={[
                            { kind: 'furni', slot: 0, title: 'wiredfurni.params.trax_sound.custom_pack', disabled: packSource === 0, pickCount: true },
                            { kind: 'users', slot: 0, title: 'wiredfurni.params.trax_sound.audience', disabled: audience === 0 }
                        ]}
                    />
                }
            >
                <WiredSection>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <TraxPackIcon packId={packId} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <WiredButtonRow
                                buttons={[{ id: 'pick', label: LocalizeText('wiredfurni.params.trax_sound.pick_pack'), onClick: () => setPickerOpen(true) }]}
                            />
                        </div>
                    </div>
                    <WiredText bold text={LocalizeText('wiredfurni.params.trax_sound.sample')} />
                    <WiredOperandSection
                        title={LocalizeText('wiredfurni.params.trax_sound.sample')}
                        recentScope="trax-sound-sample"
                        operand={sample}
                        min={1}
                        max={9}
                        furniSlot={1}
                        userSlot={1}
                        onChange={setSample}
                        onValidityChange={setSampleValid}
                    />
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                            {[0, 1, 2].map((row) => (
                                <div key={row} style={{ display: 'flex', gap: 3 }}>
                                    {[1, 2, 3].map((column) => {
                                        const index = row * 3 + column;

                                        return (
                                            <TraxPreviewButton
                                                key={index}
                                                index={index}
                                                packId={packId}
                                                selected={candidate === index}
                                                onClick={() => preview(index)}
                                            />
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <WiredButtonRow
                                buttons={[
                                    { id: 'use', label: LocalizeText('wiredfurni.params.trax_sound.use_sample'), disabled: !candidate, onClick: useSample }
                                ]}
                            />
                        </div>
                    </div>
                </WiredSection>
                <WiredSection title={LocalizeText('wiredfurni.params.trax_sound.pack_source')}>
                    <WiredRadioGroup
                        name="trax-pack-source"
                        value={packSource}
                        onChange={setPackSource}
                        options={[
                            {
                                id: 0,
                                label: LocalizeText('wiredfurni.params.trax_sound.configured'),
                                extra: <WiredText soft wrap text={LocalizeText('wiredfurni.params.trax_sound.pack_required')} />
                            },
                            { id: 1, label: LocalizeText('wiredfurni.params.trax_sound.custom_pack') }
                        ]}
                    />
                </WiredSection>
                <WiredSection title={LocalizeText('wiredfurni.params.trax_sound.audience')}>
                    <WiredRadioGroup
                        name="trax-audience"
                        value={audience}
                        onChange={setAudience}
                        options={[
                            { id: 0, label: LocalizeText('wiredfurni.params.trax_sound.everyone') },
                            { id: 1, label: LocalizeText('wiredfurni.params.trax_sound.custom_audience') }
                        ]}
                    />
                </WiredSection>
            </WiredActionBaseView>
            {pickerOpen && (
                <WiredTraxPackPickerView
                    onPick={(next) => {
                        changePack(next);
                        setPickerOpen(false);
                    }}
                    onClose={() => setPickerOpen(false)}
                />
            )}
        </>
    );
};
