import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { lessons, modules } from './training/lessons';
import { Turnstile } from '@marsidev/react-turnstile';
import { captchaSiteKey, configured, localAnswers, saveLocal, summarize, nextLesson, openCloud, saveCloud, clearCloud } from './training/store';
import './index.css';
import './training/training.css';

const optionOrders = [[1, 0, 2], [2, 1, 0], [0, 2, 1], [2, 0, 1], [1, 2, 0], [0, 1, 2]];
function Quiz({ lesson, answers, busy, onSave, onNext }) {
  const [choice, setChoice] = useState(null);
  const [marked, setMarked] = useState(false);
  const order = optionOrders[(lesson.id * 7 + Math.floor(lesson.id / 3)) % optionOrders.length];
  const correct = marked && choice === lesson.correct;

  async function submit() {
    if (choice === null || busy || marked) return;
    if (await onSave(lesson.id, choice)) setMarked(true);
  }
  return <section className="training-card quiz" aria-labelledby="question-title">
    <div className="eyebrow">Lesson {lesson.id} of {lessons.length} · {modules[lesson.module - 1]}</div>
    <h1 id="question-title">{lesson.title}</h1>
    {Object.hasOwn(answers,lesson.id) && !marked && <p className="subtle">Review mode — your new answer replaces your previous result.</p>}
    <p className="question">{lesson.question}</p>
    <fieldset disabled={marked || busy}>
      <legend className="sr-only">Choose the safest response</legend>
      {order.map((index, i) => <label key={index} className={'option ' + (choice === index ? 'selected' : '') + (marked && index === lesson.correct ? ' correct' : '')}>
        <input type="radio" name="answer" checked={choice === index} onChange={() => setChoice(index)} />
        <span className="option-letter">{String.fromCharCode(65+i)}</span>
        <span>{lesson.options[index]}</span>
      </label>)}
    </fieldset>
    {marked ? <div className={'result ' + (correct ? 'success' : 'review')} role="status">
      <strong>{correct ? 'Correct — well done!' : 'Not quite. Here’s why.'}</strong>
      <p>{lesson.explanation}</p>
      <button className="primary" onClick={onNext}>{lesson.id === lessons.length ? 'View results' : 'Next lesson'}</button>
    </div> : <button className="primary submit" disabled={choice === null || busy} onClick={submit}>{busy ? 'Saving…' : 'Check answer'}</button>}
  </section>;
}

function Dashboard({ answers, onOpen, onReset, busy }) {
  const stats = summarize(answers);
  const remaining = nextLesson(answers);
  return <section className="training-card">
    <div className="eyebrow">Your learning record</div>
    <h1>Training overview</h1>
    <p className="subtle">Results reflect the most recent answer to each lesson, not a formal certification or research score.</p>
    <div className="stat-grid">
      <div><strong>{stats.done}<small> / 39</small></strong><span>Completed</span></div>
      <div><strong>{stats.correct}</strong><span>Correct answers</span></div>
      <div><strong>{stats.accuracy}%</strong><span>Accuracy</span></div>
    </div>
    <button className="primary" onClick={() => onOpen(remaining || 1)}>{remaining ? 'Continue training' : 'Review course'}</button>
    <h2>Learning modules</h2>
    <div className="module-list">{modules.map((module,i) => {
      const items = lessons.filter(l => l.module === i+1);
      const done = items.filter(l => Object.hasOwn(answers,l.id)).length;
      return <div className="module-row" key={module}>
        <div className="module-icon">{String(i+1).padStart(2,'0')}</div>
        <div className="module-details"><strong>{module}</strong><span>{done} of {items.length} lessons complete</span><progress value={done} max={items.length}/></div>
        <button className="secondary" onClick={() => onOpen(items.find(l => !Object.hasOwn(answers,l.id))?.id || items[0].id)}>Open</button>
      </div>;
    })}</div>
    <div className="reset"><button className="secondary danger" disabled={busy || stats.done === 0} onClick={onReset}>Reset practice results</button></div>
  </section>;
}

