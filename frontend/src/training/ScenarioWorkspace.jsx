import React from 'react';
import { scenarioThemes } from './scenarios';

function Fields({ fields }) {
  return <dl className="scenario-fields sim-fields">{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>;
}

function Artifact({ scenario, opened, action, onInspect, busy }) {
  const { type, artifact, fields }=scenario;
  const theme=scenarioThemes[type];
  return <div className={'sim-artifact sim-'+type} data-testid="scenario-artifact">
    {type==='browser' && <div className="sim-browserbar"><span aria-hidden="true">● ● ●</span><span className="sim-address">Read-only destination inspection</span><span>Offline</span></div>}
    {type==='mobile' && <div className="sim-phonebar"><span>09:41</span><span>Training device · offline</span></div>}
    {type==='mail' && <div className="sim-appbar"><span>Inbox</span><span>Reported items <strong>1</strong></span></div>}
    {type==='finance' && <div className="sim-appbar"><span>Records / approvals</span><span className="sim-status amber">On hold</span></div>}
    {type==='file' && <div className="sim-appbar"><span>File metadata</span><span className="sim-status amber">Read only</span></div>}
    {type==='identity' && <div className="sim-appbar"><span>Accounts / events</span><span>Review required</span></div>}
    {type==='voice' && <div className="sim-appbar"><span>Call history</span><span>Summary only · no audio</span></div>}
    {type==='soc' && <div className="sim-appbar"><span>Case queue / active investigation</span><span className="sim-status amber">Open</span></div>}
    {!['browser','mobile','mail','finance','file','identity','voice','soc'].includes(type)&&<div className="sim-appbar"><span>{theme.panel}</span><span className="sim-status amber">Read-only evidence</span></div>}
    <div className="sim-artifact-body">
      <div className="sim-record-heading"><span className="sim-record-icon" aria-hidden="true">{theme.icon}</span><div><span className="sim-meta">{theme.panel}</span><h3>{artifact}</h3></div></div>
      <Fields fields={fields}/>
      <button className="sim-inspect" disabled={opened||busy} onClick={onInspect}>{opened?'Evidence inspected':action}</button>
    </div>
  </div>;
}
export default function ScenarioWorkspace({scenario, stage, revealed, steps, busy, onReveal, onContinue, children}) {
  const theme=scenarioThemes[scenario.type];
  const evidenceDone=stage>0||(stage===0&&revealed);
  const verified=stage>1||(stage===1&&revealed);
  const events=[['09:41','Case assigned to your queue'], ...(evidenceDone?[['09:42','Evidence inspected']]:[]), ...(verified?[['09:44','Trusted record checked']]:[]), ...(stage===3?[['09:46','Simulated response recorded']]:[])];
  return <section className="scenario-console" data-scenario={scenario.type} aria-label={theme.name+' simulation'}>
    <div className="sim-consolebar"><div><span className="sim-console-icon" aria-hidden="true">{theme.icon}</span><strong>{theme.name}</strong><span className="sim-caseid">CASE-{String(scenario.id).padStart(3,'0')}</span></div><span className="sim-lab"><span/> Training simulation</span></div>
    <div className="sim-mission"><strong>Your assignment</strong><p>{scenario.brief}</p></div>
    <div className="sim-layout">
      <div className="sim-main">
        {stage===0&&<><Artifact scenario={scenario} opened={revealed} action={steps[0].action} onInspect={onReveal} busy={busy}/>
          {revealed&&<div className="sim-finding" role="status"><strong>Inspection finding</strong><p>{steps[0].evidence}</p></div>}
          <button className="primary sim-next" disabled={!revealed||busy} onClick={onContinue}>Continue to verification</button></>}
        {stage===1&&<><div className="sim-trusted"><div className="sim-appbar"><span>Independent trusted workspace</span><span className="sim-status green">Approved source</span></div><div className="sim-artifact-body"><h3>{scenario.source}</h3>
          {!revealed?<p className="sim-muted">Open the authorized record to compare it with the reported artifact.</p>:<Fields fields={scenario.reference}/>}
          <button className="sim-inspect" disabled={revealed||busy} onClick={onReveal}>{revealed?'Record checked':steps[1].action}</button></div></div>
          {revealed&&<div className="sim-finding" role="status"><strong>Verification finding</strong><p>{steps[1].evidence}</p></div>}
          <button className="primary sim-next" disabled={!revealed||busy} onClick={onContinue}>Continue to response</button></>}
        {stage>=2&&children}
      </div>
      <aside className="sim-sidebar" aria-label="Case activity">
        <h3>Activity timeline</h3>
        <p className="sim-muted">Simulated case time</p>
        <ol className="sim-events" aria-live="polite">{events.map(([time,event])=><li key={event}><time>{time}</time><span>{event}</span></li>)}</ol>
        <h3>Evidence log</h3>
        {!evidenceDone?<p className="sim-muted">No findings recorded yet.</p>:<><div className="sim-evidence"><strong>Reported artifact</strong><p>{steps[0].evidence}</p></div>{verified&&<div className="sim-evidence"><strong>Trusted reference</strong><p>{steps[1].evidence}</p></div>}</>}
      </aside>
    </div>
  </section>;
}
