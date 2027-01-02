import type { Achievement } from './achievement.ts';
import type { BadgeRanking } from './badge-ranking.ts';
import type { Calendar, DoorReward } from './calendar.ts';
import type { DailyTask } from './daily-task.ts';
import type { Earning } from './earnings.ts';
import type { Quest, QuestCategory } from './quest.ts';
import type { RewardTrack, TrackTask } from './reward-track.ts';
import type { ReachedLevel, TalentLevel, TrackStanding } from './talent-track.ts';
import { Subscribable } from './subscribable.ts';

export type ProgressNews =
  | { readonly kind: 'taskFinished' | 'taskClaimed' | 'bonusTaskAdded' | 'earningsRefused' | 'premiumBought' }
  | {
      readonly kind: 'trackPointsGained';
      readonly points: number;
      readonly trackId: string;
      readonly task: TrackTask | undefined;
    }
  | { readonly kind: 'rewardClaimed'; readonly isPremium: boolean }
  | { readonly kind: 'rewardRefused' | 'premiumRefused'; readonly reason: number };

export class Progress extends Subscribable {
  #achievements: ReadonlyMap<number, Achievement> | undefined;
  #achievementScore = 0;
  #activeQuest: Quest | undefined;
  #finishedQuest: Quest | undefined;
  #questCategories: readonly QuestCategory[] | undefined;
  #dailyTasks: ReadonlyMap<number, DailyTask> = new Map();
  #rewardTracks: ReadonlyMap<string, RewardTrack> = new Map();
  #talentTracks: ReadonlyMap<string, readonly TalentLevel[]> = new Map();
  #reachedLevel: ReachedLevel | undefined;
  #citizenshipStanding: TrackStanding | undefined;
  #calendar: Calendar | undefined;
  #openingDay: number | undefined;
  #premiumTrackId: string | undefined;
  #doorReward: DoorReward | undefined;
  #badgeRanking: BadgeRanking | undefined;
  #earnings: readonly Earning[] | undefined;

  get achievements(): ReadonlyMap<number, Achievement> | undefined {
    return this.#achievements;
  }

  get achievementScore(): number {
    return this.#achievementScore;
  }

  get activeQuest(): Quest | undefined {
    return this.#activeQuest;
  }

  get finishedQuest(): Quest | undefined {
    return this.#finishedQuest;
  }

  get questCategories(): readonly QuestCategory[] | undefined {
    return this.#questCategories;
  }

  get dailyTasks(): ReadonlyMap<number, DailyTask> {
    return this.#dailyTasks;
  }

  get rewardTracks(): ReadonlyMap<string, RewardTrack> {
    return this.#rewardTracks;
  }

  get talentTracks(): ReadonlyMap<string, readonly TalentLevel[]> {
    return this.#talentTracks;
  }

  get reachedLevel(): ReachedLevel | undefined {
    return this.#reachedLevel;
  }

  get citizenshipStanding(): TrackStanding | undefined {
    return this.#citizenshipStanding;
  }

  get calendar(): Calendar | undefined {
    return this.#calendar;
  }

  get doorReward(): DoorReward | undefined {
    return this.#doorReward;
  }

  get premiumTrackId(): string | undefined {
    return this.#premiumTrackId;
  }

  get isOpeningDoor(): boolean {
    return this.#openingDay !== undefined;
  }

  get badgeRanking(): BadgeRanking | undefined {
    return this.#badgeRanking;
  }

  get earnings(): readonly Earning[] | undefined {
    return this.#earnings;
  }

  listAchievements(achievements: readonly Achievement[]): void {
    this.#achievements = new Map(achievements.map((achievement) => [achievement.id, achievement]));
    this.announce();
  }

  changeAchievement(achievement: Achievement): void {
    if (!this.#achievements) return;
    this.#achievements = new Map(this.#achievements).set(achievement.id, achievement);
    this.announce();
  }

  changeAchievementScore(score: number): void {
    this.#achievementScore = score;
    this.announce();
  }

  listQuests(questCategories: readonly QuestCategory[]): void {
    this.#questCategories = questCategories;
    this.#activeQuest = questCategories.find(({ quest }) => quest?.isActive)?.quest;
    this.announce();
  }

  startQuest(quest: Quest): void {
    this.#activeQuest = quest;
    this.#finishedQuest = undefined;
    this.#questCategories = this.#questCategories?.map((category) =>
      category.name === quest.category ? { ...category, quest } : category,
    );
    this.announce();
  }

  cancelQuest(): void {
    this.#activeQuest = undefined;
    this.#finishedQuest = undefined;
    this.announce();
  }

  finishQuest(quest: Quest, canShowDialog: boolean): void {
    this.#activeQuest = undefined;
    this.#finishedQuest = canShowDialog ? quest : undefined;
    this.announce();
  }

  listDailyTasks(tasks: readonly DailyTask[]): void {
    this.#dailyTasks = new Map(tasks.map((task) => [task.id, task]));
    this.announce();
  }

  addDailyTasks(tasks: readonly DailyTask[]): void {
    this.listDailyTasks([...this.#dailyTasks.values(), ...tasks]);
  }

  changeDailyTask(id: number, change: Pick<DailyTask, 'progress' | 'rewardStatus'>): void {
    const task = this.#dailyTasks.get(id);
    if (!task) return;
    this.#dailyTasks = new Map(this.#dailyTasks).set(id, { ...task, ...change });
    this.announce();
  }

  listRewardTracks(tracks: readonly RewardTrack[]): void {
    this.#rewardTracks = new Map(tracks.map((track) => [track.id, track]));
    this.announce();
  }

  changeRewardTrack(id: string, change: (track: RewardTrack) => Partial<RewardTrack>): void {
    const track = this.#rewardTracks.get(id);
    if (!track) return;
    this.#rewardTracks = new Map(this.#rewardTracks).set(id, { ...track, ...change(track) });
    this.announce();
  }

  listTalentLevels(trackName: string, levels: readonly TalentLevel[]): void {
    this.#talentTracks = new Map(this.#talentTracks).set(trackName, levels);
    this.announce();
  }

  reachLevel(level: ReachedLevel): void {
    this.#reachedLevel = level;
    if (this.#citizenshipStanding && level.trackName === 'citizenship') {
      this.#citizenshipStanding = { ...this.#citizenshipStanding, level: level.level };
    }
    this.announce();
  }

  showCitizenshipStanding(standing: TrackStanding): void {
    this.#citizenshipStanding = standing;
    this.announce();
  }

  showCalendar(calendar: Calendar): void {
    this.#calendar = calendar;
    this.announce();
  }

  awaitPremium(trackId: string | undefined): void {
    this.#premiumTrackId = trackId;
    this.announce();
  }

  awaitDoor(day: number): void {
    this.#openingDay = day;
  }

  refuseDoor(): void {
    this.#openingDay = undefined;
  }

  openDoor(reward: Omit<DoorReward, 'day'>): void {
    const day = this.#openingDay;
    this.#openingDay = undefined;
    if (!this.#calendar || day === undefined) return;
    this.#doorReward = { ...reward, day };
    this.showCalendar({ ...this.#calendar, openedDays: new Set(this.#calendar.openedDays).add(day) });
  }

  showBadgeRanking(badgeRanking: BadgeRanking): void {
    this.#badgeRanking = badgeRanking;
    this.announce();
  }

  listEarnings(earnings: readonly Earning[]): void {
    this.#earnings = earnings;
    this.announce();
  }
}
