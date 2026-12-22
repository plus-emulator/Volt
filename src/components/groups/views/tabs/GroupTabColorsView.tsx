import { ColorConverter, GroupSaveColorsComposer } from '@volt/renderer';
import { Dispatch, FC, SetStateAction, useCallback, useEffect, useState } from 'react';
import { GroupBadgePart, IGroupCustomize, IGroupData, LocalizeText, SendMessageComposer } from '../../../../api';
import { useGroup } from '../../../../hooks';
import { GroupColorChip } from '../GroupBadgeCreatorView';
import { useGroupAlert } from '../GroupNativeAlertView';
import { GroupBox, GroupButton, GroupSwatch, GroupText } from '../GroupNativeLayout';

interface GroupTabColorsViewProps {
    /** The colours the Reset button puts back; a new group has no such button. */
    savedColors?: number[];
    groupData: IGroupData;
    setGroupData: Dispatch<SetStateAction<IGroupData>>;
    setCloseAction: Dispatch<SetStateAction<{ action: () => boolean }>>;
}

/** GuildEditorData.findClosestColor. */
const findClosestColorId = (color: string, colors: { id: number; color: string }[]) => {
    const toLab = (hex: string) => ColorConverter.rgb2CieLab(parseInt(hex, 16));
    const target = toLab(color);
    let closestId = 0;
    let closestDistance = Number.MAX_VALUE;

    for (const entry of colors) {
        const lab = toLab(entry.color);
        const distance = (lab.x - target.x) ** 2 + (lab.y - target.y) ** 2 + (lab.z - target.z) ** 2;

        if (distance >= closestDistance) continue;

        closestDistance = distance;
        closestId = entry.id;
    }

    return closestId;
};

let hasShownColors = false;

/**
 * A new group starts with the group colours closest to its badge: the top part for the primary and the base for the secondary colour.
 * Once the colours were shown, for any group, it starts with the first colour of each list.
 */
const getStartColors = (badgeParts: GroupBadgePart[], { badgePartColors, groupColorsA, groupColorsB }: IGroupCustomize) => {
    if (hasShownColors) return [groupColorsA[0].id, groupColorsB[0].id];

    const getPartColor = (part: GroupBadgePart) => (badgePartColors.find((color) => color.id === part?.color) ?? badgePartColors[0]).color;

    return [
        findClosestColorId(getPartColor(badgeParts.findLast((part) => part.key !== 0)), groupColorsA),
        findClosestColorId(getPartColor(badgeParts[0]), groupColorsB)
    ];
};

// step_cont_3 sits at client y=110.
const STEP_Y = 110;

export const GroupTabColorsView: FC<GroupTabColorsViewProps> = (props) => {
    const { savedColors = null, groupData = null, setGroupData = null, setCloseAction = null } = props;
    const [colors, setColors] = useState<number[]>(null);
    const { groupCustomize = null } = useGroup();
    const showAlert = useGroupAlert();

    const getGroupColor = (colorIndex: number) => {
        if (!groupCustomize || !colors) return '000000';

        const list = colorIndex === 0 ? groupCustomize.groupColorsA : groupCustomize.groupColorsB;
        const found = list?.find((color) => color.id === colors[colorIndex]);

        return found ? found.color : '000000';
    };

    const selectColor = (colorIndex: number, colorId: number) => {
        setColors((prevValue) => {
            const newColors = [...prevValue];

            newColors[colorIndex] = colorId;

            return newColors;
        });
    };

    const saveColors = useCallback(() => {
        if (!groupData) return false;
        if (!colors || !groupCustomize?.groupColorsA?.some(color => color.id === colors[0]) || !groupCustomize?.groupColorsB?.some(color => color.id === colors[1]))
        {
            showAlert({ title: LocalizeText('group.edit.error.title'), message: LocalizeText('group.edit.error.no.color.selected') });
            return false;
        }

        if (groupData.groupId <= 0) {
            setGroupData((prevValue) => {
                const newValue = { ...prevValue };

                newValue.groupColors = [...colors];

                return newValue;
            });

            return true;
        }

        SendMessageComposer(new GroupSaveColorsComposer(groupData.groupId, colors[0], colors[1]));
        setGroupData(prevValue => ({ ...prevValue, groupColors: [...colors] }));

        return true;
    }, [groupData, colors, setGroupData, groupCustomize, showAlert]);

    useEffect(() => {
        if (colors) hasShownColors = true;
    }, [colors]);

    useEffect(() => {
        if (!groupCustomize?.badgePartColors?.length || !groupCustomize.groupColorsA.length || !groupCustomize.groupColorsB.length || (groupData.groupColors && groupData.groupColors.length)) return;

        const groupColors = getStartColors(groupData.groupBadgeParts, groupCustomize);

        setGroupData((prevValue) => {
            return { ...prevValue, groupColors };
        });
    }, [groupCustomize, groupData.groupColors, groupData.groupBadgeParts, setGroupData]);

    useEffect(() => {
        if (groupData.groupId <= 0) {
            setColors(groupData.groupColors ? [...groupData.groupColors] : null);

            return;
        }

        setColors(groupData.groupColors);
    }, [groupData.groupId, groupData.groupColors]);

    useEffect(() => {
        setCloseAction({ action: saveColors });

        return () => setCloseAction(null);
    }, [setCloseAction, saveColors]);

    if (!colors) return null;

    return (
        <div className="volt-group-native__step-body" style={{ top: STEP_Y }}>
            <GroupText align="center" text={LocalizeText('group.edit.color.guild.color')} textStyle="u_bold" width={92} x={13} y={8} />
            <GroupBox height={46} kind="outline" width={92} x={13} y={29}>
                <GroupBox height={38} kind="tan" width={84} x={4} y={4}>
                    <GroupSwatch color={getGroupColor(0)} x={4} y={4} />
                    <GroupSwatch color={getGroupColor(1)} x={44} y={4} />
                </GroupBox>
            </GroupBox>
            {savedColors && <GroupButton height={29} label={LocalizeText('group.edit.reset.color')} width={90} x={15} y={85} onClick={() => setColors([...savedColors])} />}
            <GroupText align="center" text={LocalizeText('group.edit.color.primary.color')} textStyle="u_bold" width={142} x={128} y={8} />
            <GroupText align="center" text={LocalizeText('group.edit.color.secondary.color')} textStyle="u_bold" width={100} x={280} y={8} />
            <GroupBox height={277} kind="dark" width={142} x={128} y={29}>
                <div className="volt-group-native__color-grid" style={{ left: 3, top: 3, width: 138, gridTemplateColumns: 'repeat(9, 15px)' }}>
                    {groupCustomize?.groupColorsA.map((item) => (
                        <GroupColorChip key={item.id} color={item.color} selected={colors[0] === item.id} onSelect={() => selectColor(0, item.id)} />
                    ))}
                </div>
            </GroupBox>
            <GroupBox height={277} kind="dark" width={96} x={280} y={29}>
                <div className="volt-group-native__color-grid" style={{ left: 3, top: 3, width: 94, gridTemplateColumns: 'repeat(6, 15px)' }}>
                    {groupCustomize?.groupColorsB.map((item) => (
                        <GroupColorChip key={item.id} color={item.color} selected={colors[1] === item.id} onSelect={() => selectColor(1, item.id)} />
                    ))}
                </div>
            </GroupBox>
        </div>
    );
};
