export const WIRED_FX_STACK_GAP = 4;
export const WIRED_FX_FADE_IN_MS = 150;
export const WIRED_FX_FADE_OUT_MS = 350;

const MAX_INTEGRATION_STEP_MS = 8;

const sign = (value: number): number => (value > 0 ? 1 : value < 0 ? -1 : 0);

/** A value that eases toward its target: accelerates, keeps under a top speed, then brakes before it arrives. */
export class WiredFxAnimatedScalar {
    private lastUpdate = 0;
    private velocity = 0;
    private target = 0;
    private current = 0;

    constructor(
        private readonly acceleration: number,
        private readonly maxSpeed: number,
        private readonly epsilon: number,
        private readonly deceleration: number
    ) {}

    get value(): number {
        return this.current;
    }

    snapTo(value: number, now: number): void {
        this.lastUpdate = now;
        this.velocity = 0;
        this.target = value;
        this.current = value;
    }

    setTarget(value: number, now: number): void {
        this.update(now);
        this.target = value;
        this.lastUpdate = now;

        const direction = this.directionToTarget();

        if (direction === 0) {
            this.settle();
            return;
        }

        this.velocity = direction * Math.min(Math.abs(this.velocity), this.maxSpeed);
    }

    update(now: number): boolean {
        let remaining = Math.max(0, now - this.lastUpdate);

        if (remaining <= 0 || this.isSettled()) {
            this.lastUpdate = now;
            return false;
        }

        const before = this.current;

        while (remaining > 0 && !this.isSettled()) {
            const step = Math.min(remaining, MAX_INTEGRATION_STEP_MS);

            this.integrate(step);
            remaining -= step;
        }

        this.lastUpdate = now;

        return this.current !== before;
    }

    private settle(): void {
        this.current = this.target;
        this.velocity = 0;
    }

    private integrate(step: number): void {
        const distance = this.target - this.current;
        const direction = sign(distance);

        if (direction === 0 || Math.abs(distance) <= this.epsilon) {
            this.settle();
            return;
        }

        const acceleration = this.resolveAcceleration(direction);
        const next = this.current + this.velocity * step + 0.5 * acceleration * step * step;
        let velocity = this.velocity + acceleration * step;

        if (sign(this.target - next) !== direction || Math.abs(this.target - next) <= this.epsilon) {
            this.settle();
            return;
        }

        if (this.maxSpeed > 0 && Math.abs(velocity) > this.maxSpeed) velocity = sign(velocity) * this.maxSpeed;
        if (this.velocity !== 0 && sign(velocity) !== sign(this.velocity) && sign(acceleration) !== direction) velocity = 0;

        this.current = next;
        this.velocity = velocity;
    }

    private resolveAcceleration(direction: number): number {
        const speedTowardTarget = this.velocity * direction;

        if (speedTowardTarget < 0) return direction * this.acceleration;

        const brakingDistance = this.deceleration > 0 ? (speedTowardTarget * speedTowardTarget) / (2 * this.deceleration) : 0;

        if (brakingDistance >= Math.abs(this.target - this.current)) return -direction * this.deceleration;
        if (this.maxSpeed > 0 && speedTowardTarget >= this.maxSpeed) return 0;

        return this.acceleration <= 0 ? 0 : direction * this.acceleration;
    }

    private directionToTarget(): number {
        const distance = this.target - this.current;

        return Math.abs(distance) <= this.epsilon ? 0 : sign(distance);
    }

    private isSettled(): boolean {
        return Math.abs(this.target - this.current) <= this.epsilon && Math.abs(this.velocity) <= this.epsilon;
    }
}

/** The fade (alpha 0 to 255) and the slide (y in the stack) of one drawn fx. */
export class WiredFxStackEntry {
    alpha = 0;
    readonly y = new WiredFxAnimatedScalar(0.003, 0.35, 0.01, 0.004);
    private fadeStart = 0;
    private fadeStartAlpha = 0;
    private fadeTarget = 0;
    private fadeDuration = 0;
    private placed = false;
    private lastTarget = 0;
    private contributing = true;

    /** Fades in over 150 ms or out over 350 ms, from whatever alpha it has now. */
    fadeTo(shown: boolean, now: number): void {
        this.updateFade(now);

        const target = shown ? 255 : 0;

        if (this.fadeTarget === target) return;

        this.fadeStart = now;
        this.fadeStartAlpha = this.alpha;
        this.fadeTarget = target;
        this.fadeDuration = shown ? WIRED_FX_FADE_IN_MS : WIRED_FX_FADE_OUT_MS;
    }

    updateFade(now: number): void {
        if (this.alpha === this.fadeTarget) return;

        const progress = this.fadeDuration <= 0 ? 1 : Math.max(0, Math.min(1, (now - this.fadeStart) / this.fadeDuration));

        this.alpha = Math.round(this.fadeStartAlpha + (this.fadeTarget - this.fadeStartAlpha) * progress);
    }

    /** Slides toward its place in the pile; the first placement jumps straight there. */
    place(target: number, now: number): void {
        this.contributing = true;

        if (!this.placed) {
            this.y.snapTo(target, now);
            this.lastTarget = target;
            this.placed = true;
            return;
        }

        if (this.lastTarget !== target) {
            this.lastTarget = target;
            this.y.setTarget(target, now);
        }

        this.y.update(now);
    }

    /** A fading out fx stops taking space and stays where it is while the rest close the gap. */
    freeze(now: number): void {
        if (!this.contributing) return;

        this.contributing = false;
        this.y.update(now);
        this.y.snapTo(this.y.value, now);
        this.lastTarget = this.y.value;
    }
}

export interface IWiredFxStackItem {
    entry: WiredFxStackEntry;
    shown: boolean;
    width: number;
    height: number;
}

export interface IWiredFxStackPlacement {
    left: number;
    top: number;
    alpha: number;
}

/**
 * Lays out one pile, bottom first: the first shown fx sits on the anchor and each next one goes
 * 4 px above the one below it. Positions are relative to the anchor in room pixels; null means
 * the fx is not drawn this frame.
 */
export const layoutWiredFxStack = (items: IWiredFxStackItem[], now: number): (IWiredFxStackPlacement | null)[] => {
    let previousTarget = 0;
    let previousHeight: number | null = null;

    return items.map(({ entry, shown, width, height }) => {
        entry.updateFade(now);

        if (entry.alpha <= 0 || width <= 0 || height <= 0) return null;

        if (shown) {
            const target = previousHeight === null ? 0 : previousTarget - previousHeight - WIRED_FX_STACK_GAP;

            entry.place(target, now);
            previousTarget = target;
            previousHeight = height;
        } else {
            entry.freeze(now);
        }

        return { left: -Math.trunc(width / 2), top: Math.round(entry.y.value) - height, alpha: entry.alpha };
    });
};
