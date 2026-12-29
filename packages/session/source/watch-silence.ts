interface SilenceListeners {
  readonly onSilence: () => void;
  readonly onDeath: () => void;
}

interface SilenceWatch {
  readonly hear: () => void;
  readonly stop: () => void;
}

const LONGEST_SILENCE_MILLISECONDS = 45_000;
const LONGEST_ANSWER_MILLISECONDS = 15_000;
const CHECK_MILLISECONDS = 5000;

export const watchSilence = ({ onDeath, onSilence }: SilenceListeners): SilenceWatch => {
  let heardAt = Date.now();
  let askedAt: number | undefined;
  const timer = setInterval(() => {
    const now = Date.now();
    if (askedAt !== undefined) {
      if (now - askedAt >= LONGEST_ANSWER_MILLISECONDS) onDeath();
    } else if (now - heardAt >= LONGEST_SILENCE_MILLISECONDS) {
      askedAt = now;
      onSilence();
    }
  }, CHECK_MILLISECONDS);
  return {
    hear: () => {
      heardAt = Date.now();
      askedAt = undefined;
    },
    stop: () => clearInterval(timer),
  };
};
