import { lessons, modules } from './lessons';
import { sanitizeAnswers, summarize, nextLesson, saveLocal, localAnswers } from './store';

jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));

beforeEach(() => localStorage.clear());

test('the course contains 39 unique, complete, defensively framed lessons', () => {
  expect(lessons).toHaveLength(39);
  expect(new Set(lessons.map(l => l.id)).size).toBe(39);
  expect(modules).toHaveLength(6);
  lessons.forEach(l => {
    expect(l.options).toHaveLength(3);
    expect(l.correct).toBe((l.id-1)%3);
    expect(l.question).toBeTruthy();
    expect(l.explanation).toBeTruthy();
    expect(JSON.stringify(l)).not.toMatch(/https?:\/\/|<script|<form/i);
  });
});
test('only valid course answers survive saved data parsing', () => {
  expect(sanitizeAnswers({1:0,2:2,3:3,4:'0',40:0,foo:1})).toEqual({1:0,2:2});
  localStorage.setItem('enphisim.training.v1.local','invalid-json');
  expect(localAnswers()).toEqual({});
  expect(sanitizeAnswers(null)).toEqual({});
});
test('accuracy, resume, replacement and reset match the saved choices', () => {
  expect(summarize({})).toEqual({done:0,correct:0,accuracy:0});
  saveLocal({1:0,2:0});
  let answers = localAnswers();
  expect(summarize(answers)).toEqual({done:2,correct:1,accuracy:50});
  expect(nextLesson(answers)).toBe(3);
  saveLocal({...answers,2:1});
  expect(summarize(localAnswers())).toEqual({done:2,correct:2,accuracy:100});
  saveLocal(Object.fromEntries(lessons.map(l=>[l.id,l.correct])));
  expect(nextLesson(localAnswers())).toBeNull();
  saveLocal({});
  expect(nextLesson(localAnswers())).toBe(1);
});
