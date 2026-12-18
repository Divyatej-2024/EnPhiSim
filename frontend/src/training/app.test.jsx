import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App';
import { lessons } from './lessons';
import { scenarios, scenarioThemes } from './scenarios';
vi.mock('@supabase/supabase-js', () => ({ createClient: vi.fn() }));
vi.mock('@marsidev/react-turnstile', () => ({ Turnstile: () => null }));
let container, root;
beforeEach(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  window.history.replaceState({}, '', '/');
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
  delete global.IS_REACT_ACT_ENVIRONMENT;
});
function button(text) {
  const found = [...container.querySelectorAll('button')].find(el => el.textContent === text);
  if (!found) throw new Error('Button not found: ' + text);
  return found;
}
test('learner answers, receives feedback, views dashboard, reloads and resets', async () => {
  await act(async () => root.render(<App/>));
  await act(async () => button('Start training').click());
  expect(container.textContent).toContain('Credential requests');
  expect(button('Continue to verification').disabled).toBe(true);
  expect(container.querySelector('.response-actions')).toBeNull();
  await act(async () => button('Inspect the request').click());
  expect(container.textContent).toContain('no support ticket');
  await act(async () => button('Continue to verification').click());
  expect(button('Continue to response').disabled).toBe(true);
  await act(async () => button('Check the support portal').click());
  await act(async () => button('Continue to response').click());
  await act(async () => button(lessons[0].options[lessons[0].correct]).click());
  expect(container.textContent).toContain('Case resolved safely');
  await act(async () => button('Dashboard').click());
  expect(container.querySelector('.stat-grid').textContent).toContain('100%');
  await act(async () => root.unmount());
  root = createRoot(container);
  window.history.replaceState({}, '', '/');
  await act(async () => root.render(<App/>));
  await act(async () => button('Resume training').click());
  expect(container.textContent).toContain('Invoice verification');
  await act(async () => button('Dashboard').click());
  vi.spyOn(window,'confirm').mockReturnValue(true);
  await act(async () => button('Reset practice results').click());
  expect(container.textContent).toContain('Practice results cleared.');
  expect(container.querySelector('.stat-grid').textContent).toContain('0%');
  window.confirm.mockRestore();
});

test('every level requires investigation and verification before a response; all 126 persist', async () => {
  await act(async () => root.render(<App/>));
  await act(async () => button('Start training').click());
  const themes=new Set();
  for (const lesson of lessons) {
    const scenario=scenarios[lesson.id-1];
    themes.add(scenario.type);
    expect(container.querySelector('.scenario-console').dataset.scenario).toBe(scenario.type);
    expect(container.textContent).toContain(scenario.artifact);
    expect(container.textContent).toContain(scenario.brief);
    expect(container.querySelectorAll('.sim-events li')).toHaveLength(1);
    expect(container.querySelector('#case-title').textContent).toBe(lesson.title);
    expect(button('Continue to verification').disabled).toBe(true);
    await act(async () => button(lesson.walkthrough.steps[0].action).click());
    expect(container.textContent).toContain(lesson.walkthrough.steps[0].evidence);
    expect(container.querySelectorAll('.sim-events li')).toHaveLength(2);
    await act(async () => button('Continue to verification').click());
    expect(button('Continue to response').disabled).toBe(true);
    expect(container.textContent).toContain(scenario.source);
    expect(container.querySelector('.sim-trusted .scenario-fields')).toBeNull();
    await act(async () => button(lesson.walkthrough.steps[1].action).click());
    expect(container.querySelector('.sim-trusted .scenario-fields')).not.toBeNull();
    expect(container.querySelectorAll('.sim-events li')).toHaveLength(3);
    await act(async () => button('Continue to response').click());
    expect(container.textContent).toContain(lesson.walkthrough.steps[1].evidence);
    expect(container.querySelectorAll('.action-option')).toHaveLength(3);
    await act(async () => button(lesson.options[lesson.correct]).click());
    expect(container.textContent).toContain('Case resolved safely');
    expect(container.textContent).toContain(lesson.walkthrough.handoff);
    expect(container.textContent).toContain(scenario.safe);
    expect(container.querySelectorAll('.sim-events li')).toHaveLength(4);
    await act(async () => button(lesson.id===lessons.length?'View results':'Next level').click());
  }
  expect(container.querySelector('.stat-grid').textContent).toContain('100%');
  expect(Object.keys(JSON.parse(localStorage.getItem('enphisim.training.v1.local')))).toHaveLength(lessons.length);
  expect([...themes].sort()).toEqual(Object.keys(scenarioThemes).sort());
}, 30000);
test('unsafe response gives remediation and permits a guided retry', async () => {
  await act(async () => root.render(<App/>));
  await act(async () => button('Start training').click());
  const first=lessons[0];
  const investigate=async()=>{
    await act(async () => button(first.walkthrough.steps[0].action).click());
    await act(async () => button('Continue to verification').click());
    await act(async () => button(first.walkthrough.steps[1].action).click());
    await act(async () => button('Continue to response').click());
  };
  await investigate();
  await act(async () => button(first.options[1]).click());
  expect(container.textContent).toContain('Case needs remediation');
  expect(container.textContent).toContain('Recommended response:');
  expect(container.textContent).toContain(scenarios[0].unsafe);
  await act(async () => button('Retry walkthrough').click());
  expect(button('Continue to verification').disabled).toBe(true);
  await investigate();
  await act(async () => button(first.options[first.correct]).click());
  expect(container.textContent).toContain('Case resolved safely');
  expect(JSON.parse(localStorage.getItem('enphisim.training.v1.local'))).toEqual({1:0});
});

