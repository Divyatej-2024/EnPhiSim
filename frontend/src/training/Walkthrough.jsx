import React, { useState } from 'react';
import { lessons, modules } from './lessons';
import { scenarios } from './scenarios';
import ScenarioWorkspace from './ScenarioWorkspace';
import Coach from './Coach';

const optionOrders = [[1, 0, 2], [2, 1, 0], [0, 2, 1], [2, 0, 1], [1, 2, 0], [0, 1, 2]];
const stages = ['Inspect', 'Verify', 'Respond', 'Debrief'];

export default function Walkthrough({ lesson, answers, busy, onSave, onNext }) {
  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [choice, setChoice] = useState(null);
  const [retry, setRetry] = useState(false);
  const { role, steps, handoff } = lesson.walkthrough;
  const scenario = scenarios[lesson.id-1];
  const order = optionOrders[(lesson.id * 7 + Math.floor(lesson.id / 3)) % optionOrders.length];
  const correct = choice === lesson.correct;

  function proceed() {
    setRevealed(false);
    setStage(s => s + 1);
  }
  async function respond(index) {
    if (busy || stage !== 2 || retry) return;
    setChoice(index);
    if (await onSave(lesson.id, index)) {
      setStage(3);
      setRetry(false);
    } else setRetry(true);
  }
  return <section className="training-card walkthrough" aria-labelledby="case-title">
    <div className="eyebrow">Level {lesson.id} of {lessons.length} · {modules[lesson.module - 1]}</div>
    <h1 id="case-title">{lesson.title}</h1>
    <p className="subtle">Practice role: {role} · Fictional case, no live systems</p>
    {Object.hasOwn(answers,lesson.id) && stage < 3 && <p className="subtle">Reviewing this case replaces its previous response when saved.</p>}
    <ol className="case-stages" aria-label="Walkthrough steps">
      {stages.map((label,i) => <li key={label} aria-current={i===stage?'step':undefined} className={i===stage?'active':i<stage?'complete':''}><span>{i+1}</span>{label}</li>)}
    </ol>
    <ScenarioWorkspace scenario={scenario} stage={stage} revealed={revealed} steps={steps} busy={busy} onReveal={()=>setRevealed(true)} onContinue={proceed}>
    {stage === 2 ? <div className="sim-response">
      <h2>Response console</h2>
      <p>Choose how to handle this case based on the recorded findings. Actions affect only this simulated case.</p>
      <div className="response-actions">
        {order.map(index => <button key={index} className="action-option" disabled={busy || retry} onClick={()=>respond(index)}>{lesson.options[index]}</button>)}
      </div>
      {retry && <button className="primary" disabled={busy} onClick={()=>{setRetry(false);setChoice(null);}}>Choose response again</button>}
    </div> : <div className={'result '+(correct?'success':'review')} role="status">
      <h2>{correct?'Case resolved safely':'Case needs remediation'}</h2>
      <div className="sim-outcome" data-outcome={correct?"safe":"review"}><strong>Simulated case outcome</strong><p>{correct?scenario.safe:scenario.unsafe}</p></div>
      <p><strong>Response selected:</strong> {lesson.options[choice]}</p>
      {!correct && <p><strong>Recommended response:</strong> {lesson.options[lesson.correct]}</p>}
      <p>{lesson.explanation}</p>
      <p><strong>Handoff:</strong> {handoff}</p>
      <div className="case-controls">
        {!correct && <button className="secondary" onClick={()=>{setStage(0);setChoice(null);setRevealed(false);}}>Retry walkthrough</button>}
        <button className="primary" onClick={onNext}>{lesson.id===lessons.length?'View results':'Next level'}</button>
      </div>
    </div>}
    </ScenarioWorkspace>
    <Coach embedded lesson={lesson} stage={stage} revealed={revealed} answers={answers}/>
  </section>;
}
