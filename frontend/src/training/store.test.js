import { lessons, modules } from './lessons';
import { scenarios, scenarioThemes } from './scenarios';
import { sanitizeAnswers, summarize, nextLesson, saveLocal, localAnswers } from './store';

vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn() }));

beforeEach(() => localStorage.clear());

test('the course contains 126 unique, complete, defensively framed lessons', () => {
  expect(lessons).toHaveLength(126);
  expect(new Set(lessons.map(l => l.id)).size).toBe(126);
  expect(modules).toHaveLength(21);
  lessons.forEach(l => {
    expect(l.options).toHaveLength(3);
    expect(l.correct).toBe((l.id-1)%3);
    expect(l.question).toBeTruthy();
    expect(l.explanation).toBeTruthy();
    expect(l.walkthrough.id).toBe(l.id);
    expect(l.walkthrough.steps).toHaveLength(2);
    for (const step of l.walkthrough.steps) {
      expect(step.action.length).toBeGreaterThan(5);
      expect(step.evidence.length).toBeGreaterThan(30);
    }
    expect(l.walkthrough.handoff).toBeTruthy();
    expect(JSON.stringify(l)).not.toMatch(/https?:\/\/|<script|<form/i);
  });
});
test('only valid course answers survive saved data parsing', () => {
  expect(sanitizeAnswers({1:0,2:2,3:3,4:'0',40:0,127:0,foo:1})).toEqual({1:0,2:2,40:0});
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

test('each level has distinct fictional case data and a safe, inert template', () => {
  expect(scenarios).toHaveLength(126);
  expect(new Set(scenarios.map(s=>s.artifact)).size).toBe(126);
  scenarios.forEach((s,i)=>{
    expect(s.id).toBe(lessons[i].id);
    expect(scenarioThemes[s.type]).toBeTruthy();
    expect(s.brief.length).toBeGreaterThan(45);
    expect(s.fields).toHaveLength(4);
    expect(s.reference).toHaveLength(3);
    expect(s.safe).not.toBe(s.unsafe);
    expect(JSON.stringify(s)).not.toMatch(/https?:\/\/|<script|<form|mailto:|javascript:/i);
  });
});
