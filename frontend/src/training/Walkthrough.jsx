import React, { useState } from 'react';
import { lessons, modules } from './lessons';

const optionOrders = [[1, 0, 2], [2, 1, 0], [0, 2, 1], [2, 0, 1], [1, 2, 0], [0, 1, 2]];
const stages = ['Inspect', 'Verify', 'Respond', 'Debrief'];

export default function Walkthrough({ lesson, answers, busy, onSave, onNext }) {
  const [stage, setStage] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [choice, setChoice] = useState(null);
  const [retry, setRetry] = useState(false);
  const { role, steps, handoff } = lesson.walkthrough;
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
    <div className="case-brief"><h2>Case brief</h2><p>{lesson.question.split(/(?<=[.!])\s+/)[0].endsWith('?') ? 'A case has been assigned to your response queue. Work through the evidence and verification record before deciding how to handle it.' : lesson.question.split(/(?<=[.!])\s+/)[0]}</p></div>
    {stage < 2 ? <div className="case-workspace" key={stage}>
      <h2>{steps[stage].title}</h2>
      <p>{stage===0?'Use the simulated inspection action to uncover evidence. No real content will be opened.':'Use the trusted reference to check whether the request is authorized.'}</p>
      <button className="secondary" disabled={revealed || busy} onClick={()=>setRevealed(true)}>{steps[stage].action}</button>
      {revealed && <div className="evidence" role="status"><strong>Finding</strong><p>{steps[stage].evidence}</p></div>}
      <button className="primary submit" disabled={!revealed || busy} onClick={proceed}>{stage===0?'Continue to verification':'Continue to response'}</button>
    </div> : stage === 2 ? <div className="case-workspace">
      <h2>Carry out a simulated response</h2>
      <p>Choose your action based on the evidence in the case record. Nothing is sent, opened or executed outside this training app.</p>
      <div className="response-actions">
        {order.map(index => <button key={index} className="action-option" disabled={busy || retry} onClick={()=>respond(index)}>{lesson.options[index]}</button>)}
      </div>
      {retry && <button className="primary" disabled={busy} onClick={()=>{setRetry(false);setChoice(null);}}>Choose response again</button>}
    </div> : <div className={'result '+(correct?'success':'review')} role="status">
      <h2>{correct?'Case resolved safely':'Case needs remediation'}</h2>
      <p><strong>Response selected:</strong> {lesson.options[choice]}</p>
      {!correct && <p><strong>Recommended response:</strong> {lesson.options[lesson.correct]}</p>}
      <p>{lesson.explanation}</p>
      <p><strong>Handoff:</strong> {handoff}</p>
      <div className="case-controls">
        {!correct && <button className="secondary" onClick={()=>{setStage(0);setChoice(null);setRevealed(false);}}>Retry walkthrough</button>}
        <button className="primary" onClick={onNext}>{lesson.id===lessons.length?'View results':'Next level'}</button>
      </div>
    </div>}
    {(stage>0 || revealed) && <details className="case-notes" open>
      <summary>Case record</summary>
      <dl>{steps.filter((_,i)=>i<stage || (i===stage&&revealed)).map(s=><React.Fragment key={s.title}><dt>{s.title}</dt><dd>{s.evidence}</dd></React.Fragment>)}</dl>
    </details>}
  </section>;
}
