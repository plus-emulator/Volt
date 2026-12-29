const SMALLEST_CAPACITY = 10;
const CAPACITY_STEP = 5;
const LARGEST_CAPACITY = 50;
const LARGEST_CLUB_CAPACITY = 75;

export const listCapacities = (currentCapacity: number, isClubMember: boolean): readonly number[] => {
  const largest = isClubMember ? LARGEST_CLUB_CAPACITY : LARGEST_CAPACITY;
  const stepCount = (largest - SMALLEST_CAPACITY) / CAPACITY_STEP + 1;
  const offered = Array.from({ length: stepCount }, (_capacity, step) => SMALLEST_CAPACITY + step * CAPACITY_STEP);
  return [...new Set([...offered, currentCapacity])].toSorted((one, other) => one - other);
};
