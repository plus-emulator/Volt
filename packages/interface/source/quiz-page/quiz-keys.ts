const HABBO_WAY_KEYS = {
  title: 'habbo.way.quiz.question.title',
  page: 'habbo.way.quiz.question.page',
  success: 'habbo.way.quiz.success.results',
  failure: 'habbo.way.quiz.failure.results',
  advice: 'habbo.way.quiz.failure.advice',
  exit: 'habbo.way.quiz.exit.button',
} as const;
const SAFETY_KEYS = {
  title: 'quiz.SafetyQuiz1.question.title',
  page: 'quiz.SafetyQuiz1.question.page',
  success: 'quiz.SafetyQuiz1.success.results',
  failure: 'quiz.SafetyQuiz1.failure.results',
  advice: 'quiz.SafetyQuiz1.failure.advice',
  exit: 'quiz.SafetyQuiz1.exit.button',
} as const;

export const findQuizKeys = (code: string) => (code === 'HabboWay1' ? HABBO_WAY_KEYS : SAFETY_KEYS);
