(() => {
"use strict";
const PARENT_ORIGIN="https://www.free4talk.com", $=id=>document.getElementById(id);
const screens=["homeScreen","gameScreen","resultScreen"];
const state={host:false,role:"GUEST",localId:"",players:[],game:null,deck:[],round:0,tick:null,taskKey:"",sound:true,localTaskCleanup:null,ready:false,meReceived:false,listReceived:false,minimized:false};
function show(id){screens.forEach(s=>$(s).classList.toggle("active",s===id));}
function toast(msg){const e=$("toast");e.textContent=msg;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2200);}
function setConnection(ok,label){$("connectionDot").classList.toggle("online",ok);$("connectionLabel").textContent=label||(ok?"CONNECTED":"NOT CONNECTED");}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function playerName(id){const p=state.players.find(x=>x.id===id);return p?(p.id===state.localId?"YOU":"PLAYER "+(state.players.indexOf(p)+1)):"PLAYER";}
function isMyTurn(){return state.game&&state.game.status==="playing"&&state.game.holderId===state.localId;}
function playTone(freq=440,duration=.09){if(!state.sound||state.minimized)return;try{const C=window.AudioContext||window.webkitAudioContext,c=new C(),o=c.createOscillator(),g=c.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.04,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+duration);o.onended=()=>c.close();}catch{}}
const free4Talk=window.Free4Talk();
function sendTo(ids,payload){const list=(Array.isArray(ids)?ids:[ids]).filter(x=>x&&x!==state.localId);if(list.length)free4Talk.sendTcpMessage(list,{app:"PASS_PANIC",...payload});}
function sendToOwner(payload){const p=state.players.find(x=>x.role==="OWNER");if(p)sendTo(p.id,payload);}
function broadcastState(){if(state.host&&state.ready)sendTo(state.players.map(p=>p.id),{type:"STATE",players:state.players,game:state.game,round:state.round});}
function sync(){broadcastState();render();}
function showHome(){show("homeScreen");}
function profileFrame(id,type){return free4Talk.createClientIframe(type,id,type==="name"?{fontSize:"12px",fontWeight:"600",color:"#f2f3f7"}:{width:"38px",height:"38px"});}
function renderHome(){if(!state.meReceived||!state.listReceived)return;$("playerCount").textContent=state.players.length+" APP PLAYERS";$("lobbyPlayers").innerHTML="";state.players.forEach(p=>{const c=document.createElement("div");c.className="player-card "+(p.role==="OWNER"?"host":"");const a=document.createElement("div");a.className="avatar";a.append(profileFrame(p.id,"avatar"));const n=document.createElement("div");n.className="player-name";n.append(profileFrame(p.id,"name"));c.append(a,n);if(p.role==="OWNER"){const t=document.createElement("span");t.className="host-tag";t.textContent="OWNER";c.append(t);}$("lobbyPlayers").append(c);});$("startGameBtn").disabled=!state.host||state.players.length<1;$("startGameBtn").textContent=state.host?"START GAME ↗":"WAITING FOR OWNER";$("livesPerPlayer").disabled=!state.host;$("livesPerPlayer").title=state.host?"Choose lives for each player":"Only the room owner can change lives";$("lobbyStatus").textContent=state.players.length<1?"Waiting for players to open Pass Panic…":state.host?"Players take turns. Start when ready.":"Waiting for the owner to start…";if(!state.game)showHome();}
window.addEventListener("free4talk:me",event=>{
  const me=event.detail?.data||{};
  state.localId=String(me.id||"");state.role=me.role||"GUEST";state.host=state.role==="OWNER";state.meReceived=true;
});
window.addEventListener("free4talk:participant-list",event=>{
  const list=event.detail?.data;
  state.players=Array.isArray(list)?list.filter(p=>p&&p.id).map(p=>({id:String(p.id),role:p.role||"GUEST"})):[];
  state.players.sort((a,b)=>a.id===state.localId?-1:b.id===state.localId?1:0);state.listReceived=true;
  if(state.host&&state.game?.status==="playing"){
    const i=state.players.findIndex(p=>p.id===state.game.holderId);
    if(i>=0){state.game.holderIndex=i;broadcastState();}
    else if(state.players.length){state.game.holderIndex=Math.min(state.game.holderIndex,state.players.length-1);state.game.holderId=state.players[state.game.holderIndex].id;assignTask();}
  }else if(state.host)broadcastState();
  renderHome();if(state.game)render();
});
window.addEventListener("free4talk:display-mode",event=>{state.minimized=event.detail?.data==="MINIMIZED";});
window.addEventListener("free4talk:message",event=>{
  const from=event.detail?.from,d=event.detail?.data;
  if(!d||d.app!=="PASS_PANIC")return;
  if(state.host&&d.type==="COMPLETE"&&state.game?.status==="playing"&&from===state.game.holderId&&Number(d.taskSerial)===Number(state.game.taskSerial))completeTask();
  else if(state.host&&d.type==="WRONG"&&state.game?.status==="playing"&&from===state.game.holderId&&Number(d.taskSerial)===Number(state.game.taskSerial))failTask(from,Number(d.taskSerial));
  else if(!state.host&&d.type==="STATE"){
    state.players=d.players||state.players;state.game=d.game||null;state.round=d.round||state.round;
    if(state.game?.status==="playing"){show("gameScreen");render();if(!state.tick)startTicker();}
    else if(state.game?.status==="finished"){if(state.tick){clearInterval(state.tick);state.tick=null;}show("resultScreen");renderResult();}
    else{if(state.tick){clearInterval(state.tick);state.tick=null;}showHome();renderHome();}
  }
});
window.addEventListener("free4talk:ready",()=>{
  state.ready=true;setConnection(true,state.host?"OWNER • CONNECTED":"CONNECTED TO ROOM");renderHome();if(state.host)broadcastState();
});
setConnection(false,"CONNECTING TO FREE4TALK");
free4Talk.sendReady();
setTimeout(()=>{if(!state.ready){setConnection(false,"FREE4TALK NOT RESPONDING");$("lobbyStatus").textContent="Free4Talk did not finish the app handshake. Close and reopen the app."; }},7000);
  function startGame(){
    if(!state.host||state.players.length<1)return;
    state.round++;
    const duration=Number($("roundTime").value)||90;
    const livesPerPlayer=Math.min(3,Math.max(1,Number($("livesPerPlayer").value)||3));
    state.deck=window.PassTasks.shuffled();
    state.game={status:"playing",round:state.round,duration,turnEndsAt:Date.now()+duration*1000,solo:state.players.length===1,holderIndex:0,holderId:state.players[0].id,task:null,tasksCleared:0,taskSerial:0,history:[],livesPerPlayer,lives:Object.fromEntries(state.players.map(p=>[p.id,livesPerPlayer])),feedback:"",feedbackType:"",completedSerials:[],failedSerials:[]};
    assignTask();show("gameScreen");startTicker();playTone(660);
  }
  function assignTask(){
    if(!state.host||!state.game)return;
    if(!state.deck.length)state.deck=window.PassTasks.shuffled();
    const base=state.deck.pop();
    const task=window.PassTasks.create(base);
    state.game.task=task;state.game.taskSerial++;state.game.turnEndsAt=Date.now()+state.game.duration*1000;
    broadcastState();render();
  }
  function nextEligibleIndex(start){
    const total=state.players.length;
    for(let step=1;step<=total;step++){const i=(start+step)%total,p=state.players[i];if(p&&(state.game.lives?.[p.id]??state.game.livesPerPlayer)>0)return i;}
    return -1;
  }
  function advanceTurn(){
    if(!state.host||!state.game||state.game.status!=="playing")return;
    const serial=Number(state.game.taskSerial);state.game.completedSerials=state.game.completedSerials||[];
    if(state.game.completedSerials.includes(serial))return;state.game.completedSerials.push(serial);
    state.game.tasksCleared++;state.game.history.push(state.game.holderId);
    const next=nextEligibleIndex(state.game.holderIndex);if(next<0){finishRound(state.game.holderId,"No eligible players remain.");return;}
    const completedBy=state.game.holderId;state.game.holderIndex=next;state.game.holderId=state.players[next].id;state.game.feedback="✓ "+playerName(completedBy).toUpperCase()+" COMPLETED THE TASK";state.game.feedbackType="success";assignTask();playTone(760,.12);
  }
  function failTask(playerId,taskSerial){
    if(!state.host||!state.game||state.game.status!=="playing"||playerId!==state.game.holderId||Number(taskSerial)!==Number(state.game.taskSerial))return;
    state.game.failedSerials=state.game.failedSerials||[];
    if(state.game.failedSerials.includes(Number(taskSerial))||state.game.completedSerials?.includes(Number(taskSerial)))return;
    state.game.failedSerials.push(Number(taskSerial));
    state.game.lives=state.game.lives||{};
    const before=state.game.lives[playerId]??state.game.livesPerPlayer??3;
    state.game.lives[playerId]=Math.max(0,before-1);
    const remaining=state.players.filter(p=>(state.game.lives[p.id]??state.game.livesPerPlayer)>0);
    state.game.feedback=state.game.lives[playerId]>0?`INCORRECT — ${state.game.lives[playerId]} ${state.game.lives[playerId]===1?"LIFE":"LIVES"} LEFT · NEXT PLAYER`:"NO LIVES LEFT — ELIMINATED";
    state.game.feedbackType="wrong";playTone(190);
    if(state.game.solo&&remaining.length===0){state.game.status="finished";state.game.winnerId=null;state.game.reason="Solo challenge complete — no lives remain.";broadcastState();if(state.tick){clearInterval(state.tick);state.tick=null;}show("resultScreen");renderResult();return;}
    if(!state.game.solo&&remaining.length<=1){state.game.status="finished";state.game.winnerId=remaining[0]?.id||null;state.game.reason="Last player standing.";broadcastState();if(state.tick){clearInterval(state.tick);state.tick=null;}show("resultScreen");renderResult();return;}
    const next=nextEligibleIndex(state.game.holderIndex);
    if(next<0){finishRound(playerId,"No eligible players remain.");return;}
    state.game.holderIndex=next;state.game.holderId=state.players[next].id;
    assignTask();
  }
  function completeTask(){
    if(!state.host||!state.game||state.game.status!=="playing")return;
    const serial=Number(state.game.taskSerial);state.game.completedSerials=state.game.completedSerials||[];
    if(state.game.completedSerials.includes(serial))return;
    state.game.feedback="✓ CORRECT — PASSING NOW";state.game.feedbackType="success";playTone(880);
    advanceTurn();
  }
  function finishRound(holderId,reason){
    if(!state.host||!state.game)return;
    state.game.status="finished";state.game.loserId=holderId;state.game.reason=reason||"The orb timer ran out.";
    if(state.tick){clearInterval(state.tick);state.tick=null;}
    broadcastState();show("resultScreen");renderResult();playTone(130,.45);
  }
  function startTicker(){
    if(state.tick)clearInterval(state.tick);
    state.tick=setInterval(()=>{
      if(!state.game||state.game.status!=="playing")return;
      const left=Math.max(0,Math.ceil(((state.game.turnEndsAt||state.game.endsAt)-Date.now())/1000));
      updateTimer(left);
      if(left<=0)failTask(state.game.holderId,state.game.taskSerial);
    },100);
  }
  function updateTimer(left){
    const duration=state.game?.duration||90;
    $("timerNumber").textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");
    $("timerBar").style.width=(left/duration*100)+"%";
    const danger=left<=15;
    $("timerNumber").classList.toggle("danger",danger);$("timerBar").classList.toggle("danger",danger);
    $("timerState").textContent=left<=0?"TIME EXPIRED":danger?"HURRY — PASS SOON":"YOUR TURN";
  }
  function render(){
    if(!state.game)return;
    if(state.game.status==="playing"){
      show("gameScreen");
      $("gameRoomCode").textContent="FREE4TALK";$("roundNumber").textContent=String(state.game.round).padStart(2,"0");
      $("tasksCleared").textContent=state.game.tasksCleared;
      renderLifeBoard();
      $("taskFeedback").textContent=state.game.feedback|| (isMyTurn()?"COMPLETE THE TASK TO PASS THE ORB":"THE ORB IS WITH "+playerName(state.game.holderId).toUpperCase());
      $("taskFeedback").className=state.game.feedbackType==="wrong"?"feedback-wrong":state.game.feedbackType==="success"?"feedback-success":"";
      const holder=playerName(state.game.holderId),next=state.players[(state.game.holderIndex+1)%state.players.length];
      $("holderName").textContent=holder.toUpperCase();$("nextName").textContent=next?playerName(next.id).toUpperCase():"—";
      $("leaveGameBtn").textContent="BACK TO ROOM";
      $("turnOrder").innerHTML=state.players.map((p,i)=>'<span class="turn-dot '+(i===state.game.holderIndex?"current":i<state.game.holderIndex?"done":"")+'" title="'+escapeHtml(p.id===state.localId?"YOU":"PLAYER "+(i+1))+'"></span>').join("");
      const left=Math.max(0,Math.ceil(((state.game.turnEndsAt||state.game.endsAt)-Date.now())/1000));updateTimer(left);
      const key=state.game.task?.id+":"+state.game.taskSerial+":"+state.game.holderId;
      if(key!==state.taskKey){state.taskKey=key;renderTask();}
      if(!state.tick)startTicker();
    }
  }
  function renderLifeBoard(){
    const board=$("lifeBoard");if(!board||!state.game)return;
    board.innerHTML=state.players.map(p=>{const lives=state.game.lives?.[p.id]??state.game.livesPerPlayer??3;const hearts=Array.from({length:state.game.livesPerPlayer||3},(_,i)=>i<lives?"♥":"♡").join(" ");return `<div class="life-player ${lives===0?"eliminated":""}"><span>${escapeHtml(playerName(p.id))}</span><b>${hearts}</b></div>`;}).join("");
  }
  function renderTask(){
    if(state.localTaskCleanup){state.localTaskCleanup();state.localTaskCleanup=null;}
    const task=state.game.task;
    if(!task)return;
    const mine=isMyTurn();
    $("taskCategory").textContent=task.category+" TASK";
    $("taskTitle").textContent=task.title;
    $("taskPrompt").textContent=task.prompt;
    $("taskDifficulty").textContent="LEVEL "+task.difficulty;
    $("taskFeedback").textContent=state.game.feedback|| (mine?"COMPLETE THE TASK TO PASS THE ORB":"THE ORB IS WITH "+playerName(state.game.holderId).toUpperCase());
    $("taskFeedback").className=state.game.feedbackType==="wrong"?"feedback-wrong":state.game.feedbackType==="success"?"feedback-success":"";
    const area=$("taskContent");area.innerHTML="";
    if(!mine){
      if(task.kind==="choice")area.innerHTML='<div class="choice-grid spectator-options">'+task.options.map(o=>'<button class="task-choice" type="button" disabled>'+escapeHtml(o)+'</button>').join("")+'</div><div class="progress-note">ONLY '+escapeHtml(playerName(state.game.holderId).toUpperCase())+' CAN ANSWER</div>';
      else if(task.kind==="input")area.innerHTML='<div class="answer-row"><input class="answer-input" disabled placeholder="ANSWERING: '+escapeHtml(playerName(state.game.holderId).toUpperCase())+'"></div>';
      else area.innerHTML='<div class="waiting-turn"><span>✹</span><b>'+escapeHtml(playerName(state.game.holderId))+" IS PLAYING</b><small>Everyone can see the task. Only the holder can answer.</small></div>";
      return;
    }
    const done=()=>{if(state.host)completeTask();else sendToOwner({type:"COMPLETE",taskSerial:state.game.taskSerial});};
    const feedback=msg=>{$("taskFeedback").textContent=msg;};
    const success=()=>{feedback("✓ CORRECT — PASSING NOW");$("taskFeedback").className="feedback-success";playTone(880);area.querySelectorAll("button,input").forEach(x=>x.disabled=true);done();};
    const fail=()=>{feedback("✕ INCORRECT — LIFE LOST");$("taskFeedback").className="feedback-wrong";playTone(190);if(state.host)failTask(state.localId,state.game.taskSerial);else sendToOwner({type:"WRONG",taskSerial:state.game.taskSerial});};
    if(task.kind==="swipe"){
      area.innerHTML='<div class="swipe-task"><div class="swipe-track"><div class="swipe-fill" id="swipeFill"></div><input class="swipe-range" id="swipeRange" type="range" min="0" max="100" value="0" aria-label="Swipe card across reader"></div><div class="progress-note">DRAG THE CARD ALL THE WAY ACROSS</div></div>';
      const slider=$("swipeRange");slider.addEventListener("input",()=>{$("swipeFill").style.width=slider.value+"%";if(Number(slider.value)>=100)success();});
    }else if(task.kind==="input"){
      area.innerHTML='<div class="answer-row"><input class="answer-input" id="taskAnswer" placeholder="'+escapeHtml(task.placeholder||"YOUR ANSWER")+'" autocomplete="off"><button class="task-action" id="submitAnswer">SUBMIT ↗</button></div>';
      const check=()=>{const v=$("taskAnswer").value.trim().toLowerCase().replace(/\s+/g,"");const a=String(task.answer).trim().toLowerCase().replace(/\s+/g,"");if(v===a)success();else fail();};
      $("submitAnswer").onclick=check;$("taskAnswer").addEventListener("keydown",e=>{if(e.key==="Enter")check();});$("taskAnswer").focus();
    }else if(task.kind==="choice"){
      area.innerHTML='<div class="choice-grid">'+task.options.map((o,i)=>'<button class="task-choice" data-choice="'+i+'">'+escapeHtml(o)+'</button>').join("")+'</div>';
      area.querySelectorAll("[data-choice]").forEach(btn=>btn.onclick=()=>{if(String(task.options[Number(btn.dataset.choice)])===String(task.answer))success();else{btn.classList.add("wrong");fail();}});
    }else if(task.kind==="memory"){
      const seq=task.sequence;area.innerHTML='<div class="memory-display" id="memoryDisplay">'+seq.map((n,i)=>'<span class="memory-tile" data-index="'+i+'" data-value="'+n+'">•</span>').join("")+'</div><div class="progress-note" id="memoryNote">MEMORIZE THE SEQUENCE…</div><div class="choice-grid" id="memoryKeys"></div>';
      const tiles=[...area.querySelectorAll(".memory-tile")];let pos=0;
      tiles.forEach((tile,i)=>setTimeout(()=>{tile.textContent=tile.dataset.value;tile.classList.add("flash");},500+i*480));
      tiles.forEach((tile,i)=>setTimeout(()=>{tile.classList.remove("flash");tile.textContent="•";},850+i*480));
      const wait=seq.length*480+900;
      setTimeout(()=>{if(!area.isConnected)return;$("memoryNote").textContent="REPEAT THE SEQUENCE";$("memoryKeys").innerHTML=["1","2","3","4"].map(n=>'<button class="task-choice" data-key="'+n+'">'+n+'</button>').join("");area.querySelectorAll("[data-key]").forEach(btn=>btn.onclick=()=>{const n=btn.dataset.key;if(Number(n)===seq[pos]){pos++;btn.classList.add("correct");$("memoryNote").textContent=pos+"/"+seq.length+" CORRECT";if(pos===seq.length)success();}else{fail();pos=0;$("memoryNote").textContent="RESET — START AGAIN";area.querySelectorAll("[data-key]").forEach(x=>x.classList.remove("correct"));}});},wait);
    }else if(task.kind==="wires"){
      const left=["RED","BLUE","GREEN","YELLOW"],right=task.pairs;let selected=null,matched=new Set();
      area.innerHTML='<div class="wire-grid"><div>'+left.map(x=>'<button class="wire-button" data-side="l" data-v="'+x+'">● '+x+'</button>').join("")+'</div><div>'+right.map(x=>'<button class="wire-button" data-side="r" data-v="'+x+'">◉ '+x+'</button>').join("")+'</div></div><div class="progress-note" id="wireProgress">0 / 4 WIRES CONNECTED</div>';
      area.querySelectorAll(".wire-button").forEach(btn=>btn.onclick=()=>{const side=btn.dataset.side,v=btn.dataset.v;if(matched.has(v))return;if(!selected){selected={side,v};btn.classList.add("selected");return;}if(selected.side===side){area.querySelectorAll(".wire-button").forEach(x=>x.classList.remove("selected"));selected={side,v};btn.classList.add("selected");return;}const ok=selected.v===v;area.querySelectorAll(".wire-button").forEach(x=>x.classList.remove("selected"));if(ok){matched.add(v);area.querySelectorAll('.wire-button[data-v="'+v+'"]').forEach(x=>x.classList.add("matched"));$("wireProgress").textContent=matched.size+" / 4 WIRES CONNECTED";if(matched.size===4)success();}else fail();selected=null;});
    }else if(task.kind==="reaction"){
      area.innerHTML='<div class="reaction-wrap"><div class="progress-note" id="reactionNote">WAIT FOR THE GREEN SIGNAL…</div><button class="reaction-button" id="reactionButton" disabled>WAIT</button></div>';
      let ready=false,delayTimer=null,windowTimer=null,locked=false;
      const arm=()=>{
        ready=false;locked=false;
        const button=$("reactionButton"),note=$("reactionNote");
        if(!button||!note||!area.isConnected)return;
        button.disabled=true;button.classList.remove("go");button.textContent="WAIT";
        note.textContent="WAIT FOR THE GREEN SIGNAL…";
        delayTimer=setTimeout(()=>{
          if(!area.isConnected||locked)return;
          ready=true;button.disabled=false;button.classList.add("go");button.textContent="TAP NOW!";
          note.textContent="GO! TAP BEFORE IT TURNS RED";playTone(700);
          windowTimer=setTimeout(()=>{
            if(!area.isConnected||locked||!ready)return;
            locked=true;ready=false;button.disabled=true;button.classList.remove("go");
            button.textContent="TOO SLOW";note.textContent="✕ TOO SLOW — LIFE LOST";
            fail();
            delayTimer=setTimeout(()=>{if(area.isConnected)arm();},900);
          },1200);
        },Math.max(500,Number(task.delay)||1800)+Math.floor(Math.random()*900));
      };
      arm();
      $("reactionButton").onclick=()=>{
        if(locked||!area.isConnected)return;
        if(!ready){
          locked=true;if(delayTimer)clearTimeout(delayTimer);
          $("reactionButton").disabled=true;$("reactionButton").textContent="TOO EARLY";
          $("reactionNote").textContent="✕ TOO EARLY — LIFE LOST";fail();
          delayTimer=setTimeout(()=>{if(area.isConnected)arm();},900);return;
        }
        locked=true;ready=false;if(windowTimer)clearTimeout(windowTimer);
        $("reactionButton").disabled=true;$("reactionButton").classList.remove("go");
        $("reactionButton").textContent="NICE!";
        $("reactionNote").textContent="✓ PERFECT TIMING";
        success();
      };
      state.localTaskCleanup=()=>{if(delayTimer)clearTimeout(delayTimer);if(windowTimer)clearTimeout(windowTimer);};
    }else if(task.kind==="order"){
      const expected=String(task.answer).split("|");let pos=0;
      area.innerHTML='<div class="sort-list">'+task.values.map(v=>'<button class="sort-item" data-v="'+v+'">'+v+'</button>').join("")+'</div><div class="progress-note" id="orderProgress">TAP IN THE CORRECT ORDER · 0/'+expected.length+'</div>';
      area.querySelectorAll(".sort-item").forEach(btn=>btn.onclick=()=>{if(btn.dataset.v===expected[pos]){btn.classList.add("selected");btn.disabled=true;pos++;$("orderProgress").textContent="TAP IN THE CORRECT ORDER · "+pos+"/"+expected.length;if(pos===expected.length)success();}else fail();});
    }
  }
  function renderResult(){
    if(!state.game)return;
    const loser=state.game.loserId?playerName(state.game.loserId):"THE SQUAD";
    const winner=state.game.winnerId?playerName(state.game.winnerId):null;
    $("resultStamp").textContent=winner?"LAST PLAYER STANDING":state.game.solo?"SOLO CHALLENGE":"MATCH COMPLETE";
    $("resultTitle").innerHTML=winner?escapeHtml(winner.toUpperCase())+"<br><span>WINS.</span>":state.game.solo?"<span>CHALLENGE OVER.</span>":escapeHtml(loser.toUpperCase())+"<br><span>GOT CAUGHT.</span>";
    $("resultCopy").textContent=state.game.reason||"The match is complete.";
    $("resultStats").innerHTML='<div><b>'+state.game.tasksCleared+'</b>TASKS CLEARED</div><div><b>'+state.players.length+'</b>PLAYERS</div><div><b>'+state.game.round+'</b>ROUND</div>';
    $("playAgainBtn").style.display=state.host?"inline-block":"none";
    $("backLobbyBtn").style.display=state.host?"inline-block":"none";
  }
  function backToLobby(){if(!state.host)return;state.game=null;state.deck=[];state.taskKey="";broadcastState();showHome();renderHome();}
  $("startGameBtn").onclick=startGame;
  $("playAgainBtn").onclick=()=>{if(state.host)startGame();};
  $("backLobbyBtn").onclick=backToLobby;
  $("leaveGameBtn").onclick=()=>showHome();
  $("soundToggle").onclick=()=>{state.sound=!state.sound;$("soundToggle").style.color=state.sound?"var(--orange)":"var(--muted)";toast(state.sound?"SOUND ON":"SOUND OFF");};
  window.addEventListener("beforeunload",()=>{if(state.tick)clearInterval(state.tick);});
})();