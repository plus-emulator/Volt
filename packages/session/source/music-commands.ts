import {
  encodeAddDisc,
  encodeRemoveDisc,
  encodeRequestCurrentSong,
  encodeRequestDiscs,
  encodeRequestOfficialSong,
  encodeRequestPlaylist,
  encodeRequestSongs,
  encodeUseFurniture,
  type IncomingPacket,
} from '@volt/protocol';
import type { Music } from '@volt/world';
import type { PacketSender } from './packet-sender.ts';

const MOST_SONGS_PER_REQUEST = 100;
const FIRST_POSITION = 0;

const SONG_CHANGES: ReadonlySet<IncomingPacket['kind']> = new Set(['playlistListed', 'discsListed', 'songStarted']);

export class MusicCommands {
  readonly music: Music;
  readonly #send: PacketSender;

  constructor(music: Music, send: PacketSender) {
    this.music = music;
    this.#send = send;
  }

  follow(packet: IncomingPacket): void {
    if (packet.kind === 'roomEntered') this.#send(encodeRequestCurrentSong());
    if (packet.kind === 'officialSongFound') this.#requestUnknownSongs(packet.songId);
    if (SONG_CHANGES.has(packet.kind)) this.#requestUnknownSongs();
  }

  readonly requestTracks = (): void => {
    this.#send(encodeRequestPlaylist());
    this.requestDiscs();
  };

  readonly requestDiscs = (): void => this.#send(encodeRequestDiscs());

  readonly requestOfferedSong = (songKey: string): void => {
    const songId = Number(songKey);
    if (songId > 0) this.#requestUnknownSongs(songId);
    else this.#send(encodeRequestOfficialSong({ code: songKey }));
  };

  readonly play = (furnitureId: number, position: number): void => {
    if (this.music.playback) this.stop(furnitureId);
    this.#send(encodeUseFurniture({ furnitureId, parameter: position }));
  };

  readonly stop = (furnitureId: number): void => {
    this.#send(encodeUseFurniture({ furnitureId, parameter: FIRST_POSITION }));
  };

  readonly addDisc = (discId: number): void => {
    const position = this.music.playlist?.tracks.length ?? FIRST_POSITION;
    this.#send(encodeAddDisc({ discId, position }));
  };

  readonly removeDisc = (position: number): void => {
    this.#send(encodeRemoveDisc({ position }));
  };

  #requestUnknownSongs(offeredSongId?: number): void {
    const songIds = this.music.askForUnknownSongs(offeredSongId);
    for (let start = 0; start < songIds.length; start += MOST_SONGS_PER_REQUEST) {
      this.#send(encodeRequestSongs({ songIds: songIds.slice(start, start + MOST_SONGS_PER_REQUEST) }));
    }
  }
}
