import type { BundleLoader } from '@volt/assets';
import { type BadgePartAssets, composeGroupBadge, readSpriteAssets, type SpriteImage } from '@volt/scene';
import type { BadgeKit, Groups } from '@volt/world';

interface ComposerOptions {
  readonly assetUrl: string;
  readonly loader: BundleLoader;
  readonly groups: Groups;
  readonly requestBadgeKit: () => void;
}

export class GroupBadgeComposer {
  readonly #options: ComposerOptions;
  #badgeKit: Promise<BadgeKit> | undefined;
  #assets: Promise<BadgePartAssets> | undefined;

  constructor(options: ComposerOptions) {
    this.#options = options;
  }

  readonly loadBadgeKit = (): Promise<BadgeKit> => {
    this.#badgeKit ??= this.#receiveBadgeKit();
    return this.#badgeKit;
  };

  readonly compose = async (code: string): Promise<SpriteImage> => {
    this.#assets ??= this.#loadAssets();
    const [badgeKit, assets] = await Promise.all([this.loadBadgeKit(), this.#assets]);
    return composeGroupBadge(code, badgeKit, assets);
  };

  #receiveBadgeKit(): Promise<BadgeKit> {
    const { groups, requestBadgeKit } = this.#options;
    return new Promise((resolve) => {
      const stopWaiting = groups.subscribe(() => {
        if (!groups.badgeKit) return;
        stopWaiting();
        resolve(groups.badgeKit);
      });
      requestBadgeKit();
    });
  }

  async #loadAssets(): Promise<BadgePartAssets> {
    const { assetUrl, loader } = this.#options;
    const bundle = await loader.load(`${assetUrl}/packed/group-badge.volt`);
    return bundle ? readSpriteAssets(bundle) : new Map();
  }
}
