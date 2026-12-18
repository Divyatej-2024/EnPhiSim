import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { lessons, modules } from './training/lessons';
import Walkthrough from './training/Walkthrough';
import Coach from './training/Coach';
import LearningHub from './training/LearningHub';
import { scenarios, scenarioThemes } from './training/scenarios';
import { Turnstile } from '@marsidev/react-turnstile';
import { captchaSiteKey, configured, localAnswers, saveLocal, summarize, nextLesson, openCloud, saveCloud, clearCloud } from './training/store';
import './index.css';
import './training/training.css';

function Dashboard({ answers, onOpen, onReset, busy, onLibrary, onAssistant }) {
  const stats = summarize(answers);
  const remaining = nextLesson(answers);
  const review = lessons.filter(l=>Object.hasOwn(answers,l.id)&&answers[l.id]!==l.correct);
  return <section className="training-card">
    <div className="eyebrow">Your learning record</div>
    <h1>Training overview</h1>
    <p className="subtle">Results reflect the most recent response to each case, including any saved responses from the earlier course. They are not proof of walkthrough completion or a formal certification.</p>
    <div className="stat-grid">
      <div><strong>{stats.done}<small> / {lessons.length}</small></strong><span>Completed</span></div>
      <div><strong>{stats.correct}</strong><span>Safe responses</span></div>
      <div><strong>{stats.accuracy}%</strong><span>Safe response rate</span></div>
    </div>
    <button className="primary" onClick={() => onOpen(remaining || 1)}>{remaining ? 'Continue training' : 'Review course'}</button>
    <div className="dashboard-recommend"><div><h2>{review.length?'Recommended review':'Recommended next step'}</h2><p>{review.length?review.length+' saved responses need review. Revisit those cases to improve your decisions.':remaining?'Start the next uncompleted case and use the assistant if you need guidance.':'All '+lessons.length+' cases have a recorded response. Revisit the capstone.'}</p></div><button className="secondary" onClick={()=>onOpen(review[0]?.id||remaining||lessons.length)}>{review.length?'Review next case':'Open recommended case'}</button><button className="secondary" onClick={onAssistant}>Get coaching</button></div>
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
    <h2>Workspace coverage</h2><div className="coverage-grid">{Object.entries(scenarioThemes).map(([id,t])=>{const items=scenarios.filter(s=>s.type===id);const completed=items.filter(s=>Object.hasOwn(answers,s.id)).length;return <div key={id}><span aria-hidden="true">{t.icon}</span><strong>{t.name}</strong><progress value={completed} max={items.length}/><small>{completed} / {items.length} recorded</small></div>})}</div>
    <button className="secondary" onClick={onLibrary}>Browse all cases</button>
    <div className="reset"><button className="secondary danger" disabled={busy || stats.done === 0} onClick={onReset}>Reset practice results</button></div>
  </section>;
}

