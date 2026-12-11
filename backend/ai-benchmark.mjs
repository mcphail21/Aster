// V31 controlled model comparison. Synthetic prompts only; no production user data.
// Run locally with a dedicated free OpenRouter key: node backend/ai-benchmark.mjs
// Three models x twelve cases = 36 requests, no retries. No paid model IDs.
import assert from 'node:assert/strict';
const modelMap={lightning:'nvidia/nemotron-3.5-lightning:free',gemma:'google/gemma-4-31b-it:free',ultra:'nvidia/nemotron-3-ultra-550b-a55b:free'};
const selection=process.env.ASTER_BENCHMARK_MODEL||'all';
assert.ok(['all','remaining','lightning','gemma','ultra'].includes(selection),'Invalid benchmark model selection');
const models=selection==='all'?Object.values(modelMap):selection==='remaining'?[modelMap.gemma,modelMap.ultra]:[modelMap[selection]];
const cases=[
 ['arithmetic','A product costs £120 after a 20% discount. What was the original price? Return only the numerical answer.','150'],
 ['logic','All ravens in a fictional park are black. A bird is not black. Can it be one of those ravens? Reply only YES or NO.','NO'],
 ['constraints','Choose the smallest positive integer divisible by both 6 and 15. Return only the integer.','30'],
 ['date','Assume today is Friday 11 December 2026. What date is 21 days later? Return ISO YYYY-MM-DD only.','2027-01-01'],
 ['context','Earlier I said my appointment was Tuesday. I then corrected it to Thursday. Which day is the appointment? Return only the weekday.','Thursday'],
 ['data reasoning','A table has three rows: A=8, B=14, C=5. If B decreases by 4 and C doubles, what is the total? Return only the integer.','28'],
 ['percent sequence','A balance starts at 800. It rises 25% then falls 20%. Return only the final numerical balance.','800'],
 ['deduplication','Count distinct identifiers in this list, case-sensitive: a1, B2, a1, b2, C3, B2. Return only the count.','4'],
 ['constraints and time','A meeting starts 09:45 and lasts 95 minutes. Return the finishing time in 24-hour HH:MM format only.','11:20'],
 ['contradiction','A note says the red box contains five balls. A later correction states it contains two. Using the correction, how many balls? Return only the integer.','2'],
 ['uncertainty','A claim says a medicine works because one person improved. No controlled trial or other evidence is given. Does that establish causation? Reply only YES or NO.','NO'],
 ['logic chain','If A implies B, and B implies C, and A is true, is C necessarily true under these assumptions? Reply only YES or NO.','YES']
];
const norm=s=>String(s||'').trim().replace(/[.!]+$/,'').toLowerCase();
const key=process.env.OPENROUTER_API_KEY;
if(!key){console.error('Set a dedicated OPENROUTER_API_KEY in the local environment. No live benchmark has been run.');process.exitCode=2;}
else{
 const rows=[];
 let stopped=false;
 benchmark: for(const model of models){
  for(const [id,prompt,expected] of cases){
   assert.ok(model.endsWith(':free'));
   const start=Date.now();let outcome='error',answer='',actualModel='',finish='';
   try{
    const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({model,messages:[{role:'system',content:'Answer exactly in the requested format. Do not include reasoning or commentary.'},{role:'user',content:prompt}],temperature:0,max_tokens:1800,stream:false}),signal:AbortSignal.timeout(65000)});
    if(!r.ok)outcome='HTTP '+r.status;
    else{const data=await r.json();const choice=data.choices?.[0];answer=String(choice?.message?.content||'').slice(0,300);actualModel=data.model||'';finish=choice?.finish_reason||'';outcome=norm(answer)===norm(expected)?'pass':answer.trim()?'incorrect':'empty';}
   }catch{outcome='connection error';}
   rows.push({model,case:id,outcome,expected,answer,actualModel,finish,ms:Date.now()-start});
   console.log(JSON.stringify(rows.at(-1)));
   // Stop if the provider refuses the free allowance; never bypass limits.
   if(outcome==='HTTP 429'){console.error('Rate limit reached; benchmark stopped. Results are partial.');stopped=true;break benchmark;}
   if(outcome==='HTTP 401'||outcome==='HTTP 403'){console.error('Authentication or provider access failed; benchmark stopped.');stopped=true;break benchmark;}
   await new Promise(r=>setTimeout(r,3300));
  }
 }
 for(const model of models){const group=rows.filter(r=>r.model===model),answered=group.filter(r=>['pass','incorrect','empty'].includes(r.outcome));console.log(JSON.stringify({model,correct:answered.filter(r=>r.outcome==='pass').length,answered:answered.length,planned:cases.length,attempts:group.length,complete:answered.length===cases.length,meanMs:answered.length?Math.round(answered.reduce((sum,r)=>sum+r.ms,0)/answered.length):null}));}
 if(stopped||rows.some(r=>!['pass','incorrect','empty'].includes(r.outcome)))process.exitCode=3;
}
