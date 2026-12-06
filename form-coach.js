/* Daily10 AI Form Coach (beta). Local pose inference; heuristic checks, not medical validation. */
(function(root){
'use strict';
const LIB='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.21';
const MODEL='https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
const SIDES=[[11,13,15,23,25,27,29,31],[12,14,16,24,26,28,30,32]];
const SIDE_KEYS=new Set(['dumbbell-floor-press','push-ups','goblet-squats','romanian-deadlifts','reverse-lunges','bent-over-rows','weighted-crunches','dead-bugs','side-planks','weighted-glute-bridges','weighted-calf-raises']);
const REP_KEYS=new Set(['jumping-jacks','goblet-squats','push-ups','dumbbell-floor-press','dumbbell-overhead-press','overhead-triceps-extensions','bicep-curls','hammer-curls','bent-over-rows','weighted-glute-bridges']);
const connections=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[27,29],[29,31],[28,30],[30,32],[0,11],[0,12]];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function visible(p){return !!p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(p.visibility??0)>=.70&&p.x>=.015&&p.x<=.985&&p.y>=.015&&p.y<=.985}
function evaluate(key,lm,world,w,h){
 const unknown=(msg='Move back until the needed joints are clearly visible.')=>({valid:false,msg,phase:null});
 if(!lm||lm.length<33||!w||!h)return unknown('No clear pose yet. Keep one person in view.');
 const has=(...ids)=>ids.every(i=>visible(lm[i]));
 const p=i=>({x:lm[i].x*w,y:lm[i].y*h});
 const dist=(a,b)=>Math.hypot(p(a).x-p(b).x,p(a).y-p(b).y);
 const angle=(a,b,c)=>{let A=p(a),B=p(b),C=p(c),u=[A.x-B.x,A.y-B.y],v=[C.x-B.x,C.y-B.y],d=Math.hypot(...u)*Math.hypot(...v);return d>1?Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/d,-1,1))*180/Math.PI:NaN};
 const vertical=(a,b)=>Math.atan2(Math.abs(p(a).x-p(b).x),Math.abs(p(a).y-p(b).y))*180/Math.PI;
 const mid=(a,b)=>({x:(p(a).x+p(b).x)/2,y:(p(a).y+p(b).y)/2});
 const centerTilt=()=>{let a=mid(11,12),b=mid(23,24);return Math.atan2(Math.abs(a.x-b.x),Math.abs(a.y-b.y))*180/Math.PI};
 const bothTorso=has(11,12,23,24);
 const front=()=>{if(!bothTorso)return false;let t=(dist(11,23)+dist(12,24))/2;if(t<10)return false;return dist(11,12)/t>.55};
 const side=()=>{if(!has(11,12))return false;let ws=world&&world[11]&&world[12];if(ws&&Number.isFinite(world[11].z)&&Number.isFinite(world[12].z)){let dx=Math.abs(world[11].x-world[12].x),dz=Math.abs(world[11].z-world[12].z);return dz>dx*1.1}let s=SIDES.find(a=>has(a[0],a[3]));return !!s&&dist(11,12)<dist(s[0],s[3])*.52};
 const choose=(indexes)=>SIDES.filter(s=>has(...indexes.map(i=>s[i]))).sort((a,b)=>indexes.reduce((sum,i)=>sum+(lm[b[i]].visibility??0)-(lm[a[i]].visibility??0),0))[0];
 const good=(msg='Tracking visible movement. Continue at a comfortable pace.',phase=null)=>({valid:true,msg,phase,warning:false});
 const warn=(msg,phase=null)=>({valid:true,msg,phase,warning:true});
 const phases=(v,lo,hi)=>Number.isFinite(v)?v<lo?'low':v>hi?'high':null:null;
 const sided=(ids)=>side()?choose(ids):null;
 let s,a,e,k,hip,tilt,phase;
 switch(key){
 case 'goblet-squats': case 'reverse-lunges':
  s=sided([0,3,4,5]);if(!s)return unknown('Use a side view with shoulder, hip, knee and ankle visible.');
  k=angle(s[3],s[4],s[5]);tilt=vertical(s[0],s[3]);phase=key==='goblet-squats'?phases(k,115,155):null;
  return tilt>65&&k<150?warn('Try keeping your chest more upright if comfortable.',phase):good('Tracking knee bend and torso angle from the side.',phase);
 case 'push-ups': case 'side-planks':
  s=key==='side-planks'?choose([0,3,4,5]):sided([0,3,4,5]);if(!s)return unknown('Keep shoulder, hip, knee and ankle visible in a full-body view.');
  hip=angle(s[0],s[3],s[5]);phase=null;
  if(key==='push-ups'&&has(s[1],s[2]))phase=phases(angle(s[0],s[1],s[2]),105,155);
  // Knee-supported push-ups are allowed; avoid feedback about body line in that position.
  if(key==='push-ups'&&angle(s[3],s[4],s[5])<125)return good('Knee-supported or bent-knee position detected; body-line check limited.',phase);
  return hip<150?warn('Check your hip position. Aim for a comfortable straight body line.',phase):good('Tracking shoulder, hip and ankle alignment.',phase);
 case 'romanian-deadlifts':
  s=sided([0,3,4,5,2]);if(!s)return unknown('Use a side view with shoulders, hips, knees and wrists visible.');
  k=angle(s[3],s[4],s[5]);hip=angle(s[0],s[3],s[4]);
  return hip<135&&k<110?warn('Try a softer knee bend and hinge at your hips.'):good('Tracking hip hinge and knee bend. Spine curvature is not assessed.');
 case 'bent-over-rows':
  s=sided([0,1,2,3]);if(!s)return unknown('Use a side view with shoulder, elbow, wrist and hip visible.');
  e=angle(s[0],s[1],s[2]);phase=phases(e,100,150);
  return vertical(s[0],s[3])<20?warn('Check your hip hinge and keep your torso steady.',phase):good('Tracking elbow motion and torso inclination.',phase);
 case 'weighted-crunches':
  s=sided([0,3,4]);if(!s)return unknown('Use a side view at floor height.');
  return has(s[5])&&angle(s[3],s[4],s[5])>160?warn('For this crunch variation, keep your knees bent if comfortable.'):good('Tracking shoulder, hip and knee position. Neck strain cannot be assessed.');
 case 'weighted-glute-bridges':
  s=sided([0,3,4,5]);if(!s)return unknown('Use a side view at floor height with knees and hips visible.');
  hip=angle(s[0],s[3],s[4]);phase=phases(hip,125,155);
  return hip>174?warn('Avoid forcing your hips higher or arching your lower back.',phase):good('Tracking hip extension from the side.',phase);
 case 'dead-bugs':
  s=sided([0,3,4,5,2]);if(!s)return unknown('Use a side view at floor height with arms and legs visible.');
  return good('Tracking limb positions. Opposite-side coordination and lower-back contact are not reliably assessed.');
 case 'weighted-calf-raises':
  s=sided([4,5,6,7]);if(!s)return unknown('Use a side view with your feet and heels visible.');
  return good('Tracking ankle and foot positions. Balance and heel height checks are limited.');
 case 'dumbbell-floor-press':
  s=sided([0,1,2,3]);if(!s)return unknown('Use a side view at floor height with shoulder, elbow and wrist visible.');
  e=angle(s[0],s[1],s[2]);phase=phases(e,105,155);
  return good('Tracking elbow bend and extension. Grip and shoulder loading are not assessed.',phase);
 case 'jumping-jacks':
  if(!front()||!has(15,16,27,28))return unknown('Face the camera with both hands and feet visible.');
  a=dist(27,28)/Math.max(dist(11,12),1);let up=p(15).y<p(11).y&&p(16).y<p(12).y;let down=p(15).y>p(11).y&&p(16).y>p(12).y;
  phase=a>1.3&&up?'high':a<.85&&down?'low':null;
  return good('Tracking arms and feet together. Low-impact steps are welcome.',phase);
 case 'bicep-curls': case 'hammer-curls': case 'dumbbell-overhead-press': case 'overhead-triceps-extensions': case 'reverse-flyes': case 'squat-to-press':
  if(!front()||!has(13,14,15,16))return unknown('Face the camera with both shoulders, elbows, wrists and hips visible.');
  let l=angle(11,13,15),r=angle(12,14,16);e=(l+r)/2;
  if(['bicep-curls','hammer-curls','dumbbell-overhead-press','overhead-triceps-extensions'].includes(key))phase=Math.abs(l-r)<35?phases(e,100,155):null;
  if(['bicep-curls','hammer-curls','dumbbell-overhead-press','overhead-triceps-extensions','squat-to-press'].includes(key)&&centerTilt()>20)return warn('Try to keep your torso steady rather than leaning to the side.',phase);
  if(key==='reverse-flyes')return good('Tracking visible arm movement. Neutral spine cannot be assessed from this view.');
  if(key==='squat-to-press')return good('Tracking arm and torso positions. Squat depth is not assessed from this view.');
  return good('Tracking elbow movement and torso alignment.',phase);
 case 'suitcase-march':
  if(!front()||!has(25,26))return unknown('Face the camera with shoulders, hips and knees visible.');
  return centerTilt()>18?warn('Try standing tall without leaning to either side.'):good('Tracking side-to-side torso tilt.');
 case 'gentle-stretching':
  return bothTorso?good('Pose visible. Stretch gently without forcing range; no alignment score for stretching.'):unknown('Keep your torso visible.');
 default:return unknown('No form rules for this movement.');
 }
}
// Approximate starting-position checks only; not a safety assessment.
const START_INSTRUCTIONS={
 'jumping-jacks':'Stand tall with feet together and arms at your sides.',
 'goblet-squats':'Stand with feet about shoulder width apart and hold the dumbbell near your chest.',
 'romanian-deadlifts':'Stand tall with soft knees and dumbbells in front of your thighs.',
 'reverse-lunges':'Stand upright with both feet planted and arms at your sides.',
 'weighted-calf-raises':'Stand tall with feet flat and weights at your sides. Use support if needed.',
 'bicep-curls':'Stand tall with arms down, palms forward and elbows near your sides.',
 'hammer-curls':'Stand tall with arms down, palms facing inward and elbows near your sides.',
 'dumbbell-overhead-press':'Stand tall with dumbbells at shoulder height.',
 'squat-to-press':'Stand tall with dumbbells at shoulder height and feet planted.',
 'overhead-triceps-extensions':'Stand tall with upper arms raised and hands overhead.',
 'bent-over-rows':'Hinge forward at your hips with soft knees and arms hanging below your shoulders.',
 'reverse-flyes':'Hinge forward at your hips with soft knees and arms hanging below your shoulders.',
 'push-ups':'Get into a high plank or supported knee plank with arms extended.',
 'side-planks':'Lie on your side, place your elbow under your shoulder and lift your hips comfortably.',
 'dumbbell-floor-press':'Lie on your back with knees bent, feet planted and weights above your chest.',
 'weighted-crunches':'Lie on your back with knees bent, feet planted and a light weight near your chest.',
 'weighted-glute-bridges':'Lie on your back with knees bent, feet planted and hips lowered.',
 'dead-bugs':'Lie on your back with arms up and knees bent above your hips.',
 'suitcase-march':'Stand tall with feet planted and one dumbbell at your side.',
 'gentle-stretching':'Get into a comfortable position with your torso visible.'
};
function startingPose(key,lm,world,w,h){
 const setup=START_INSTRUCTIONS[key]||'Match the starting position in the demonstration.';
 const no=missing=>({ready:false,setup,missing,msg:'Starting position: '+setup+' '+missing});
 const result=evaluate(key,lm,world,w,h);
 if(!result.valid)return no(result.msg);
 const has=(...ids)=>ids.every(i=>visible(lm[i]));
 const p=i=>({x:lm[i].x*w,y:lm[i].y*h});
 const d=(a,b)=>Math.hypot(p(a).x-p(b).x,p(a).y-p(b).y);
 const angle=(a,b,c)=>{let A=p(a),B=p(b),C=p(c),u=[A.x-B.x,A.y-B.y],v=[C.x-B.x,C.y-B.y],n=Math.hypot(...u)*Math.hypot(...v);return n>1?Math.acos(clamp((u[0]*v[0]+u[1]*v[1])/n,-1,1))*180/Math.PI:NaN};
 const tilt=(a,b)=>Math.atan2(Math.abs(p(a).x-p(b).x),Math.abs(p(a).y-p(b).y))*180/Math.PI;
 const choose=ids=>SIDES.filter(s=>has(...ids.map(i=>s[i]))).sort((a,b)=>ids.reduce((sum,i)=>sum+lm[b[i]].visibility-lm[a[i]].visibility,0))[0];
 const below=(a,b)=>p(a).y>p(b).y;
 const missing=[];
 const need=(ok,msg)=>{if(!ok)missing.push(msg)};
 const s=choose([0,3,4,5]);
 function standing(a){if(!a){missing.push('Keep your shoulder, hip, knee and ankle visible.');return;}need(tilt(a[0],a[3])<25&&p(a[0]).y<p(a[3]).y,'Bring your torso upright.');need(p(a[3]).y<p(a[4]).y&&angle(a[3],a[4],a[5])>145,'Straighten your legs comfortably.');}
 function arms(){if(!has(11,12,13,14,15,16)){missing.push('Show both shoulders, elbows and wrists to the camera.');return false;}return true;}
 function floor(a){if(!a){missing.push('Show your shoulder, hip, knee and ankle from the side.');return false;}need(tilt(a[0],a[3])>60,'Lower your torso to a horizontal position.');need(angle(a[3],a[4],a[5])<145,'Bend your knees.');need(p(a[4]).y<p(a[3]).y,'Bring your knees above your hips.');return true;}
 switch(key){
 case 'jumping-jacks': standing(s);if(has(11,12,15,16,27,28)){need(d(27,28)/Math.max(d(11,12),1)<.85,'Bring your feet closer together.');need(below(15,11)&&below(16,12),'Lower both arms to your sides.');}else missing.push('Show both hands and feet.');break;
 case 'goblet-squats': standing(s);{let a=choose([0,1,2,3,4,5]);if(!a)missing.push('Keep your wrist and elbow visible.');else need(Math.abs(p(a[2]).y-p(a[0]).y)<d(a[0],a[3])*.65,'Bring your hands closer to chest height.');}break;
 case 'romanian-deadlifts': case 'reverse-lunges': case 'weighted-calf-raises': case 'suitcase-march':standing(s);break;
 case 'bicep-curls': case 'hammer-curls':standing(s);if(arms()){need(angle(11,13,15)>145&&angle(12,14,16)>145,'Extend your elbows comfortably.');need(below(15,13)&&below(16,14),'Lower both hands.');}break;
 case 'dumbbell-overhead-press': case 'squat-to-press':standing(s);if(arms()){need(Math.abs(p(15).y-p(11).y)<d(11,23)*.55,'Bring your left hand near shoulder height.');need(Math.abs(p(16).y-p(12).y)<d(12,24)*.55,'Bring your right hand near shoulder height.');}break;
 case 'overhead-triceps-extensions':standing(s);if(arms()){need(!below(13,11)&&!below(14,12),'Raise both upper arms.');need(!below(15,11)&&!below(16,12),'Bring both hands overhead.');}break;
 case 'bent-over-rows': case 'reverse-flyes':{let a=choose([0,1,2,3,4,5]);if(!a)missing.push('Show your shoulder, elbow, wrist, hip, knee and ankle.');else{need(tilt(a[0],a[3])>25&&tilt(a[0],a[3])<85&&p(a[0]).y<p(a[3]).y,'Adjust your hip hinge so your torso leans forward.');need(below(a[2],a[0]),'Let your arms hang below your shoulders.');}break;}
 case 'push-ups':{let a=choose([0,1,2,3,4,5]);if(!a)missing.push('Show your shoulder, elbow, wrist, hip, knee and ankle.');else{need(tilt(a[0],a[3])>60,'Bring your torso into a plank position.');need(below(a[2],a[0]),'Place your hands below your shoulders.');need(angle(a[0],a[1],a[2])>145,'Extend your arms comfortably.');need(angle(a[0],a[3],a[5])>150||angle(a[0],a[3],a[4])>150,'Align your hips with your shoulders and ankles, or knees for a supported plank.');}break;}
 case 'side-planks':{let a=choose([0,1,3,4,5]);if(!a)missing.push('Show your shoulder, elbow, hip, knee and ankle.');else{need(tilt(a[0],a[3])>60,'Bring your torso into a side plank.');need(below(a[1],a[0]),'Place your supporting elbow below your shoulder.');need(angle(a[0],a[3],a[5])>150,'Adjust your hips to align with your shoulders and ankles.');}break;}
 case 'weighted-crunches': case 'weighted-glute-bridges':floor(s);break;
 case 'dead-bugs':floor(s);{let a=choose([0,2,3,4,5]);if(!a)missing.push('Show your arms and legs.');else{need(!below(a[2],a[0]),'Raise your arms above your chest.');need(tilt(a[3],a[4])<45,'Bring your knees above your hips.');}}break;
 case 'dumbbell-floor-press':floor(s);{let a=choose([0,1,2,3,4,5]);if(!a)missing.push('Show your shoulder, elbow and wrist.');else need(!below(a[2],a[0]),'Position your hands above your chest.');}break;
 case 'gentle-stretching':return {ready:true,setup,msg:'Torso visible. Stretch only within a comfortable range; no specific starting pose is required.'};
 default:return no('No starting-position rule available. Use manual start if ready.');
 }
 if(result.warning&&!missing.length)missing.push(result.msg);
 return missing.length?no(missing.join(' ')):{ready:true,setup,msg:'Visible starting-position checks passed. Hold comfortably.'};
}
function createCounter(){let prev=null,candidate=null,n=0,last=-Infinity,count=0;return {reset(){prev=candidate=null;n=count=0;last=-Infinity},gap(){prev=candidate=null;n=0},step(phase,t){if(!phase){candidate=null;n=0;return count}if(phase!==candidate){candidate=phase;n=1;return count}if(++n<2||candidate===prev)return count;if(prev&&prev!==candidate&&t-last>=350){if(candidate==='high'){count++;last=t}}prev=candidate;return count},get count(){return count}}}
function create(options){
 const $=id=>document.getElementById(id), video=$('ai-video'),canvas=$('ai-overlay'),wrap=$('ai-camera'),button=$('ai-toggle'), status=$('ai-status'),feedback=$('ai-feedback'),position=$('ai-position'),rep=$('ai-reps'),summary=$('ai-summary'),select=$('ai-facing'),voice=$('ai-speak'),setupHint=$('setup-hint');
 let stream=null,model=null,loading=false,generation=0,raf=0,lastFrame=-1,lastTime=0,lastObserved=0,active=false,current=null,started=0,issue='',issueSince=0,lastSpoken=-Infinity,lastSetupSpoken=-Infinity,stats={},counter=createCounter(),segmentCount=0,stable=false,readySince=null,readyAt=-Infinity;
 const stopTracks=s=>s?.getTracks().forEach(t=>t.stop());
 function clearReady(){readySince=null;readyAt=-Infinity;}
 function sayStatus(s){status.textContent=s}
 function flush(){if(current&&stats[current.key]){stats[current.key].reps+=segmentCount;segmentCount=0}}
 function stop(message='Camera off. Regular workout mode is available.'){clearReady();generation++;loading=false;active=false;cancelAnimationFrame(raf);raf=0;stopTracks(stream);stream=null;video.srcObject=null;wrap.hidden=true;button.textContent='Enable AI camera';select.disabled=false;canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height);counter.gap();stable=false;lastObserved=0;issue='';sayStatus(message);feedback.textContent='';if(setupHint){setupHint.hidden=true;setupHint.textContent='';}}
 function reset(){stop();stats={};current=null;counter.reset();segmentCount=0;summary.hidden=true;summary.replaceChildren();rep.textContent='';}
 function finish(){flush();stop('Workout finished. Camera off.');const entries=Object.entries(stats).filter(([,v])=>v.frames>0);if(!entries.length)return;summary.hidden=false;summary.replaceChildren();let h=document.createElement('h4');h.textContent='AI session summary (estimates)';summary.append(h);let list=document.createElement('ul');for(let [key,v] of entries){let li=document.createElement('li');li.textContent=key.replaceAll('-',' ')+': '+Math.round(v.ms/1000)+'s observed'+(REP_KEYS.has(key)?', '+v.reps+' estimated reps':'')+', '+v.cues+' spoken reminders';list.append(li)}summary.append(list);let note=document.createElement('small');note.textContent='Only confidently tracked frames are included. Not a safety or form score.';summary.append(note)}
 function update(s){
  const key=s?.name?options.key(s.name):'';
  const id=s?String(s.index)+':'+key:'';
  if(current?.id!==id){lastSetupSpoken=-Infinity;clearReady();flush();current=s?{...s,key,id}:null;counter.reset();segmentCount=0;issue='';stable=false;lastObserved=0;started=performance.now();rep.textContent='';feedback.textContent='';}
  else if(current){if(s.stage==='position'&&current.stage!=='position'){lastSetupSpoken=-Infinity;issue='';}if(current.stage!==s.stage&&!(['position','countdown'].includes(current.stage)&&['position','countdown'].includes(s.stage))){clearReady();issue='';started=performance.now();lastObserved=0;}current={...current,...s};}
  if(setupHint){const show=!!s?.running&&['position','countdown'].includes(s.stage)&&(active||loading);if(!show){setupHint.hidden=true;setupHint.textContent='';}else{setupHint.hidden=false;if(!setupHint.textContent)setupHint.textContent=START_INSTRUCTIONS[key]||'';}}
  const cameraHint=k=>k==='gentle-stretching'?'Keep your torso in view.':k==='side-planks'?'Camera angle: full-body view at floor height. Face your chest toward the camera.':SIDE_KEYS.has(k)?'Camera angle: side view. Place the camera securely so the required joints stay in frame.':'Camera angle: front view. Keep your body and relevant limbs in frame.';position.textContent=!s?'':s.type==='Rest'?'Rest interval: no form checks. '+(s.nextName?'Next: '+cameraHint(options.key(s.nextName)):''):cameraHint(key);
  if(!s||!s.running||s.type==='Rest'){clearReady();if(active)feedback.textContent=s?.type==='Rest'?'Resting. Form checks paused.':'Start or resume the workout for form checks.';lastObserved=0;counter.gap();stable=false;issue='';}
 }
 async function start(){if(active||loading){stop();return}if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){sayStatus('Camera requires HTTPS or localhost and a supported browser.');return}const token=++generation;loading=true;button.textContent='Cancel / turn camera off';select.disabled=true;sayStatus('Requesting camera permission...');try{
  const acquired=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:select.value},width:{ideal:640},height:{ideal:480}}});if(token!==generation){stopTracks(acquired);return}stream=acquired;for(const t of stream.getVideoTracks())t.addEventListener('ended',()=>{if(token===generation)stop('Camera disconnected. You can continue without AI.')});video.srcObject=stream;wrap.hidden=false;wrap.classList.toggle('mirrored',select.value==='user');await video.play();if(token!==generation)return;
  sayStatus('Loading AI model (internet required on first use)...');if(!model){const {FilesetResolver,PoseLandmarker}=await import(LIB+'/vision_bundle.mjs');if(token!==generation)return;const files=await FilesetResolver.forVisionTasks(LIB+'/wasm');if(token!==generation)return;const loaded=await PoseLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:MODEL,delegate:'CPU'},runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.6,minPosePresenceConfidence:.6,minTrackingConfidence:.6});if(token!==generation){loaded.close();return}model=loaded;}
  if(token!==generation)return;loading=false;active=true;button.textContent='Turn camera off';lastFrame=-1;lastTime=0;lastObserved=0;started=performance.now();sayStatus('Camera active. Pose processing stays on this device.');raf=requestAnimationFrame(loop);
 }catch(err){if(token!==generation)return;console.warn('AI coach:',err);stop(err?.name==='NotAllowedError'?'Camera permission denied. Allow camera access in browser settings to retry.':'Camera or AI model unavailable. Check your connection, camera access and browser, then retry.');}}
 function draw(lm){if(!video.videoWidth||!video.videoHeight)return;if(canvas.width!==video.videoWidth||canvas.height!==video.videoHeight){canvas.width=video.videoWidth;canvas.height=video.videoHeight}let ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);if(!lm)return;ctx.strokeStyle='#86e3b6';ctx.fillStyle='#86e3b6';ctx.lineWidth=3;for(let [a,b] of connections){if(!visible(lm[a])||!visible(lm[b]))continue;ctx.beginPath();ctx.moveTo(lm[a].x*canvas.width,lm[a].y*canvas.height);ctx.lineTo(lm[b].x*canvas.width,lm[b].y*canvas.height);ctx.stroke()}for(let i=11;i<33;i++){if(!visible(lm[i]))continue;ctx.beginPath();ctx.arc(lm[i].x*canvas.width,lm[i].y*canvas.height,3,0,2*Math.PI);ctx.fill()}}
 function loop(t){if(!active)return;raf=requestAnimationFrame(loop);if(video.readyState<2||video.currentTime===lastFrame||t-lastTime<125)return;lastFrame=video.currentTime;lastTime=t;try{
  let result=model.detectForVideo(video,performance.now());let lm=result.landmarks?.[0];draw(lm);if(!current?.running||current.type==='Rest')return;
  if(['instructions','speech-error'].includes(current.stage)){clearReady();feedback.textContent='Listen to the instructions first.';return;}
  if(['position','countdown'].includes(current.stage)){
   let r=startingPose(current.key,lm,result.worldLandmarks?.[0],video.videoWidth,video.videoHeight);
   if(setupHint){setupHint.hidden=false;setupHint.textContent=r.ready?r.setup+' '+r.msg:r.msg;}
   if(r.ready){if(readySince===null||t-readyAt>500)readySince=t;readyAt=t;issue='';feedback.textContent=t-readySince>=850?r.msg:'Hold your starting position briefly...';feedback.dataset.kind='neutral';}
   else{clearReady();feedback.textContent=r.msg;feedback.dataset.kind='warning';if(issue!==r.msg){issue=r.msg;issueSince=t;}if(current.stage==='position'&&voice.checked&&t-issueSince>=750&&t-lastSetupSpoken>=8000&&options.speak(r.msg))lastSetupSpoken=t;}
   return;
  }
  if(current.stage!=='timed')return;
  let r=evaluate(current.key,lm,result.worldLandmarks?.[0],video.videoWidth,video.videoHeight);if(!r.valid){feedback.textContent=r.msg;feedback.dataset.kind='neutral';issue='';stable=false;lastObserved=0;counter.gap();return;}
  const st=stats[current.key]??(stats[current.key]={frames:0,ms:0,reps:0,cues:0});st.frames++;if(lastObserved)st.ms+=Math.min(t-lastObserved,350);lastObserved=t;
  if(REP_KEYS.has(current.key)){segmentCount=counter.step(r.phase,t);rep.textContent='Estimated reps this interval: '+segmentCount;}
  if(r.warning){if(issue!==r.msg){issue=r.msg;issueSince=t;stable=false}if(t-issueSince>=1500){stable=true;feedback.textContent=r.msg;feedback.dataset.kind='warning';if(voice.checked&&t-started>12000&&t-lastSpoken>12000&&options.speak(r.msg)){lastSpoken=t;st.cues++}}else{feedback.textContent='Tracking movement...';feedback.dataset.kind='neutral'}}else{issue='';stable=false;feedback.textContent=r.msg;feedback.dataset.kind='neutral'}
 }catch(err){console.warn('AI tracking:',err);model?.close();model=null;stop('AI tracking stopped due to a browser or model error. Your workout can continue.')}}
 button.addEventListener('click',start);document.addEventListener('visibilitychange',()=>{if(document.hidden&&(active||loading))stop('Camera turned off when the app was hidden. Enable again to continue.')});window.addEventListener('pagehide',()=>stop());
 return {update,reset,finish,stop,cameraRequested:()=>active||loading,ready:()=>active&&readySince!==null&&readyAt-readySince>=850&&performance.now()-readyAt<=500};
}
const api={evaluate,startingPose,createCounter,create,REP_KEYS,START_INSTRUCTIONS};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.Daily10FormCoach=api;
})(typeof window!=='undefined'?window:globalThis);
