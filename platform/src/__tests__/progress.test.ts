import { describe, expect, it } from 'vitest';
import { lessonRead, moduleProgress, progress, quizPassed, QUIZ_SIZE } from '../progress';
import { ALL_MODULES } from '../data/curriculum';

describe('topic progress without levels', () => {
  it('every topic quiz has six questions', () => {
    for (const { module } of ALL_MODULES) {
      expect(Object.values(module.levels).reduce((s, l) => s + l.quiz.length, 0)).toBe(QUIZ_SIZE);
    }
  });
  it('counts the lesson, quiz, lab and game as quarters', () => {
    progress.reset();
    progress.markTopicRead('1.1');
    expect(lessonRead(progress.get(), '1.1')).toBe(true);
    expect(moduleProgress(progress.get(), '1.1')).toBe(0.25);
    progress.recordQuiz('1.1:beginner', 2);
    expect(quizPassed(progress.get(), '1.1', QUIZ_SIZE)).toBe(false);
    progress.recordQuiz('1.1:advanced', 1);
    expect(quizPassed(progress.get(), '1.1', QUIZ_SIZE)).toBe(true);
    progress.recordLab('1.1');
    progress.recordGame('1.1', 50);
    expect(moduleProgress(progress.get(), '1.1')).toBe(1);
    progress.reset();
  });
});