function Training() {
  const navigate = useNavigate();
  const [answers,setAnswers] = useState(localAnswers);
  const [userId,setUserId] = useState(null);
  const [lessonId,setLessonId] = useState(() => nextLesson(localAnswers()) || 1);
  const [navModule,setNavModule] = useState(() => lessons[(nextLesson(localAnswers())||1)-1].module);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [info,setInfo] = useState('');
  const [showChallenge,setShowChallenge] = useState(false);
  const [captchaToken,setCaptchaToken] = useState(null);
  const [captchaIssue,setCaptchaIssue] = useState('');
  const [captchaAttempt,setCaptchaAttempt] = useState(0);
  const stats = summarize(answers);
  const lesson = lessons[lessonId-1];
  const cloud = Boolean(userId);
  const open = (id) => { setLessonId(id); setNavModule(lessons[id-1].module); setError(''); navigate('/game'); };

  async function connect() {
    if (busy || cloud) return;
    if (captchaSiteKey && !captchaToken) { setCaptchaIssue(''); setShowChallenge(true); return; }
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
    } finally { setBusy(false); setShowChallenge(false); setCaptchaToken(null); setCaptchaIssue(''); }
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
      setError('Your response was not confirmed saved. Please retry.');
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
      <button className="brand" disabled={busy} onClick={() => navigate('/')}><img src={import.meta.env.BASE_URL + 'Enphisim.png'} alt="" /><span>EnPhiSim<small>Cyber defence academy</small></span></button>
      <nav aria-label="Main navigation">
        <button className="nav-button" disabled={busy} onClick={() => navigate('/dashboard')}>Dashboard</button>
        <button className="nav-button" disabled={busy} onClick={() => navigate('/library')}>Learning centre</button>
        <button className="nav-button assistant-nav" disabled={busy} onClick={() => navigate('/assistant')}>Assistant</button>
        <button className="nav-button" disabled={busy} onClick={() => navigate('/about')}>About</button>
        <span className={'storage-status ' + (cloud?'connected':'')}><span className="status-dot"/>{cloud ? 'Supabase connected' : 'Local practice'}</span>
      </nav>
    </header>
    <main className="training-layout">
      <aside className="course-nav" aria-label="Course navigation">
        <div className="aside-title"><span className="eyebrow">Course progress</span><strong>{stats.done}/{lessons.length}</strong></div>
        <progress max={lessons.length} value={stats.done}/>
        <div className="aside-caption">{Math.round(stats.done / lessons.length * 100)}% complete</div>
        <label className="module-picker">Browse module<select value={navModule} onChange={e=>setNavModule(Number(e.target.value))}>{modules.map((name,i)=><option key={name} value={i+1}>{name}</option>)}</select></label><div className="lesson-grid">{lessons.filter(l=>l.module===navModule).map(l => <button key={l.id} className={(Object.hasOwn(answers,l.id) ? 'done ' : '')+(l.id===lessonId ? 'current':'')} disabled={busy} aria-label={'Lesson '+l.id+': '+l.title+(Object.hasOwn(answers,l.id)?', completed':'')} title={l.title} onClick={()=>open(l.id)}>{l.id}</button>)}</div>
        <div className="storage-card">
          <h3>Save your progress</h3>
          <p>{cloud ? 'Your answers are stored in a private Supabase practice record.' : 'Practice is saved on this browser. Optional cloud storage uses a pseudonymous account.'}</p>
          {cloud ? <button className="secondary" disabled={busy} onClick={toLocal}>Switch to local</button> : <button className="secondary" disabled={!configured || busy} onClick={connect}>{busy ? 'Connecting…' : 'Connect Supabase'}</button>}
          {showChallenge && !cloud && <div className="captcha-box"><p>Complete the security check to connect cloud storage.</p><Turnstile key={captchaAttempt} siteKey={captchaSiteKey} options={{size:'flexible',theme:'dark'}} onSuccess={token=>{setCaptchaToken(token);setCaptchaIssue('');}} onExpire={()=>{setCaptchaToken(null);setCaptchaIssue('Security check expired. Please complete it again.');}} onError={()=>{setCaptchaToken(null);setCaptchaIssue('Security check could not load. Check your connection or browser privacy settings, then retry.');}}/>{captchaIssue && <p role="alert">{captchaIssue}</p>}{captchaIssue && <button className="secondary" disabled={busy} onClick={()=>{setCaptchaToken(null);setCaptchaIssue('');setCaptchaAttempt(n=>n+1);}}>Retry security check</button>}<button className="secondary" disabled={!captchaToken || busy} onClick={connect}>Confirm connection</button></div>}
          {!configured && <small>Cloud storage has not been configured by the site owner.</small>}
          {!cloud && configured && <small>Connecting creates or resumes a browser-bound anonymous account. Local answers are not uploaded automatically.</small>}
        </div>
      </aside>
      <div className="training-main">
        {error && <div role="alert" className="notice error">{error}</div>}
        {info && <div role="status" className="notice">{info}</div>}
        <Routes>
          <Route path="/" element={<section className="training-card welcome"><div className="eyebrow">Defensive cybersecurity training</div><h1>Build practical cyber defence skills.</h1><p className="lead">Work through {lessons.length} simulated investigations across cybersecurity foundations, networks, cloud, applications, incident response and more. Inspect evidence, verify trusted records and record your response.</p><div className="welcome-details"><div><strong>{lessons.length}</strong><span>Guided cases</span></div><div><strong>{modules.length}</strong><span>Learning modules</span></div><div><strong>Private</strong><span>Practice results</span></div></div><p>All cases use fictional evidence, with no real links, attachments, password fields or email delivery. This demo does not enroll research participants or provide live ML inference.</p><div className="welcome-actions"><button className="primary" disabled={busy} onClick={()=>open(nextLesson(answers)||1)}>{stats.done ? 'Resume training' : 'Start training'}</button><button className="secondary" onClick={()=>navigate('/library')}>Explore scenarios</button><button className="secondary" onClick={()=>navigate('/assistant')}>Meet your assistant</button></div><h2>Practice across {Object.keys(scenarioThemes).length} workspaces</h2><div className="welcome-workspaces">{Object.values(scenarioThemes).map(t=><div key={t.name}><span aria-hidden="true">{t.icon}</span><strong>{t.name}</strong></div>)}</div><h2>How training works</h2><div className="home-phases">{['Inspect the case','Verify trusted records','Choose a response','Review the outcome'].map((p,i)=><div key={p}><span>{i+1}</span>{p}</div>)}</div></section>}/>
          <Route path="/game" element={<Walkthrough key={lessonId+'-'+(userId||'local')} lesson={lesson} answers={answers} busy={busy} onSave={save} onNext={()=>lessonId===lessons.length?navigate('/dashboard'):open(lessonId+1)}/>}/>
          <Route path="/dashboard" element={<Dashboard answers={answers} onOpen={open} onReset={reset} busy={busy} onLibrary={()=>navigate("/library")} onAssistant={()=>navigate("/assistant")}/>}/>
          <Route path="/library" element={<LearningHub answers={answers} onOpen={open}/>}/>
          <Route path="/assistant" element={<section className="training-card"><p className="eyebrow">Learning support</p><h1>Your security coach</h1><p className="lead">Get help with the defensive investigation process without revealing case answers before you complete the walkthrough.</p><Coach answers={answers}/><button className="secondary" onClick={()=>open(nextLesson(answers)||1)}>Return to practice</button></section>}/>
          <Route path="/thankyou" element={<Navigate to="/dashboard" replace/>}/>
          <Route path="/about" element={<section className="training-card"><div className="eyebrow">Project information</div><h1>About EnPhiSim</h1><p>EnPhiSim began as a phishing-awareness education project and now covers broader defensive cybersecurity. This portfolio practice mode offers safe defensive decision-making exercises and individual progress tracking.</p><h2>Privacy</h2><p>Local mode saves lesson choices in this browser. Cloud mode uses Supabase authentication and stores only a pseudonymous account ID, course version, lesson number, selected response and computed correctness. Hosting and authentication providers may process technical data. Reset clears practice results in the selected mode; it does not delete the authentication identity.</p><h2>Training assistant</h2><p>The assistant uses reviewed guidance. Optional on-device browser AI classifies coaching questions into approved topics; it does not make real security decisions. Chat is transient and is not stored in the cloud. Do not share personal data, real credentials or live incident details.</p><h2>Machine-learning research</h2><p>The original Express and Python research services remain in the repository for separate authorized evaluation. Live model predictions are not available in this practice mode; results are based solely on the lessons’ answer key.</p><button className="primary" onClick={()=>navigate('/dashboard')}>Return to dashboard</button></section>}/>
          <Route path="/model-metrics" element={<Navigate to="/about" replace/>}/>
          <Route path="*" element={<Navigate to="/" replace/>}/>
        </Routes>
      </div>
    </main>
    <footer className="training-footer">EnPhiSim · Fictional educational practice · Never enter real credentials into a training scenario.</footer>
  </div>;
}
export default function App() { return <BrowserRouter><Training/></BrowserRouter>; }
