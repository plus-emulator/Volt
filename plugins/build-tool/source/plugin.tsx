import type { Plugin } from '@volt/plugin-api';
import { createEffect, createSignal } from 'solid-js';
import { BuildPanel } from './build-panel/build-panel.tsx';
import { createBuildTool } from './build-tool.ts';
import { askSelect, askSelectArea } from './generated/messages.ts';

export const plugin: Plugin = {
  activate: (hotel) => {
    const { picking, state } = hotel;
    const [isPicking, setIsPicking] = createSignal(true);
    const tool = createBuildTool(hotel);
    const panel = hotel.addPanel({
      id: 'build',
      title: hotel.text('title'),
      component: () => <BuildPanel hotel={hotel} tool={tool} isPicking={isPicking()} onPickingChange={setIsPicking} />,
    });
    hotel.links.handle('open', panel.open);
    const isInRoom = (): boolean => state.visit().phase !== 'outside';
    hotel.addToolbarButton({
      id: 'build',
      place: 'roomTools',
      title: hotel.text('title'),
      iconUrl: hotel.locateFile('icon.png'),
      isVisible: isInRoom,
      onPress: () => (panel.isOpen() ? panel.close() : panel.open()),
    });

    createEffect(isInRoom, (hasRoom) => {
      tool.forgetReport();
      if (!hasRoom) panel.close();
    });

    createEffect(
      () => panel.isOpen() && isPicking(),
      (canPick) => {
        if (!canPick) return undefined;
        const stopFurniture = picking.pickFurniture(({ id, kind }) => {
          if (kind === 'floor') void tool.run(askSelect({ furni: id }));
        });
        const stopArea = picking.pickArea((area) => void tool.run(askSelectArea(area)), 'shiftDrag');
        return () => {
          stopFurniture();
          stopArea();
        };
      },
    );

    createEffect(
      () => (panel.isOpen() ? tool.selection().furni : []),
      (selectedIds) =>
        picking.highlight(
          selectedIds.map((id) => ({ kind: 'floor', id })),
          'picked',
        ),
    );
  },
};
