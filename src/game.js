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
function sendTo(ids,payload){const list=(Array.isArray(ids)?ids:[ids]).filter(x=>x&&x!==state.localId);if(list.length)window.parent.postMessage({cmd:"MESSAGE",protocol:"TCP",to:list.join("|"),data:{app:"PASS_PANIC",...payload}},PARENT_ORIGIN);}
function sendToOwner(payload){const p=state.players.find(x=>x.role==="OWNER");if(p)sendTo(p.id,payload);}
function broadcastState(){if(state.host)sendTo(state.players.map(p=>p.id),{type:"STATE",players:state.players,game:state.game,round:state.round});}
function sync(){broadcastState();render();}
function showHome(){show("homeScreen");}
function profileFrame(id,type){const f=document.createElement("iframe");f.src="https://www.free4talk.com/external-app-client.html?type="+type+"&id="+encodeURIComponent(id);f.setAttribute("sandbox","allow-scripts allow-same-origin");f.style.cssText=type==="name"?"border:0;background:transparent;width:100%;height:22px;":"border:0;background:transparent;width:38px;height:38px;";return f;}
function renderHome(){if(!state.meReceived||!state.listReceived)return;$("playerCount").textContent=state.players.length+"/8 APP PLAYERS";$("lobbyPlayers").innerHTML="";state.players.forEach(p=>{const c=document.createElement("div");c.className="player-card "+(p.role==="OWNER"?"host":"");const a=document.createElement("div");a.className="avatar";a.append(profileFrame(p.id,"avatar"));const n=document.createElement("div");n.className="player-name";n.append(profileFrame(p.id,"name"));c.append(a,n);if(p.role==="OWNER"){const t=document.createElement("span");t.className="host-tag";t.textContent="OWNER";c.append(t);}$("lobbyPlayers").append(c);});$("startGameBtn").disabled=!state.host||state.players.length<2;$("startGameBtn").textContent=state.host?"START GAME ↗":"WAITING FOR OWNER";$("lobbyStatus").textContent=state.players.length<2?"Waiting for 2+ people to open Pass Panic…":state.host?"Everyone's in. Start when ready.":"Waiting for the owner to start…";if(!state.game)showHome();}
function onParentMessage(e){if(e.source!==window.parent||e.origin!==PARENT_ORIGIN)return;const m=e.data;if(!m||typeof m!=="object")return;
if(m.cmd==="ME"){state.localId=m.data?.id||"";state.role=m.data?.role||"GUEST";state.host=state.role==="OWNER";state.meReceived=true;}
else if(m.cmd==="PARTICIPANT_LIST"){state.players=Array.isArray(m.data)?m.data.filter(p=>p&&p.id).map(p=>({id:String(p.id),role:p.role||"GUEST"})):[];state.players.sort((a,b)=>a.id===state.localId?-1:b.id===state.localId?1:0);state.listReceived=true;if(state.host&&state.game?.status==="playing"){const i=state.players.findIndex(p=>p.id===state.game.holderId);if(i>=0){state.game.holderIndex=i;broadcastState();}else if(state.players.length){state.game.holderIndex=Math.min(state.game.holderIndex,state.players.length-1);state.game.holderId=state.players[state.game.holderIndex].id;assignTask();}}else if(state.host)broadcastState();renderHome();if(state.game)render();}
else if(m.cmd==="DISPLAY_MODE")state.minimized=m.data==="MINIMIZED";
else if(m.cmd==="MESSAGE"){const d=m.data;if(d?.app!=="PASS_PANIC")return;if(state.host&&d.type==="COMPLETE"&&state.game?.status==="playing"&&m.from===state.game.holderId&&Number(d.taskSerial)===Number(state.game.taskSerial))advanceTurn();else if(!state.host&&d.type==="STATE"){state.players=d.players||state.players;state.game=d.game||null;state.round=d.round||state.round;if(state.game?.status==="playing"){show("gameScreen");render();if(!state.tick)startTicker();}else if(state.game?.status==="finished"){show("resultScreen");renderResult();}else{showHome();renderHome();}}}
else if(m.cmd==="READY"){state.ready=true;setConnection(true,state.host?"OWNER • CONNECTED":"CONNECTED TO ROOM");renderHome();if(state.host)broadcastState();}}
window.addEventListener("message",onParentMessage);
window.parent.postMessage({cmd:"READY"},"https://www.free4talk.com");
setConnection(false,"CONNECTING TO FREE4TALK");
setTimeout(()=>{if(!state.ready){setConnection(false,"OPEN INSIDE FREE4TALK");$("lobbyStatus").textContent="Open this app from the Free4Talk App Store inside a room."; }},5000);
  function startGame(){
    if(!state.host||state.players.length<2)return;
    state.round++;
    const duration=Number($("roundTime").value)||90;
    state.deck=window.PassTasks.shuffled();
    state.game={status:"playing",round:state.round,duration,endsAt:Date.now()+duration*1000,holderIndex:0,holderId:state.players[0].id,task:null,tasksCleared:0,taskSerial:0,history:[]};
    assignTask();show("gameScreen");startTicker();playTone(660);
  }
  function assignTask(){
    if(!state.host||!state.game)return;
    if(!state.deck.length)state.deck=window.PassTasks.shuffled();
    const base=state.deck.pop();
    const task=window.PassTasks.create(base);
    state.game.task=task;state.game.taskSerial++;
    broadcastState();render();
  }
  function advanceTurn(){
    if(!state.host||!state.game||state.game.status!=="playing")return;
    state.game.tasksCleared++;
    state.game.history.push(state.game.holderId);
    state.game.holderIndex=(state.game.holderIndex+1)%state.players.length;
    state.game.holderId=state.players[state.game.holderIndex].id;
    assignTask();playTone(760,.12);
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
      const left=Math.max(0,Math.ceil((state.game.endsAt-Date.now())/1000));
      updateTimer(left);
      if(left<=0)finishRound(state.game.holderId,"The orb timer ran out.");
    },100);
  }
  function updateTimer(left){
    const duration=state.game?.duration||90;
    $("timerNumber").textContent=String(Math.floor(left/60)).padStart(2,"0")+":"+String(left%60).padStart(2,"0");
    $("timerBar").style.width=(left/duration*100)+"%";
    const danger=left<=15;
    $("timerNumber").classList.toggle("danger",danger);$("timerBar").classList.toggle("danger",danger);
    $("timerState").textContent=danger?"CRITICAL — MOVE!":"KEEP IT MOVING";
  }
  function render(){
    if(!state.game)return;
    if(state.game.status==="playing"){
      show("gameScreen");
      $("gameRoomCode").textContent="FREE4TALK";$("roundNumber").textContent=String(state.game.round).padStart(2,"0");
      $("tasksCleared").textContent=state.game.tasksCleared;
      const holder=playerName(state.game.holderId),next=state.players[(state.game.holderIndex+1)%state.players.length];
      $("holderName").textContent=holder.toUpperCase();$("nextName").textContent=next?.name?.toUpperCase()||"—";
      $("leaveGameBtn").textContent="BACK TO ROOM";
      $("turnOrder").innerHTML=state.players.map((p,i)=>'<span class="turn-dot '+(i===state.game.holderIndex?"current":i<state.game.holderIndex?"done":"")+'" title="'+escapeHtml(p.name)+'"></span>').join("");
      const left=Math.max(0,Math.ceil((state.game.endsAt-Date.now())/1000));updateTimer(left);
      const key=state.game.task?.id+":"+state.game.taskSerial+":"+state.game.holderId;
      if(key!==state.taskKey){state.taskKey=key;renderTask();}
      if(!state.tick)startTicker();
    }
  }
  function renderTask(){
    if(state.localTaskCleanup){state.localTaskCleanup();state.localTaskCleanup=null;}
    const task=state.game.task;
    if(!task)return;
    const mine=isMyTurn();
    $("taskCategory").textContent=task.category+" TASK";
    $("taskTitle").textContent=mine?task.title:"WAIT YOUR TURN";
    $("taskPrompt").textContent=mine?task.prompt:playerName(state.game.holderId)+" is solving a task. Get ready…";
    $("taskDifficulty").textContent="LEVEL "+task.difficulty;
    $("taskFeedback").textContent=mine?"COMPLETE THE TASK TO PASS THE ORB":"THE ORB IS WITH "+playerName(state.game.holderId).toUpperCase();
    const area=$("taskContent");area.innerHTML="";
    if(!mine){area.innerHTML='<div class="waiting-turn"><span>✹</span><b>HOLD TIGHT.</b><small>It will be your turn soon.</small></div>';return;}
    const done=()=>{if(state.host)advanceTurn();else sendToOwner({type:"COMPLETE",taskSerial:state.game.taskSerial});};
    const feedback=msg=>{$("taskFeedback").textContent=msg;};
    const success=()=>{feedback("TASK COMPLETE — PASSING…");playTone(880);area.querySelectorAll("button,input").forEach(x=>x.disabled=true);setTimeout(done,350);};
    const fail=()=>{feedback("NOT QUITE. TRY AGAIN.");playTone(190);};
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
      let ready=false,timer=null;const arm=()=>{ready=false;$("reactionButton").disabled=true;$("reactionButton").classList.remove("go");$("reactionButton").textContent="WAIT";$("reactionNote").textContent="WAIT FOR THE GREEN SIGNAL…";timer=setTimeout(()=>{if(!area.isConnected)return;ready=true;$("reactionButton").disabled=false;$("reactionButton").classList.add("go");$("reactionButton").textContent="TAP NOW!";$("reactionNote").textContent="GO!";playTone(700);},task.delay+Math.floor(Math.random()*1000));};
      arm();
      $("reactionButton").onclick=()=>{if(!ready){if(timer)clearTimeout(timer);fail();$("reactionNote").textContent="TOO EARLY — RESETTING";setTimeout(()=>{if(area.isConnected)arm();},700);return;}success();};
      state.localTaskCleanup=()=>{if(timer)clearTimeout(timer);};
    }else if(task.kind==="order"){
      const expected=String(task.answer).split("|");let pos=0;
      area.innerHTML='<div class="sort-list">'+task.values.map(v=>'<button class="sort-item" data-v="'+v+'">'+v+'</button>').join("")+'</div><div class="progress-note" id="orderProgress">TAP IN THE CORRECT ORDER · 0/'+expected.length+'</div>';
      area.querySelectorAll(".sort-item").forEach(btn=>btn.onclick=()=>{if(btn.dataset.v===expected[pos]){btn.classList.add("selected");btn.disabled=true;pos++;$("orderProgress").textContent="TAP IN THE CORRECT ORDER · "+pos+"/"+expected.length;if(pos===expected.length)success();}else fail();});
    }
  }
  function renderResult(){
    if(!state.game)return;
    const loser=state.game.loserId?playerName(state.game.loserId):"THE SQUAD";
    $("resultStamp").textContent="TIME'S UP!";
    $("resultTitle").innerHTML=escapeHtml(loser.toUpperCase())+"<br><span>GOT CAUGHT.</span>";
    $("resultCopy").textContent=state.game.reason||"The orb timer ran out.";
    $("resultStats").innerHTML='<div><b>'+state.game.tasksCleared+'</b>TASKS CLEARED</div><div><b>'+state.players.length+'</b>PLAYERS</div><div><b>'+state.game.round+'</b>ROUND</div>';
    $("playAgainBtn").style.display=state.host?"inline-block":"none";
  }
  function backToLobby(){if(state.host){state.game=null;state.deck=[];state.taskKey="";broadcastState();showHome();renderHome();}}
  function leaveRoom(){if(state.tick){clearInterval(state.tick);state.tick=null;}showHome();toast("Reopen Pass Panic to rejoin.");}
  $("createRoomBtn").onclick=createRoom;
  $("showJoinBtn").onclick=()=>show("joinScreen");
  $("joinRoomBtn").onclick=joinRoom;
  $("startGameBtn").onclick=startGame;
  $("copyCodeBtn").onclick=()=>navigator.clipboard?.writeText(state.roomCode).then(()=>toast("ROOM CODE COPIED")).catch(()=>toast("CODE: "+state.roomCode));
  $("playAgainBtn").onclick=()=>{if(state.host)startGame();};
  $("backLobbyBtn").onclick=backToLobby;
  $("leaveGameBtn").onclick=()=>{showHome();};
  $("soundToggle").onclick=()=>{state.sound=!state.sound;$("soundToggle").style.color=state.sound?"var(--orange)":"var(--muted)";toast(state.sound?"SOUND ON":"SOUND OFF");};
  document.querySelectorAll("[data-screen]").forEach(b=>b.onclick=()=>show(b.dataset.screen));
  $("roomCodeInput").addEventListener("input",e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,""));
  $("roomCodeInput").addEventListener("keydown",e=>{if(e.key==="Enter")joinRoom();});
  window.addEventListener("beforeunload",()=>{if(state.tick)clearInterval(state.tick);});
  setConnection(false);

  $("startGameBtn").onclick=startGame;$("playAgainBtn").onclick=()=>{if(state.host)startGame();};$("backLobbyBtn").onclick=backToLobby;
  $("leaveGameBtn").onclick=()=>showHome();
  $("soundToggle").onclick=()=>{state.sound=!state.sound;$("soundToggle").style.color=state.sound?"var(--orange)":"var(--muted)";toast(state.sound?"SOUND ON":"SOUND OFF");};
  window.addEventListener("beforeunload",()=>{if(state.tick)clearInterval(state.tick);});
})();