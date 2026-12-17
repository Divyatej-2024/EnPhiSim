import { createClient } from '@supabase/supabase-js';
import { COURSE_VERSION, lessons } from './lessons';

const url = (import.meta.env.VITE_SUPABASE_URL || import.meta.env.REACT_APP_SUPABASE_URL)?.trim();
const key = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY)?.trim();
const storageKey = 'enphisim.training.v1.local';
function validUrl(value) {
  try { const parsed = new URL(value); return parsed.protocol === 'https:' && !parsed.username && !parsed.password; }
  catch { return false; }
}
export const captchaSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY || import.meta.env.REACT_APP_TURNSTILE_SITE_KEY)?.trim();
export const configured = Boolean(validUrl(url) && key?.startsWith('sb_publishable_'));
export const supabase = configured ? createClient(url, key, {
  auth: { storageKey: 'enphisim.training.v1.auth', detectSessionInUrl: false },
}) : null;

export function sanitizeAnswers(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {};
  return Object.fromEntries(lessons
    .filter(lesson => Number.isInteger(value[lesson.id]) && value[lesson.id] >= 0 && value[lesson.id] <= 2)
    .map(lesson => [lesson.id, value[lesson.id]]));
}
export function localAnswers() {
  try { return sanitizeAnswers(JSON.parse(localStorage.getItem(storageKey))); }
  catch { return {}; }
}
export function saveLocal(answers) {
  localStorage.setItem(storageKey, JSON.stringify(sanitizeAnswers(answers)));
}
export function summarize(answers) {
  const done = lessons.filter(lesson => Object.hasOwn(answers, lesson.id));
  const correct = done.filter(lesson => answers[lesson.id] === lesson.correct).length;
  return { done: done.length, correct, accuracy: done.length ? Math.round(correct / done.length * 100) : 0 };
}
export function nextLesson(answers) {
  return lessons.find(lesson => !Object.hasOwn(answers, lesson.id))?.id ?? null;
}
function check(error) { if (error) throw error; }
export async function openCloud(captchaToken) {
  if (!supabase) throw new Error('Cloud storage is not configured.');
  let { data, error } = await supabase.auth.getSession();
  check(error);
  if (!data.session) {
    ({ data, error } = await supabase.auth.signInAnonymously(captchaToken ? { options: { captchaToken } } : undefined));
    check(error);
  }
  const { data: verified, error: verifyError } = await supabase.auth.getUser();
  check(verifyError);
  if (!verified.user?.id) throw new Error('Cloud session unavailable.');
  const userId = verified.user.id;
  const result = await supabase.from('enphisim_training_progress')
    .select('lesson_id,answer_index').eq('user_id', userId).eq('course_version', COURSE_VERSION);
  check(result.error);
  return { userId, answers: sanitizeAnswers(Object.fromEntries(result.data.map(row => [row.lesson_id,row.answer_index]))) };
}
export async function saveCloud(userId, lessonId, answerIndex) {
  const result = await supabase.from('enphisim_training_progress')
    .upsert({ user_id: userId, course_version: COURSE_VERSION, lesson_id: lessonId, answer_index: answerIndex },
      { onConflict: 'user_id,course_version,lesson_id' })
    .select('lesson_id,answer_index').single();
  check(result.error);
  return result.data;
}
export async function clearCloud(userId) {
  const { error } = await supabase.from('enphisim_training_progress').delete()
    .eq('user_id', userId).eq('course_version', COURSE_VERSION);
  check(error);
}
