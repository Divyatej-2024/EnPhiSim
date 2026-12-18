import React,{useState} from 'react';
import { lessons,modules } from './lessons';
import { scenarioThemes,scenarios } from './scenarios';
import { concepts } from './coach';

export function CaseLibrary({answers,onOpen}){
  const [search,setSearch]=useState('');
  const [filter,setFilter]=useState('all');
  const [channel,setChannel]=useState('all');
  const [module,setModule]=useState('all');
  const q=search.trim().toLowerCase();
  const visible=lessons.filter(l=>{
    const s=scenarios[l.id-1], done=Object.hasOwn(answers,l.id), safe=done&&answers[l.id]===l.correct;
    return (!q||[l.title,l.walkthrough.role,modules[l.module-1],s.artifact,s.brief].join(' ').toLowerCase().includes(q))&&(module==='all'||String(l.module)===module)&&(channel==='all'||s.type===channel)&&(filter==='all'||(filter==='review'&&done&&!safe)||(filter==='new'&&!done)||(filter==='safe'&&safe));
  });
  return <><div className="library-controls"><label>Search cases<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Title, role or scenario" /></label><label>Progress<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">All cases</option><option value="new">Not started</option><option value="review">Needs review</option><option value="safe">Safe response</option></select></label><label>Workspace<select value={channel} onChange={e=>setChannel(e.target.value)}><option value="all">All workspaces</option>{Object.entries(scenarioThemes).map(([id,t])=><option key={id} value={id}>{t.name}</option>)}</select></label><label>Module<select value={module} onChange={e=>setModule(e.target.value)}><option value="all">All modules</option>{modules.map((name,i)=><option key={name} value={i+1}>{name}</option>)}</select></label></div>
    <p className="subtle" role="status">{visible.length} of {lessons.length} cases</p><div className="case-catalog">{visible.map(l=>{const s=scenarios[l.id-1],t=scenarioThemes[s.type],done=Object.hasOwn(answers,l.id),safe=done&&answers[l.id]===l.correct;return <article key={l.id} className="catalog-row"><div className="catalog-icon" aria-hidden="true">{t.icon}</div><div><span className="catalog-meta">Level {l.id} · {t.name}</span><h3>{l.title}</h3><p>{s.brief}</p><span className={'catalog-state '+(safe?'safe':done?'review':'')}>{safe?'Safe response':done?'Needs review':'Not started'}</span></div><button className="secondary" onClick={()=>onOpen(l.id)}>{done?'Review case':'Open case'}</button></article>;})}</div>
    {visible.length===0&&<p>No matching cases. Change the search or filters.</p>}</>;
}
export default function LearningHub({answers,onOpen}){
  const [tab,setTab]=useState('cases');
  const [conceptSearch,setConceptSearch]=useState('');
  const matchingConcepts=concepts.filter(([name,description])=>(name+' '+description).toLowerCase().includes(conceptSearch.toLowerCase().trim()));
  return <section className="training-card"><p className="eyebrow">Learning centre</p><h1>Explore the training library</h1><p className="lead">Choose a case by workspace or progress, or revise key defensive security concepts.</p><div className="hub-tabs" aria-label="Learning library views"><button className={tab==='cases'?'primary':'secondary'} aria-pressed={tab==='cases'} onClick={()=>setTab('cases')}>Scenario catalogue</button><button className={tab==='concepts'?'primary':'secondary'} aria-pressed={tab==='concepts'} onClick={()=>setTab('concepts')}>Security glossary</button><button className={tab==='playbook'?'primary':'secondary'} aria-pressed={tab==='playbook'} onClick={()=>setTab('playbook')}>Response playbook</button></div>
    {tab==='cases'?<CaseLibrary answers={answers} onOpen={onOpen}/>:tab==='concepts'?<div className="concept-list"><label>Search concepts<input value={conceptSearch} onChange={e=>setConceptSearch(e.target.value)} placeholder="Search security concepts"/></label><p role="status">{matchingConcepts.length} concepts</p>{matchingConcepts.map(([name,explanation])=><details key={name}><summary>{name}</summary><p>{explanation}</p></details>)}</div>:<div className="playbook"><h2>Defensive response checklist</h2>{[['Pause','Do not interact with the suspicious content.'],['Inspect','Review available metadata and record relevant facts safely.'],['Verify','Check an independent, approved record or contact.'],['Respond','Apply documented controls and avoid unnecessary changes.'],['Report','Use the authorized incident channel and preserve evidence.'],['Follow up','Follow security-team instructions and review the outcome.']].map(([name,desc],i)=><div key={name}><span>{i+1}</span><section><h3>{name}</h3><p>{desc}</p></section></div>)}</div>}
  </section>
}
