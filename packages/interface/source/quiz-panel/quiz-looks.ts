const HABBO_WAY = {
  picturePath: 'habboway/quiz_question.png',
  successPath: 'habboway/quiz_success.png',
  failurePath: 'habboway/quiz_failure.png',
  markPath: undefined,
  titles: {
    question: 'habbo.way.quiz.question.title',
    wait: 'habbo.way.quiz.question.title',
    passed: 'habbo.way.quiz.success.title',
    failed: 'habbo.way.quiz.failure.title',
    review: 'habbo.way.quiz.analysis.title',
  },
  keys: {
    page: 'habbo.way.quiz.question.page',
    success: 'habbo.way.quiz.success.results',
    failure: 'habbo.way.quiz.failure.results',
    advice: 'habbo.way.quiz.failure.advice',
    review: 'habbo.way.quiz.review.button',
    wrongAnswers: 'habbo.way.quiz.analysis.top',
    exit: 'habbo.way.quiz.exit.button',
    wait: 'habbo.way.quiz.wait.indication',
  },
} as const;

const SAFETY = {
  picturePath: 'safetyquiz/question_illustration.png',
  successPath: 'safetyquiz/result_success.png',
  failurePath: 'safetyquiz/result_failure.png',
  markPath: 'safetyquiz/safety_on.png',
  titles: {
    question: 'quiz.SafetyQuiz1.question.title',
    wait: 'quiz.SafetyQuiz1.question.title',
    passed: 'quiz.SafetyQuiz1.success.title',
    failed: 'quiz.SafetyQuiz1.failure.title',
    review: 'quiz.SafetyQuiz1.analysis.title',
  },
  keys: {
    page: 'quiz.SafetyQuiz1.question.page',
    success: 'quiz.SafetyQuiz1.success.results',
    failure: 'quiz.SafetyQuiz1.failure.results',
    advice: 'quiz.SafetyQuiz1.failure.advice',
    review: 'quiz.SafetyQuiz1.review.button',
    wrongAnswers: 'quiz.SafetyQuiz1.analysis.top',
    exit: 'quiz.SafetyQuiz1.exit.button',
    wait: 'quiz.SafetyQuiz1.wait.indication',
  },
} as const;

export type QuizLook = typeof HABBO_WAY | typeof SAFETY;

export const findQuizLook = (code: string): QuizLook => (code === 'HabboWay1' ? HABBO_WAY : SAFETY);
