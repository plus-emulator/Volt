const PALETTES: Readonly<Record<string, string>> = {
  artdeco1: '672913 A73E18 EB840C E9C258 669933',
  classic: 'FFFFFF F7EBBC ABD0D2 5EAAF8 835AB1 AC5AB1 FF99BC 525252 672913 E14218 FF9900 FFD837 92D13D 007223',
  standard:
    'FFFFFF AEF0D8 99FFCC 00E9E5 00F8FD A1E8FD ABD0D2 BCC0C4 F5D1B3 FDE1B1 F7EBBC FDD97E FFD837 DBF96F BAFA00 9ABD00 ' +
    '8AAE00 92D13D B6FA70 4EFA99 52DA50 00BA00 00AA00 00A943 007900 007223 005900 2E632E 0D380C 336666 004059 525252 ' +
    '778084 008895 2CBFFF 5EAAF8 BCB7FF DDB6FE FEB6FE F5BFE1 FF99BC FF7852 E14218 FF3600 E76000 FF9900 FEA13D AD8100 ' +
    '666600 513100 6F3D0C 672913 8D1600 AE0024 E7005F FF549C AC5AB1 835AB1 6685FF 0085FF 0074FF 9C73FF FE72FF DE00D7 ' +
    '96008E 3F1BC7 0000C8 683EFF 0000FF',
  grass: 'B0B1AE 6AB18E 57832E 30B106 929E12 B19626 B15501',
  industrial: '545B5B 3C412F 3D3432 262C31 383F55',
  metal: '8F9B9B 676F51 695955 414B53 606B92',
  metalcrate: 'BBBBBB B5AC8A 7D989A 457DB6 604282 7E4282 BB708A 3C3C3C 4B1E0E A53012 BB7000 BB9E28 6B992D 00541A',
  redbrick: 'CECECE C7BE98 8AA8A9 4C89C8 6A498F 8B498F CE7B98 424242 53210F B63513 CE7B00 CEAE2C 76A931 005C1C',
  sand: 'F7EBBC C29655 7E5C1D 95701D CB8233 E1A53A F0C833',
  stone: 'D0D0D0 C9C099 8BAAAB 4D8BCA 6B4990 8C4990 D07D99 434343 54210F B73614 D07D00 D0B02D 77AA32 005D1D',
  water: '336666 0069A6 5EAAF8 7AD8FF 99FFCC E14218',
  wood: '636568 667660 5A5045 7F603B 714A23 7D3822',
};

const PALETTES_BY_CLASS: Readonly<Record<string, string>> = {
  bc_block_artdeco1_recolorable: 'artdeco1',
  bc_block_glass_recolorable: 'classic',
  bc_block_grass_recolorable: 'grass',
  bc_block_industrial_recolorable: 'industrial',
  bc_block_marble_recolorable: 'classic',
  bc_block_metalgrip_recolorable: 'metal',
  bc_block_redbrick_recolorable: 'redbrick',
  bc_block_sand_recolorable: 'sand',
  bc_block_water_recolorable: 'water',
  bc_block_wool_recolorable: 'classic',
  bc_flowerhedge_recolorable: 'classic',
  bc_lavarock_recolorable: 'classic',
  bc_metalcrate_recolorable: 'metalcrate',
  bc_stone_recolorable: 'stone',
  bc_terra_recolorable: 'classic',
  bc_tile_recolorable: 'classic',
  bc_wood_recolorable: 'wood',
};

export const findRecolorPalette = (className: string): readonly string[] =>
  (PALETTES[PALETTES_BY_CLASS[className] ?? 'standard'] ?? '').split(' ');