function Training() {
  const navigate = useNavigate();
  const [answers,setAnswers] = useState(localAnswers);
  const [userId,setUserId] = useState(null);
  const [lessonId,setLessonId] = useState(() => nextLesson(localAnswers()) || 1);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [info,setInfo] = useState('');
  const [showChallenge,setShowChallenge] = useState(false);
  const [captchaToken,setCaptchaToken] = useState(null);
  const stats = summarize(answers);
  const lesson = lessons[lessonId-1];
  const cloud = Boolean(userId);
  const open = (id) => { setLessonId(id); setError(''); navigate('/game'); };

  async function connect() {
    if (busy || cloud) return;
    if (captchaSiteKey && !captchaToken) { setShowChallenge(true); return; }
    setBusy(true); setError(''); setInfo('');
    try {
      const result = await openCloud(captchaToken);
      setUserId(result.userId);
      setAnswers(result.answers);
      setLessonId(nextLesson(result.answers) || 1);
      setInfo('Supabase connected. Your cloud results are separate from practice saved on this device.');
      navigate('/dashboard');
    } catch {
      setError('Could not connect to Supabase. Check the project, anonymous sign-in setting and database migration, or continue locally.');
    } finally { setBusy(false); setShowChallenge(false); setCaptchaToken(null); }
  }

  async function save(id, answer) {
    if (busy) return false;
    setBusy(true); setError(''); setInfo('');
    try {
      const updated = {...answers,[id]:answer};
      if (cloud) await saveCloud(userId,id,answer);
      else saveLocal(updated);
      setAnswers(updated);
      return true;
    } catch {
      setError('Your answer was not confirmed saved. Please retry.');
      return false;
    } finally { setBusy(false); }
  }
  async function reset() {
    if (!window.confirm('Delete your saved practice results for the current storage mode?')) return;
    setBusy(true); setError(''); setInfo('');
    try {
      if (cloud) await clearCloud(userId);
      else saveLocal({});
      setAnswers({}); setLessonId(1); setInfo('Practice results cleared.');
      navigate('/dashboard');
    } catch { setError('Could not delete your results. Please try again.'); }
    finally { setBusy(false); }
  }
  function toLocal() {
    const local = localAnswers();
    setAnswers(local); setUserId(null); setLessonId(nextLesson(local) || 1);
    setError(''); setInfo('Using local results. Reconnect to the same cloud session in this browser to resume cloud practice.');
    navigate('/dashboard');
  }

  return <div className="shell">
    <header className="training-header">
      <button className="brand" disabled={busy} onClick={() => navigate('/')}><img src={import.meta.env.BASE_URL + 'Enphisim.png'} alt="" /><span>EnPhiSim<small>Security awareness</small></span></button>
      <nav aria-label="Main navigation">
        <button className="nav-button" disabled={busy} onClick={() => navigate('/dashboard')}>Dashboard</button>
        <button className="nav-button" disabled={busy} onClick={() => navigate('/about')}>About</button>
        <span className={'storage-status ' + (cloud?'connected':'')}><span className="status-dot"/>{cloud ? 'Supabase connected' : 'Local practice'}</span>
      </nav>
    </header>
    <main className="training-layout">
      <aside className="course-nav" aria-label="Course navigation">
        <div className="aside-title"><span className="eyebrow">Course progress</span><strong>{stats.done}/39</strong></div>
        <progress max={39} value={stats.done}/>
        <div className="aside-caption">{Math.round(stats.done / 39 * 100)}% complete</div>
        <div className="lesson-grid">{lessons.map(l => <button key={l.id} className={(Object.hasOwn(answers,l.id) ? 'done ' : '')+(l.id===lessonId ? 'current':'')} disabled={busy} aria-label={'Lesson '+l.id+': '+l.title+(Object.hasOwn(answers,l.id)?', completed':'')} title={l.title} onClick={()=>open(l.id)}>{l.id}</button>)}</div>
        <div className="storage-card">
          <h3>Save your progress</h3>
          <p>{cloud ? 'Your answers are stored in a private Supabase practice record.' : 'Practice is saved on this browser. Optional cloud storage uses a pseudonymous account.'}</p>
          {cloud ? <button className="secondary" disabled={busy} onClick={toLocal}>Switch to local</button> : <button className="secondary" disabled={!configured || busy} onClick={connect}>{busy ? 'Connecting…' : 'Connect Supabase'}</button>}
          {showChallenge && !cloud && <div className="captcha-box"><Turnstile siteKey={captchaSiteKey} options={{size:'flexible',theme:'dark'}} onSuccess={setCaptchaToken} onExpire={()=>setCaptchaToken(null)} onError={()=>setCaptchaToken(null)}/><button className="secondary" disabled={!captchaToken || busy} onClick={connect}>Confirm connection</button></div>}
          {!configured && <small>Cloud storage has not been configured by the site owner.</small>}
          {!cloud && configured && <small>Connecting creates or resumes a browser-bound anonymous account. Local answers are not uploaded automatically.</small>}
        </div>
      </aside>
      <div className="training-main">
        {error && <div role="alert" className="notice error">{error}</div>}
        {info && <div role="status" className="notice">{info}</div>}
        <Routes>
          <Route path="/" element={<section className="training-card welcome"><div className="eyebrow">Defensive cybersecurity training</div><h1>Recognize the warning signs.</h1><p className="lead">Build practical phishing awareness in 39 short lessons. Spot suspicious requests, verify identities and respond safely.</p><div className="welcome-details"><div><strong>39</strong><span>Knowledge checks</span></div><div><strong>6</strong><span>Learning modules</span></div><div><strong>Private</strong><span>Practice results</span></div></div><p>All situations are fictional descriptions, with no real links, attachments, password fields or email delivery. This demo does not enroll research participants or provide live ML inference.</p><button className="primary" disabled={busy} onClick={()=>open(nextLesson(answers)||1)}>{stats.done ? 'Resume training' : 'Start training'}</button></section>}/>
          <Route path="/game" element={<Quiz key={lessonId+'-'+(userId||'local')} lesson={lesson} answers={answers} busy={busy} onSave={save} onNext={()=>lessonId===39?navigate('/dashboard'):open(lessonId+1)}/>}/>
          <Route path="/dashboard" element={<Dashboard answers={answers} onOpen={open} onReset={reset} busy={busy}/>}/>
          <Route path="/thankyou" element={<Navigate to="/dashboard" replace/>}/>
          <Route path="/about" element={<section className="training-card"><div className="eyebrow">Project information</div><h1>About EnPhiSim</h1><p>EnPhiSim is a phishing-awareness education project. This portfolio practice mode offers safe defensive decision-making exercises and individual progress tracking.</p><h2>Privacy</h2><p>Local mode saves lesson choices in this browser. Cloud mode uses Supabase authentication and stores only a pseudonymous account ID, course version, lesson number, selected response and computed correctness. Hosting and authentication providers may process technical data. Reset clears practice results in the selected mode; it does not delete the authentication identity.</p><h2>Machine-learning research</h2><p>The original Express and Python research services remain in the repository for separate authorized evaluation. Live model predictions are not available in this practice mode; results are based solely on the lessons’ answer key.</p><button className="primary" onClick={()=>navigate('/dashboard')}>Return to dashboard</button></section>}/>
          <Route path="/model-metrics" element={<Navigate to="/about" replace/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </div>
    </main>
    <footer className="training-footer">EnPhiSim · Fictional educational practice · Never enter real credentials into a training scenario.</footer>
  </div>;
}
export default function App() { return <BrowserRouter><Training/></BrowserRouter>; }
