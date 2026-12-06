const GIFS={"bent-over-rows":"./gifs/bent-over-rows.gif","bicep-curls":"./gifs/bicep-curls.gif","dead-bugs":"./gifs/dead-bugs.gif","dumbbell-floor-press":"./gifs/dumbbell-floor-press.gif","dumbbell-overhead-press":"./gifs/dumbbell-overhead-press.gif","gentle-stretching":"./gifs/gentle-stretching.gif","goblet-squats":"./gifs/goblet-squats.gif","hammer-curls":"./gifs/hammer-curls.gif","jumping-jacks":"./gifs/jumping-jacks.gif","overhead-triceps-extensions":"./gifs/overhead-triceps-extensions.gif","push-ups":"./gifs/push-ups.gif","reverse-flyes":"./gifs/reverse-flyes.gif","reverse-lunges":"./gifs/reverse-lunges.gif","romanian-deadlifts":"./gifs/romanian-deadlifts.gif","side-planks":"./gifs/side-planks.gif","squat-to-press":"./gifs/squat-to-press.gif","suitcase-march":"./gifs/suitcase-march.gif","weighted-calf-raises":"./gifs/weighted-calf-raises.gif","weighted-crunches":"./gifs/weighted-crunches.gif","weighted-glute-bridges":"./gifs/weighted-glute-bridges.gif"};
const exerciseKey=n=>n.toLowerCase().replace(" (switch halfway)","").replaceAll(" ","-");
const gifFor=n=>GIFS[exerciseKey(n)];
const FORM_CUES={
  "jumping-jacks": "Start with feet together and arms at your sides. Jump your feet apart as you raise your arms overhead. Return to the start and land softly. Step side to side for a lower impact option.",
  "dumbbell-floor-press": "Lie on your back with knees bent and feet flat. Hold dumbbells above your chest. Lower until your upper arms gently touch the floor, then press up. Keep wrists straight.",
  "dumbbell-overhead-press": "Stand tall with dumbbells at shoulder height. Brace your core and press overhead. Lower slowly to your shoulders. Avoid arching your lower back.",
  "push-ups": "Place hands slightly wider than shoulders. Keep your body in a straight line. Bend your elbows to lower your chest, then push back up. Use your knees if needed.",
  "overhead-triceps-extensions": "Hold one dumbbell securely with both hands overhead. Keep upper arms near your ears. Bend your elbows to lower the weight behind your head, then straighten them without arching your back.",
  "goblet-squats": "Hold a dumbbell at your chest. Keep feet about shoulder width apart. Bend hips and knees, keeping heels down and knees tracking over toes. Push through your feet to stand.",
  "romanian-deadlifts": "Hold dumbbells in front of your thighs. Soften your knees and push your hips back, keeping your back neutral and weights close. Stop when you feel a hamstring stretch, then stand tall.",
  "reverse-lunges": "Stand with dumbbells at your sides. Step one foot back and bend both knees, keeping your front knee in line with your toes. Push through the front foot to stand. Alternate legs.",
  "weighted-calf-raises": "Stand tall with dumbbells at your sides. Raise your heels slowly, balance on the balls of your feet, then lower with control. Use a sturdy support if needed.",
  "bent-over-rows": "Hinge at your hips with soft knees and a neutral back. Let the dumbbells hang below your shoulders. Pull your elbows toward your ribs, then lower slowly without swinging.",
  "reverse-flyes": "Hinge forward with soft knees and a neutral back. Use light dumbbells and slightly bent elbows. Raise your arms out to the sides, then lower slowly without shrugging.",
  "bicep-curls": "Stand tall with palms facing forward and elbows close to your sides. Curl the dumbbells toward your shoulders, then lower slowly. Keep your torso still.",
  "hammer-curls": "Hold dumbbells with palms facing each other. Keep elbows near your sides as you curl toward your shoulders. Lower with control, without swinging.",
  "weighted-crunches": "Lie on your back, knees bent and feet flat. Hold a light dumbbell close to your chest. Curl your shoulders off the floor, then lower slowly. Keep your neck relaxed.",
  "dead-bugs": "Lie on your back with arms up and knees bent above your hips. Slowly extend one arm and the opposite leg. Keep your lower back steady. Return and alternate sides.",
  "side-planks": "Lie on one side with your elbow under your shoulder. Lift your hips until your body forms a straight line. Hold and breathe steadily. Switch sides when prompted.",
  "suitcase-march": "Hold one dumbbell at your side. Stand tall without leaning. Slowly march in place, alternating knees while keeping your hips level. Switch the weight to the other hand when prompted.",
  "squat-to-press": "Hold dumbbells at shoulder height. Squat with heels down and knees tracking over toes. Stand up, then press the weights overhead. Lower to your shoulders and repeat.",
  "weighted-glute-bridges": "Lie on your back with knees bent and feet flat. Hold a dumbbell securely across your hips. Squeeze your glutes to lift your hips, then lower slowly without arching your back.",
  "gentle-stretching": "Slow your breathing. Gently stretch your hamstrings, reach overhead, lean to each side, and stretch each thigh. Hold each stretch comfortably without bouncing or forcing the movement."
};
const formFor=n=>FORM_CUES[exerciseKey(n)]||"";
const plans=[['Chest, shoulders & triceps','Dumbbell floor press','Dumbbell overhead press','Push-ups','Overhead triceps extensions'],['Legs & glutes','Goblet squats','Romanian deadlifts','Reverse lunges','Weighted calf raises'],['Back & biceps','Bent-over rows','Reverse flyes','Bicep curls','Hammer curls'],['Abs & core','Weighted crunches','Dead bugs','Side planks (switch halfway)','Suitcase march (switch halfway)'],['Full body','Squat to press','Bent-over rows','Weighted glute bridges','Push-ups']];
const $=id=>document.getElementById(id), names=['Mon','Tue','Wed','Thu','Fri'];let day=Math.min(4,Math.max(0,new Date().getDay()-1)),steps=[],idx=0,left=60000,running=false,deadline=0,ac,skipped=false,half=false;const fmt=ms=>{let s=Math.ceil(ms/1000);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function week(){let d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return 'daily10-'+d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
function history(){try{return JSON.parse(localStorage.getItem(week())||'[]')}catch{return []}}
function save(){try{localStorage.setItem(week(),JSON.stringify([...new Set([...history(),day])]))}catch{}}
const speechCtor=()=>window.SpeechSynthesisUtterance||(typeof SpeechSynthesisUtterance==='function'?SpeechSynthesisUtterance:null);
const hasSpeech=()=>{try{return !!window.speechSynthesis&&typeof window.speechSynthesis.speak==='function'&&typeof speechCtor()==='function'}catch{return false}};
const unavailableSpeech='Voice playback is unavailable in this browser. You can still select coaching and read on-screen tips. Open the published app in Chrome, Edge or Safari and try Preview voice.';
const VOICE_PREFS='daily10-coach-preferences';
let coachPrefs={voice:'',rate:1}, availableVoices=[];
try{let stored=JSON.parse(localStorage.getItem(VOICE_PREFS)||'{}');if(typeof stored.voice==='string')coachPrefs.voice=stored.voice;if(typeof stored.rate==='number'&&Number.isFinite(stored.rate))coachPrefs.rate=Math.round(Math.max(.75,Math.min(1.5,stored.rate))*20)/20}catch{}
function saveCoachPrefs(){try{localStorage.setItem(VOICE_PREFS,JSON.stringify(coachPrefs))}catch{}}
function updateRate(){ $('coach-rate').value=coachPrefs.rate; $('coach-rate-value').textContent=coachPrefs.rate.toFixed(2)+'x'; $('coach-rate').setAttribute('aria-valuetext',coachPrefs.rate.toFixed(2)+' times normal speed') }
function refreshVoices(){
 if(!hasSpeech()){$('voice-status').textContent=unavailableSpeech;return;}
 try{availableVoices=window.speechSynthesis.getVoices().filter(v=>/^en(?:[-_]|$)/i.test(v.lang));}catch{availableVoices=[]}
 availableVoices.sort((a,b)=>Number(b.default)-Number(a.default)||a.name.localeCompare(b.name));
 let select=$('coach-voice');select.replaceChildren();let def=document.createElement('option');def.value='';def.textContent='Default English voice';select.append(def);
 for(let v of availableVoices){let opt=document.createElement('option');opt.value=v.voiceURI;opt.textContent=v.name+' ('+v.lang+')'+(v.localService?'':' - online');select.append(opt)}
 let found=availableVoices.some(v=>v.voiceURI===coachPrefs.voice);select.value=found?coachPrefs.voice:'';
 $('voice-status').textContent=coachPrefs.voice&&!found?'Saved voice is not currently available. Using the default until it returns.':availableVoices.length?'Choose from '+availableVoices.length+' English voices supplied by your device/browser.':'No named English voices listed yet. The default may still work.';
}
function stopVoice(){if(hasSpeech()){try{window.speechSynthesis.cancel()}catch{}}}
function speak(msg,mode='regular',done){
 if(mode==='regular'&&!$('voice').checked)return false;
 if(mode==='ai'&&!$('ai-speak').checked)return false;
 if(!hasSpeech()){$('voice-status').textContent=unavailableSpeech;return false}
 try{stopVoice();let u=new (speechCtor())(msg);let selected=availableVoices.find(v=>v.voiceURI===coachPrefs.voice);if(selected){u.voice=selected;u.lang=selected.lang}else u.lang='en';u.rate=coachPrefs.rate;
 u.onstart=()=>{if(mode==='preview')$('voice-status').textContent='Playing voice preview.'};
 u.onend=()=>{if(mode==='preview')refreshVoices();done?.(true)};
 u.onerror=e=>{done?.(false);if(!['canceled','interrupted'].includes(e.error))$('voice-status').textContent='Speech could not play ('+(e.error||'unknown error')+'). Try the default voice or open the app in a supported browser.'};
 window.speechSynthesis.speak(u);return true}catch{$('voice-status').textContent='Speech could not play on this device. Try another voice or browser.';return false}
}
function initCoachSettings(){
 updateRate();
 $('voice').disabled=false;$('ai-speak').disabled=false;$('voice-settings').disabled=false;
 refreshVoices();if(hasSpeech())window.speechSynthesis.addEventListener?.('voiceschanged',refreshVoices);window.addEventListener('focus',refreshVoices);
 $('coach-voice').addEventListener('change',()=>{coachPrefs.voice=$('coach-voice').value;saveCoachPrefs();if(!running)stopVoice();refreshVoices()});
 $('coach-rate').addEventListener('input',()=>{coachPrefs.rate=Number($('coach-rate').value);updateRate();saveCoachPrefs();if(!running)stopVoice()});
 $('preview-voice').onclick=()=>{if(!running){refreshVoices();speak('This is your Daily Ten coach. Keep your core engaged and move with control. Breathe steadily.','preview')}};
}

function beep(){if($('sound').checked&&ac){try{let o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=660;g.gain.value=.07;o.start();o.stop(ac.currentTime+.18)}catch{}}}
function cue(msg){beep();speak(msg)}
function phaseMessage(s){if(!s)return 'Workout complete';if(s.type==='Rest'){let next=steps[idx+1];return 'Rest for twenty seconds.'+(next?' Next: '+next.name+'.':'')}return s.type+'. '+s.name+'. '+formFor(s.name)}
function resumeMessage(){let s=steps[idx];if(!s)return 'Workout complete';return 'Resume. '+s.name+'.'+(left>30000&&s.type!=='Rest'&&!half?' '+formFor(s.name):'')}

// Setup time is deliberately separate from the 10 minutes of timed intervals.
let stage='idle', prepToken=0, speechLimit=0, needsPose=false, manualPose=false,
 countEnd=0, countShown=0, prepText='';
function invalidatePrep(){prepToken++;speechLimit=0;stopVoice();}
function setStage(value,text=''){stage=value;prepText=text;render()}
function afterInstructions(){speechLimit=0;setStage('position',needsPose&&!manualPose?'Get into the starting position shown. Wait for the camera check.':'Get ready.');}
function beginPrep(resume=false,keepCameraRequirement=false){
 invalidatePrep();manualPose=false;needsPose=(keepCameraRequirement&&needsPose)||!!formCoach?.cameraRequested();
 setStage('instructions','Listen to the coach. Your exercise timer has not started.');
 const token=prepToken;const msg=resume?'Resume. '+steps[idx].name+'. Return to your starting position.':phaseMessage(steps[idx]);
 if(!$('voice').checked){afterInstructions();return;}
 speechLimit=performance.now()+Math.max(20000,msg.split(/\s+/).length*1000/coachPrefs.rate+12000);
 const result=speak(msg,'regular',ok=>{if(token!==prepToken||stage!=='instructions'||!running)return; if(ok)afterInstructions();else{speechLimit=0;setStage('speech-error','Voice could not finish. Read the instructions, then select Continue.')}});
 if(!result&&token===prepToken&&stage==='instructions'){speechLimit=0;setStage('speech-error','Voice unavailable. Read the instructions, then select Continue.');}
}
function beginCount(now){countEnd=now+3000;countShown=0;setStage('countdown','Hold your starting position.');countTick(now)}
function countTick(now){let n=Math.ceil((countEnd-now)/1000);if(n<=0){invalidatePrep();deadline=now+left;setStage('timed','');cue('Go');return;}if(n!==countShown){countShown=n;beep();speak(String(n));render();}}
function startInterval(resume=false,keepCameraRequirement=false){if(steps[idx].type==='Rest'){invalidatePrep();deadline=performance.now()+left;setStage('timed','');cue(resume?'Resume rest.':phaseMessage(steps[idx]));}else beginPrep(resume,keepCameraRequirement);}
function setup(){invalidatePrep();formCoach?.reset();running=false;stage='idle';needsPose=manualPose=false;prepText='';idx=0;left=60000;skipped=false;half=false;steps=[{name:'Jumping jacks',type:'Warm-up',ms:60000}];for(let r=1;r<=2;r++)plans[day].slice(1).forEach((name,i)=>steps.push({name,type:'Exercise',ms:40000,r,i},{name:'Rest & prepare',type:'Rest',ms:20000,r}));steps.push({name:'Gentle stretching',type:'Cooldown',ms:60000});render()}
function render(){formCoach?.update(steps[idx]?{...steps[idx],index:idx,running,stage,nextName:steps[idx+1]?.name}:null);$('preview-voice').disabled=running;let s=steps[idx],elapsed=steps.slice(0,idx).reduce((a,b)=>a+b.ms,0)+(s?s.ms-left:0);$('focus').textContent=plans[day][0];$('phase').textContent=running&&stage!=='timed'?({'instructions':'INSTRUCTIONS','speech-error':'READ INSTRUCTIONS','position':'GET INTO POSITION','countdown':'GET READY'}[stage]||s?.type):s?.type||'Complete';$('clock').textContent=running&&stage==='countdown'?String(countShown||3):fmt(left);$('prep-status').hidden=!running||stage==='timed';$('prep-status').textContent=prepText;$('prep-continue').hidden=!running||stage!=='speech-error';$('manual-start').hidden=!running||stage!=='position'||!needsPose||manualPose;$('manual-start').textContent='Continue without AI confirmation';$('move').textContent=s?.name||'Workout complete!';let demo=$('demo'), target=s?.type==='Rest'?steps[idx+1]:s;let show=target&&target.type!=='Rest';demo.hidden=!show;if(show){let src=gifFor(target.name);if(demo.getAttribute('src')!==src){demo.src=src;demo.alt='Illustrated movement: '+target.name}}let tip=$('form-tip');if(tip){tip.textContent=show?formFor(target.name):'';tip.hidden=!show||!formFor(target.name)}$('next').textContent=steps[idx+1]?'Next: '+steps[idx+1].name:'';$('round').textContent=s?.r?'Round '+s.r+' of 2':'';$('start').textContent=!s?'Restart':running?'Pause':elapsed?'Resume':'Start workout';$('progress').value=elapsed/1000;$('elapsed').textContent=fmt(elapsed)+' / 10:00 timed activity (setup extra)';$('skip').disabled=!s;if($('moves').dataset.day!==String(day)){$('moves').dataset.day=day;$('moves').replaceChildren(...plans[day].slice(1).map(n=>{let li=document.createElement('li'),details=document.createElement('details'),summary=document.createElement('summary'),img=document.createElement('img');summary.textContent=n+' · 40s';img.alt='Illustrated movement: '+n;img.loading='lazy';img.src=gifFor(n);details.append(summary,img);li.append(details);return li}))}[...$('moves').children].forEach((li,i)=>li.className=s?.i===i?'active':'');[...$('days').children].forEach((b,i)=>{b.className=i===day?'active':'';b.setAttribute('aria-pressed',i===day)});$('history').textContent=names.map((n,i)=>n+(history().includes(i)?' ✓':' ○')).join('   ')}
function advance(){invalidatePrep();idx++;half=false;needsPose=manualPose=false;if(idx===steps.length){left=0;running=false;stage='idle';if(!skipped)save();formCoach?.finish();cue('Workout complete')}else{left=steps[idx].ms;if(running)startInterval();else stage='idle'}render()}
function tick(){if(!running)return;let now=performance.now();
 if(stage==='instructions'){if(speechLimit&&now>=speechLimit){invalidatePrep();setStage('speech-error','Voice did not finish. Read the instructions, then select Continue.')}return;}
 if(stage==='speech-error')return;
 if(stage==='position'||stage==='countdown'){
  if(!manualPose&&!needsPose&&formCoach?.cameraRequested()){needsPose=true;if(stage==='position')setStage('position','Get into the starting position shown. Wait for the camera check.');}
  const ready=!needsPose||manualPose||formCoach?.ready();
  if(!ready){if(stage==='countdown'){invalidatePrep();setStage('position','Position lost. Get ready again for a fresh countdown.')}return;}
  if(stage==='position'){if(hasSpeech()&&(window.speechSynthesis.speaking||window.speechSynthesis.pending))return;beginCount(now);}else countTick(now);return;
 }
 if(stage!=='timed')return;
 left=Math.max(0,deadline-now);if(left===0){advance();return;}
 if(!half&&steps[idx].name.includes('switch halfway')&&left<=20000){half=true;cue(exerciseKey(steps[idx].name)==='suitcase-march'?'Switch the dumbbell to your other hand. Keep marching tall.':'Switch to your other side. Lift your hips and hold.')}render();
}
names.forEach((n,i)=>{let b=document.createElement('button');b.textContent=n;b.onclick=()=>{if(running&&!confirm('Switch day and reset current workout?'))return;day=i;setup()};$('days').append(b)});
$('start').onclick=()=>{if(!steps[idx])setup();if(running){if(stage==='timed')left=Math.max(0,deadline-performance.now());invalidatePrep();running=false;stage='paused';formCoach?.stop('Workout paused. Enable the AI camera again when ready.')}else{try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}running=true;startInterval(left<steps[idx].ms,stage==='paused')}render()};
$('prep-continue').onclick=()=>{if(running&&stage==='speech-error'){invalidatePrep();afterInstructions()}};
$('manual-start').onclick=()=>{if(running&&stage==='position'&&confirm('Start without AI checking your starting position? Check your own setup first.')){invalidatePrep();manualPose=true;setStage('position','Manual start selected. Get ready.')}};
$('skip').onclick=()=>{if(steps[idx]){skipped=true;advance()}};
$('reset').onclick=()=>{if(!running||confirm('Reset workout?'))setup()};
$('voice').addEventListener('change',()=>{if(!$('voice').checked){invalidatePrep();if(running&&(stage==='instructions'||stage==='speech-error'))afterInstructions()}else if(running&&stage==='timed')speak(resumeMessage());else refreshVoices()});
$('ai-speak').addEventListener('change',()=>{if($('ai-speak').checked)refreshVoices()});
const formCoach=window.Daily10FormCoach?.create({key:exerciseKey,speak:msg=>{if(!running||(stage==='position'&&manualPose)||!['position','timed'].includes(stage)||(stage==='timed'&&left<6500)||!$('ai-speak').checked)return false;if(!hasSpeech())return false;if(window.speechSynthesis.speaking||window.speechSynthesis.pending)return false;return speak(msg,'ai')}});initCoachSettings();setInterval(tick,150);setup();let promptEvent;window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;$('install').style.display='block'});$('install').onclick=async()=>{if(promptEvent){await promptEvent.prompt();promptEvent=null;$('install').style.display='none'}};if('serviceWorker'in navigator && location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(console.warn);
