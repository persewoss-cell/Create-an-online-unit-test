import { describe, it, expect } from 'vitest';
import { abcGrade, gradeAnswer } from '../src/lib/grading.js';

const r = (score100, earned) => ({ score100, items: earned.map((e) => ({ earned: e })) });
const perf = { kind: 'performance' };

describe('수행평가 A·B·C', () => {
  it('50% 이상 A, 점수 받은 칸 0~1개 C, 그 사이 B', () => {
    expect(abcGrade(perf, r(50, [1, 1, 0, 0]))).toBe('A');
    expect(abcGrade(perf, r(100, [1, 1]))).toBe('A');
    expect(abcGrade(perf, r(0, [0, 0, 0]))).toBe('C');
    expect(abcGrade(perf, r(10, [1, 0, 0, 0]))).toBe('C');
    expect(abcGrade(perf, r(30, [1, 1, 0, 0, 0, 0]))).toBe('B');
    expect(abcGrade({}, r(100, [1]))).toBeNull(); // 단원평가는 A·B·C 없음
  });
  it('핵심어가 정해진 서술형은 문장이 비슷해도 핵심어가 빠지면 정답이 아니다', () => {
    const q = { no: 9, type: 'essay', points: 2 };
    const key = { model: '할아버지, 뭐가 드시고 싶으세요?', keywords: ['드시', '싶으세요'] };
    expect(gradeAnswer(q, key, '할아버지, 뭐가 드시고 싶으세요?').status).toBe('correct');
    expect(gradeAnswer(q, key, '할아버지 뭐 먹고 싶으세요').status).not.toBe('correct');
  });
});
