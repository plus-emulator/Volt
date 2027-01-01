const MOST_RECENT_POSES = 256;
const POSES_KEPT = 240;

export class RecentPoses<Pose> {
  #recentPoses = new Map<string, Pose>();
  #olderPoses = new Map<string, Pose>();
  #agedAt = 0;

  find(description: string, frameNumber: number | undefined): Pose | undefined {
    const recentPose = this.#recentPoses.get(description);
    if (recentPose !== undefined) return recentPose;
    const olderPose = this.#olderPoses.get(description);
    return olderPose === undefined ? undefined : this.keep(description, olderPose, frameNumber);
  }

  keep(description: string, pose: Pose, frameNumber: number | undefined): Pose {
    const isAged = frameNumber !== undefined && frameNumber - this.#agedAt >= POSES_KEPT;
    if (isAged || this.#recentPoses.size >= MOST_RECENT_POSES) {
      this.#olderPoses = this.#recentPoses;
      this.#recentPoses = new Map();
      this.#agedAt = frameNumber ?? this.#agedAt;
    }
    this.#recentPoses.set(description, pose);
    return pose;
  }
}
