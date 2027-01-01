import type { Playback, Song, SoundCue, Volumes } from '@volt/world';
import { SongPlayer, type SongPreview } from './song-player.ts';
import { SoundLibrary } from './sound-library.ts';
import { SoundMixer } from './sound-mixer.ts';

interface SoundAddresses {
  readonly soundUrl: string;
  readonly sampleUrl: string;
}

const MOST_SAMPLES_AT_ONCE = 6;
const ECHO_MILLISECONDS = 30;

export class SoundPlayer {
  readonly #addresses: SoundAddresses;
  readonly #mixer: SoundMixer;
  readonly #library: SoundLibrary;
  readonly #songPlayer: SongPlayer;
  readonly #samples = new Set<AudioBufferSourceNode>();
  readonly #lastPlayedAt = new Map<number, number>();
  #visitNumber = 0;

  constructor(context: AudioContext, addresses: SoundAddresses) {
    this.#addresses = addresses;
    this.#mixer = new SoundMixer(context, () => this.#songPlayer.resume());
    this.#library = new SoundLibrary(this.#mixer.decode);
    this.#songPlayer = new SongPlayer(this.#mixer, (sampleId) => this.#loadSample(sampleId));
  }

  changeVolumes(volumes: Volumes): void {
    this.#mixer.changeVolumes(volumes);
  }

  async play(cue: SoundCue): Promise<void> {
    if (this.#mixer.isInterrupted) return;
    if (cue.kind === 'sample') await this.#playSample(cue);
    else await this.#playFile(cue);
  }

  prepareSong(song: Song): void {
    this.#songPlayer.prepare(song);
  }

  async playSong(song: Song, playback: Playback | SongPreview): Promise<void> {
    await this.#songPlayer.play(song, playback);
  }

  stopSong(): void {
    this.#songPlayer.stop();
  }

  leaveRoom(): void {
    this.#visitNumber += 1;
    this.#lastPlayedAt.clear();
    this.#songPlayer.clear();
    for (const source of this.#samples) source.stop();
  }

  async #playFile(cue: Exclude<SoundCue, { readonly kind: 'sample' }>): Promise<void> {
    const sound = await this.#library.load(cue.kind === 'file' ? cue.url : this.#locateHotelSound(cue.name));
    const { owner } = cue;
    if (!sound || owner?.isSilenced) return;
    const source = this.#mixer.start(sound, { channel: 'hotel' });
    const release = owner?.hold(() => source.stop());
    if (release) source.addEventListener('ended', release);
  }

  async #playSample({ channel, sampleId, speed }: Extract<SoundCue, { readonly kind: 'sample' }>): Promise<void> {
    const now = performance.now();
    if (now - (this.#lastPlayedAt.get(sampleId) ?? 0) <= ECHO_MILLISECONDS) return;
    this.#lastPlayedAt.set(sampleId, now);
    const visitNumber = this.#visitNumber;
    const sample = await this.#loadSample(sampleId);
    if (!sample || visitNumber !== this.#visitNumber || this.#samples.size >= MOST_SAMPLES_AT_ONCE) return;
    const source = this.#mixer.start(sample, { channel });
    source.playbackRate.value = speed;
    this.#samples.add(source);
    source.addEventListener('ended', () => this.#samples.delete(source));
  }

  #locateHotelSound(name: string): string {
    return `${this.#addresses.soundUrl}/${encodeURIComponent(name)}.mp3`;
  }

  #loadSample(sampleId: number): Promise<AudioBuffer | undefined> {
    return this.#library.load(`${this.#addresses.sampleUrl}/sound_machine_sample_${sampleId}.mp3`);
  }
}
