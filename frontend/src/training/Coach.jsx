import React,{useEffect,useRef,useState} from 'react';
import { topics, coachReply, localIntent, modelAvailability, createCoachModel, classifyWithModel } from './coach';

export default function Coach({lesson,stage=0,revealed=false,answers={},embedded=false}){
  const [open,setOpen]=useState(!embedded);
  const [question,setQuestion]=useState('');
  const [messages,setMessages]=useState([]);
  const [status,setStatus]=useState('checking');
  const [working,setWorking]=useState(false);
  const [progress,setProgress]=useState(0);
  const session=useRef(null);
  const controller=useRef(null);
  const generation=useRef(0);
  useEffect(()=>{
    let alive=true;
    modelAvailability().then(v=>{if(alive)setStatus(v);});
    return()=>{alive=false;generation.current++;controller.current?.abort();session.current?.destroy?.();session.current=null;};
  },[]);
  // Clear stale stage-specific guidance when the case advances.
  useEffect(()=>{generation.current++;setMessages([]);setQuestion('');setWorking(false);},[lesson?.id,stage,revealed]);
  async function enable(){
    if(working||session.current)return;
    setWorking(true);setProgress(0);setStatus('loading');
    const abort=new AbortController();controller.current=abort;
    try{
      const result=await createCoachModel(globalThis.LanguageModel,setProgress,abort.signal);
      if(abort.signal.aborted){result.destroy?.();return;}
      session.current=result;setStatus('enabled');
    }catch{if(!abort.signal.aborted)setStatus('unavailable');}
    finally{if(!abort.signal.aborted)setWorking(false);}
  }
  function disable(){
    generation.current++;
    controller.current?.abort();session.current?.destroy?.();session.current=null;
    setWorking(false);setStatus('available');setProgress(0);
  }
  async function ask(text,intent){
    if(working||!text.trim())return;
    const id=++generation.current;
    setQuestion('');setWorking(true);
    const local=intent??localIntent(text);
    let selected=local;
    let useAI=false;
    if(!intent&&session.current){const r=await classifyWithModel(session.current,text,controller.current?.signal);selected=r.intent;useAI=r.usedAI;}
    if(id!==generation.current)return;
    setMessages(old=>[...old.slice(-7),{question:text.slice(0,240),answer:coachReply(selected,{lesson,stage,revealed,answers,question:text}),mode:useAI?'On-device AI assisted':'Reviewed guidance'}]);
    setWorking(false);
  }
  return <section className={'coach-panel '+(embedded?'coach-embedded':'')} aria-label="EnPhiSim training assistant">
    <header className="coach-header"><div className="coach-mark" aria-hidden="true">✦</div><div><h2>EnPhiSim Assistant</h2><p>{lesson?'Case-aware coaching · Level '+lesson.id:'Defensive security coach'}</p></div>{embedded&&<button className="secondary" aria-expanded={open} onClick={()=>setOpen(!open)}>{open?'Hide assistant':'Ask assistant'}</button>}</header>
    {open&&<div className="coach-content">
      <div className="coach-mode"><span className={'coach-mode-dot '+(status==='enabled'?'on':'')}/><strong>{status==='enabled'?'On-device AI enabled':'Reviewed guidance mode'}</strong>{['available','downloadable','downloading'].includes(status)&&<button className="secondary" disabled={working} onClick={enable}>Enable on-device AI</button>}{status==='enabled'&&<button className="secondary" onClick={disable}>Disable AI</button>}{status==='loading'&&<button className="secondary" onClick={disable}>Cancel model setup</button>}</div>
      {status==='loading'&&<p role="status">Preparing browser AI… {progress}%</p>}
      {status==='unavailable'&&<p className="subtle">Browser AI is unavailable here. The assistant still offers reviewed, case-aware guidance.</p>}
      {['available','downloadable','downloading'].includes(status)&&<p className="subtle">Optional browser AI recognises coaching questions locally. Enabling may download a model. No cloud AI account is needed.</p>}
      <p className="subtle">Ask about the current case, evidence, verification or learning progress. Do not enter real credentials, personal data or incident records.</p>
      <div className="coach-topics">{topics.map(t=><button key={t.id} className="secondary" disabled={working} onClick={()=>ask(t.label,t.id)}>{t.label}</button>)}</div>
      {messages.length>0&&<div className="coach-messages" aria-live="polite">{messages.map((m,i)=><div key={i} className="coach-exchange"><p className="coach-question">{m.question}</p><div className="coach-answer"><span>{m.mode}</span><p>{m.answer}</p></div></div>)}</div>}
      <form className="coach-form" onSubmit={e=>{e.preventDefault();ask(question);}}><label className="sr-only" htmlFor={embedded?'case-coach-question':'coach-question'}>Ask a defensive training question</label><input id={embedded?'case-coach-question':'coach-question'} value={question} onChange={e=>setQuestion(e.target.value)} maxLength={240} placeholder="Ask about evidence or verification…" autoComplete="off"/><button className="primary" disabled={!question.trim()||working} type="submit">{working?'Working…':'Ask'}</button></form>
      {messages.length>0&&<button className="secondary coach-clear" onClick={()=>{generation.current++;setMessages([]);setQuestion('');setWorking(false);}}>Clear conversation</button>}
      <p className="coach-footnote">Coaching is educational, not a live security assessment. Conversations are not saved to Supabase.</p>
    </div>}
  </section>;
}
