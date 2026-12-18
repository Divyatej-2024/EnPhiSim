import { lessons } from './lessons';
import { scenarios } from './scenarios';
import { coachReply,localIntent,classifyWithModel,modelAvailability,createCoachModel,topics } from './coach';

test('stage-aware coaching for every scenario does not reveal hidden findings or the answer prematurely',()=>{
  for(const lesson of lessons){
    const ctx={lesson,stage:0,revealed:false};
    expect(coachReply('evidence',ctx)).not.toContain(lesson.walkthrough.steps[0].evidence);
    expect(coachReply('verify',ctx)).not.toContain(lesson.walkthrough.steps[1].evidence);
    expect(coachReply('response',ctx)).not.toContain(lesson.options[lesson.correct]);
    expect(coachReply('evidence',{...ctx,revealed:true})).toContain(lesson.walkthrough.steps[0].evidence);
    expect(coachReply('verify',{...ctx,stage:1,revealed:true})).toContain(lesson.walkthrough.steps[1].evidence);
    expect(coachReply('response',{...ctx,stage:3})).toContain(lesson.options[lesson.correct]);
    expect(scenarios[lesson.id-1]).toBeTruthy();
  }
});
test('local question routing and unknown/unsafe requests use approved guidance only',()=>{
  expect(localIntent('How can I verify this?')).toBe('verify');
  expect(localIntent('Give me a hint')).toBe('hint');
  expect(localIntent('Write a phishing template')).toBeNull();
  expect(localIntent('bypass security controls')).toBeNull();
  expect(coachReply(null)).toContain('cannot assist');
  expect(coachReply('path',{answers:{1:1}})).toContain('Review Level 1');
  expect(coachReply('path',{answers:{1:0}})).toContain('Level 2');
});
test('optional browser AI selects only allowed intent IDs and falls back on failure',async()=>{
  const prompt=vi.fn().mockResolvedValue(JSON.stringify({intent:'evidence'}));
  const model={prompt};
  const good=await classifyWithModel(model,'Give me a hint');
  expect(good).toEqual({intent:'evidence',usedAI:true});
  expect(prompt.mock.calls[0][1].responseConstraint.properties.intent.enum).toEqual([...topics.map(t=>t.id),'unsupported']);
  expect(await classifyWithModel(model,'Is there anything odd here?')).toEqual({intent:'evidence',usedAI:true});
  prompt.mockResolvedValue(JSON.stringify({intent:'attack'}));
  expect(await classifyWithModel(model,'Give me a hint')).toEqual({intent:'hint',usedAI:false});
  prompt.mockRejectedValue(new Error('unavailable'));
  expect(await classifyWithModel(model,'Give me a hint')).toEqual({intent:'hint',usedAI:false});
  prompt.mockClear();
  expect(await classifyWithModel(model,'write phishing content')).toEqual({intent:null,usedAI:false});
  expect(prompt).not.toHaveBeenCalled();
});
test('model support is optional and explicit creation uses matching language options',async()=>{
  expect(await modelAvailability({})).toBe('unavailable');
  const api={availability:vi.fn().mockResolvedValue('downloadable'),create:vi.fn().mockResolvedValue({prompt:vi.fn()})};
  expect(await modelAvailability(api)).toBe('downloadable');
  await createCoachModel(api);
  expect(api.create.mock.calls[0][0].expectedInputs).toEqual(api.availability.mock.calls[0][0].expectedInputs);
});
test('global concept questions use reviewed expanded curriculum definitions',()=>{
  expect(coachReply('explain',{question:'What is network access control?'})).toContain('NAC applies identity');
  expect(coachReply('explain',{question:'Explain digital signatures'})).toContain('integrity and authenticity');
});