test('assistant is accessible in every case and preserves the walkthrough gate',async()=>{
  await act(async()=>root.render(<App/>));
  await act(async()=>button('Start training').click());
  await act(async()=>button('Ask assistant').click());
  await act(async()=>button('Give me a hint').click());
  expect(container.querySelector('.coach-answer').textContent).toContain('Inspect the request');
  expect(button('Continue to verification').disabled).toBe(true);
  await act(async()=>button('Inspect the request').click());
  expect(container.querySelector('.coach-answer')).toBeNull();
  await act(async()=>button('What evidence should I inspect?').click());
  expect(container.querySelector('.coach-answer').textContent).toContain(lessons[0].walkthrough.steps[0].evidence);
  await act(async()=>button('Assistant').click());
  expect(container.textContent).toContain('Your security coach');
  await act(async()=>button('What should I learn next?').click());
  expect(container.querySelector('.coach-answer').textContent).toContain('Level 1');
});
test('learning centre searches and filters real scenarios and opens a case',async()=>{
  await act(async()=>root.render(<App/>));
  await act(async()=>button('Learning centre').click());
  expect(container.querySelectorAll('.catalog-row')).toHaveLength(lessons.length);
  const select=container.querySelectorAll('.library-controls select')[1];
  await act(async()=>{select.value='finance';select.dispatchEvent(new Event('change',{bubbles:true}));});
  expect(container.querySelectorAll('.catalog-row')).toHaveLength(scenarios.filter(s=>s.type==='finance').length);
  await act(async()=>button('Security glossary').click());
  expect(container.querySelectorAll('.concept-list details').length).toBeGreaterThan(5);
  await act(async()=>button('Response playbook').click());
  expect(container.textContent).toContain('Defensive response checklist');
  await act(async()=>button('Scenario catalogue').click());
  await act(async()=>button('Open case').click());
  expect(container.querySelector('.scenario-console')).not.toBeNull();
});
test('module filter opens new network cases and enables the new walkthrough',async()=>{
  await act(async()=>root.render(<App/>));
  await act(async()=>button('Learning centre').click());
  const moduleSelect=container.querySelectorAll('.library-controls select')[2];
  const target=lessons.find(l=>l.title==='IP addressing and segmentation');
  await act(async()=>{moduleSelect.value=String(target.module);moduleSelect.dispatchEvent(new Event('change',{bubbles:true}));});
  expect(container.querySelectorAll('.catalog-row')).toHaveLength(lessons.filter(l=>l.module===target.module).length);
  await act(async()=>button('Open case').click());
  expect(container.querySelector('#case-title').textContent).toBe(target.title);
  expect(container.querySelector('.module-picker select').value).toBe(String(target.module));
  expect(container.querySelector('.scenario-console').dataset.scenario).toBe('network');
});
