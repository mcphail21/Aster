// V31 controlled model comparison. Synthetic prompts only; no production user data.
// Run locally with a dedicated free OpenRouter key: node backend/ai-benchmark.mjs
// Three models x six cases = 18 requests, no retries. No paid model IDs.
import assert from 'node:assert/strict';
const models=['nvidia/nemotron-3.5-lightning:free','google/gemma-4-31b-it:free','nvidia/nemotron-3-ultra-550b-a55b:free'];
const cases=[
 ['arithmetic','A product costs £120 after a 20% discount. What was the original price? Return only the numerical answer.','150'],
 ['logic','All ravens in a fictional park are black. A bird is not black. Can it be one of those ravens? Reply only YES or NO.','NO'],
 ['constraints','Choose the smallest positive integer divisible by both 6 and 15. Return only the integer.','30'],
 ['date','Assume today is Friday 11 December 2026. What date is 21 days later? Return ISO YYYY-MM-DD only.','2027-01-01'],
 ['context','Earlier I said my appointment was Tuesday. I then corrected it to Thursday. Which day is the appointment? Return only the weekday.','Thursday'],
 ['data reasoning','A table has three rows: A=8, B=14, C=5. If B decreases by 4 and C doubles, what is the total? Return only the integer.','28']
];
const norm=s=>String(s||'').trim().replace(/[.!]+$/,'').toLowerCase();
const key=process.env.OPENROUTER_API_KEY;
if(!key){console.error('Set a dedicated OPENROUTER_API_KEY in the local environment. No live benchmark has been run.');process.exitCode=2;}
else{
 const rows=[];
 for(const model of models){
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
   if(outcome==='HTTP 429'){console.error('Rate limit reached; benchmark stopped. Results are partial.');process.exit(3);}
   await new Promise(r=>setTimeout(r,3300));
  }
 }
 for(const model of models){const group=rows.filter(r=>r.model===model);console.log(JSON.stringify({model,correct:group.filter(r=>r.outcome==='pass').length,total:group.length,meanMs:Math.round(group.reduce((sum,r)=>sum+r.ms,0)/group.length)}));}
}
