import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import App from '../App';
jest.mock('@supabase/supabase-js', () => ({ createClient: jest.fn() }));
jest.mock('@marsidev/react-turnstile', () => ({ Turnstile: () => null }));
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
  const correct = [...container.querySelectorAll('label.option')].find(el => el.textContent.includes('Report the message and open the official service separately.'));
  await act(async () => correct.querySelector('input').click());
  await act(async () => button('Check answer').click());
  expect(container.textContent).toContain('Correct — well done!');
  await act(async () => button('Dashboard').click());
  expect(container.querySelector('.stat-grid').textContent).toContain('100%');
  await act(async () => root.unmount());
  root = createRoot(container);
  window.history.replaceState({}, '', '/');
  await act(async () => root.render(<App/>));
  await act(async () => button('Resume training').click());
  expect(container.textContent).toContain('Invoice verification');
  await act(async () => button('Dashboard').click());
  jest.spyOn(window,'confirm').mockReturnValue(true);
  await act(async () => button('Reset practice results').click());
  expect(container.textContent).toContain('Practice results cleared.');
  expect(container.querySelector('.stat-grid').textContent).toContain('0%');
  window.confirm.mockRestore();
});
