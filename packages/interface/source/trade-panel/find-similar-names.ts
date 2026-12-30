const LOOKALIKES = ['0OoÖö', '1lI!', '.,', ';:', 'AÅÄaåä', 'CÇcç', 'GĞgğ', 'SŞsş', 'UÜuü'];
const EASILY_MISSED = '.,:';
const COMPARABLE_NAME = /^[\w\-=?!@:.,;ÅÄÖåäöŞÇÜĞşçıüğ]+$/;
const TOLERANCE = { otherCases: 2, missedMarks: 2 };

const isOtherCase = (letter: string, other: string): boolean =>
  letter !== other && letter.toLowerCase() === other.toLowerCase();

const isLookalike = (letter: string, other: string): boolean =>
  letter === other || LOOKALIKES.some((letters) => letters.includes(letter) && letters.includes(other));

const isEasilyMissed = (letter: string): boolean => letter !== '' && EASILY_MISSED.includes(letter);

type Tolerance = typeof TOLERANCE;

const isSameAfterLetter = (name: string, other: string, tolerance: Tolerance): boolean => {
  const [letter, otherLetter] = [name.charAt(0), other.charAt(0)];
  if (!letter || !otherLetter) return false;
  const [rest, otherRest] = [name.slice(1), other.slice(1)];
  if (isOtherCase(letter, otherLetter)) {
    const otherCases = tolerance.otherCases - 1;
    return otherCases >= 0 && isMistakable(rest, otherRest, { ...tolerance, otherCases });
  }
  return isLookalike(letter, otherLetter) && isMistakable(rest, otherRest, tolerance);
};

const isSameAfterMark = (name: string, other: string, tolerance: Tolerance): boolean => {
  const missedMarks = tolerance.missedMarks - 1;
  return (
    missedMarks >= 0 &&
    isEasilyMissed(name.charAt(0)) &&
    isMistakable(name.slice(1), other, { ...tolerance, missedMarks })
  );
};

function isMistakable(name: string, other: string, tolerance: Tolerance): boolean {
  return (
    name === other ||
    isSameAfterLetter(name, other, tolerance) ||
    isSameAfterMark(name, other, tolerance) ||
    isSameAfterMark(other, name, tolerance)
  );
}

export const findSimilarNames = (name: string, others: Iterable<string>): readonly string[] =>
  COMPARABLE_NAME.test(name)
    ? [...new Set(others)].filter(
        (other) => other !== name && COMPARABLE_NAME.test(other) && isMistakable(name, other, TOLERANCE),
      )
    : [];
