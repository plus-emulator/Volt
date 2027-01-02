const CHECK_MILLISECONDS = 300_000;

export const followDateChange = (onChange: () => void): (() => void) => {
  let date = new Date().getDate();
  const timer = setInterval(() => {
    const today = new Date().getDate();
    if (today === date) return;
    date = today;
    onChange();
  }, CHECK_MILLISECONDS);
  return () => clearInterval(timer);
};
