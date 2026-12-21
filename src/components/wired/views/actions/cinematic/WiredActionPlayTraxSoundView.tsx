import { ColorConverter, GetSoundManager, getTraxSampleId } from '@volt/renderer';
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

/** TraxSoundSamplePreset.PACK_COLORS, in TRAX_PACK_IDS order. */
const PACK_COLORS = [
    6802640, 6802640, 13408512, 6737049, 16737894, 6724044, 4473924, 12303291, 16763955, 16751103, 8912896, 5592405, 10053171, 13395507, 13421670,
    6724095, 6710835, 13382451, 16724787, 6736896, 6724095, 3381555, 4473924, 6737151, 6710886, 3355443, 16764006, 13382604, 16763904, 16724736,
    13158, 16764159, 6697728, 0, 6710886, 4473924, 10079334, 16764006, 15658734, 4473924, 10079436, 26163, 4473924, 4473924, 3355443, 3355443,
    7829367, 3355494, 4473924, 16750848, 16763904, 4473924, 15658734, 10027263, 6710937, 3355494, 16763955, 16711935, 13395456, 52428, 47872,
    13408512, 6737151, 13421670, 3355392, 6723942, 6723840, 10053171, 6723840, 10079283, 15658734, 14483456, 1205191, 6802640
];
const FALLBACK_COLOR = 0xefb100;
const SELECTED_BLACK_COLOR = 0x444444;

const hex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** A pad shows its pack colour; the previewed pad is that colour made 1.4 times lighter (Util.lightenColor), or dark grey for a black pack. */
const padColor = (packId: number, selected: boolean) => {
    const color = PACK_COLORS[TRAX_PACK_IDS.indexOf(packId)] ?? FALLBACK_COLOR;

    if (!selected) return hex(color);
    if (color === 0) return hex(SELECTED_BLACK_COLOR);

    const hsl = ColorConverter.rgbToHSL(color);

    return hex(ColorConverter.hslToRGB((hsl & ~0xff) | Math.min(255, Math.trunc((hsl & 0xff) * 1.4))));
};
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
                context.fillStyle = padColor(packId, selected);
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
                            { kind: 'furni', slot: 0, title: 'wiredfurni.params.trax_sound.custom_pack', disabled: packSource === 0, pickCount: true, selectionToggle: true },
                            { kind: 'users', slot: 0, title: 'wiredfurni.params.trax_sound.audience', disabled: audience === 0 }
                        ]}
                    />
                }
            >
                <WiredSection>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, paddingTop: 5 }}>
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
                    {/* Both halves of this row stretch alike (SimpleListViewPreset), so the button takes the right half. */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, round(down, calc((100% - 5px) / 2), 1px))', gap: 5, paddingBottom: 5 }}>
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
                        <div style={{ minWidth: 0, marginTop: 23 }}>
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
