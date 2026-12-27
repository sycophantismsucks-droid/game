(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const screens = ["homeScreen","joinScreen","lobbyScreen","gameScreen","resultScreen"];
  const state = {peer:null,host:false,roomCode:"",localId:"",name:"",players:[],connections:new Map(),game:null,deck:[],round:0,tick:null,taskKey:"",sound:true,localTaskCleanup:null};
  const colors = ["#ff5b57","#4c9dff","#53cf8d","#ffd15b"];
  const names = ["MINT","CORAL","SKY","GOLD"];
  function show(id){screens.forEach(s=>$(s).classList.toggle("active",s===id));}
  function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
  function setConnection(ok,label){$("connectionDot").classList.toggle("online",ok);$("connectionLabel").textContent=label|| (ok?"CONNECTED":"NOT CONNECTED");}
  function code(){return Math.random().toString(36).slice(2,8).toUpperCase();}
  function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function playerName(id){return state.players.find(p=>p.id===id)?.name||"PLAYER";}
  function isMyTurn(){return state.game&&state.game.status==="playing"&&state.game.holderId===state.localId;}
  function playTone(freq=440,duration=.09){if(!state.sound)return;try{const C=window.AudioContext||window.webkitAudioContext;const c=new C();const o=c.createOscillator(),g=c.createGain();o.frequency.value=freq;o.type="sine";g.gain.setValueAtTime(.04,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+duration);o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+duration);o.onended=()=>c.close();}catch{}}
  function broadcast(packet){for(const [id,conn] of state.connections){if(conn.open){try{conn.send(packet);}catch{}}}}
  function snapshot(){return {type:"snapshot",players:state.players,hostId:state.localId,roomCode:state.roomCode,game:state.game};}
  function sync(){if(state.host)broadcast(snapshot());render();}
  function showLobby(){show("lobbyScreen");renderLobby();}
  function makePeer(id){return new Promise((resolve,reject)=>{const p=new Peer(id, {debug:0});let settled=false;p.on("open",()=>{settled=true;resolve(p);});p.on("error",e=>{if(!settled){settled=true;reject(e);}else toast(e.type==="peer-unavailable"?"Room not found. Check the code.":e.message||"Connection issue.");});});}
  async function createRoom(){
    const n=(window.prompt("Choose your display name","Host")||"Host").trim().slice(0,16)||"Host";
    state.name=n;state.roomCode=code();state.host=true;
    try{
      state.peer=await makePeer("bombsquad-"+state.roomCode.toLowerCase());
      state.localId=state.peer.id;
      state.players=[{id:state.localId,name:n,host:true}];
      state.peer.on("connection",conn=>{conn.on("data",data=>handleHostData(conn,data));conn.on("close",()=>removePlayer(conn.peer));});
      setConnection(true,"ROOM HOSTED");
      $("roomCodeDisplay").textContent=state.roomCode;
      showLobby();sync();
    }catch(e){state.host=false;state.roomCode="";toast(e.type==="unavailable-id"?"Couldn't reserve room code. Try again.":"Couldn't create room. Please retry.");setConnection(false);}
  }
  function handleHostData(conn,data){
    if(!data||typeof data!=="object")return;
    if(data.type==="join"){
      if(state.players.some(p=>p.id===conn.peer))return;
      if(state.players.length>=8){conn.send({type:"reject",reason:"This room is full."});conn.close();return;}
      const name=String(data.name||"Player").replace(/[<>]/g,"").slice(0,16)||"Player";
      state.connections.set(conn.peer,conn);
      state.players.push({id:conn.peer,name,host:false});
      conn.send(snapshot());sync();playTone(520);
    }else if(data.type==="complete"&&state.game&&state.game.status==="playing"){
      if(data.playerId===state.game.holderId&&conn.peer===state.game.holderId)advanceTurn();
    }else if(data.type==="leave"){removePlayer(conn.peer);}
  }
  function removePlayer(id){
    state.connections.delete(id);
    const index=state.players.findIndex(p=>p.id===id);
    if(index<0)return;
    state.players.splice(index,1);
    if(state.game&&state.game.status==="playing"){
      if(!state.players.length){finishRound(null,"No players remain.");return;}
      if(index<state.game.holderIndex)state.game.holderIndex--;
      if(state.game.holderIndex>=state.players.length)state.game.holderIndex=0;
      state.game.holderId=state.players[state.game.holderIndex].id;
      assignTask();
    }
    sync();
  }
  async function joinRoom(){
    const room=$("roomCodeInput").value.trim().toUpperCase();
    const name=($("joinNameInput").value.trim()||"Player").slice(0,16);
    $("joinError").textContent="";
    if(!/^[A-Z0-9]{6}$/.test(room)){$("joinError").textContent="Enter a valid 6-character room code.";return;}
    state.roomCode=room;state.name=name;state.host=false;
    try{
      state.peer=await makePeer();
      state.localId=state.peer.id;
      const conn=state.peer.connect("bombsquad-"+room.toLowerCase(),{reliable:true});
      state.connections.set("host",conn);
      conn.on("open",()=>{conn.send({type:"join",name});setConnection(true,"CONNECTED");});
      conn.on("data",data=>{if(data.type==="reject"){$("joinError").textContent=data.reason;return;}if(data.type==="closed"){toast("The host closed the room.");leaveRoom();return;}if(data.type==="snapshot")applySnapshot(data);});
      conn.on("close",()=>{setConnection(false,"HOST DISCONNECTED");toast("The host connection was lost.");});
      conn.on("error",()=>{$("joinError").textContent="Couldn't connect. Check the code and try again.";});
    }catch(e){$("joinError").textContent="Couldn't connect. Check the code and try again.";}
  }
  function applySnapshot(data){
    state.players=data.players||[];state.roomCode=data.roomCode||state.roomCode;state.game=data.game||null;
    setConnection(true,state.host?"ROOM HOSTED":"CONNECTED");
    if(state.game&&state.game.status==="playing"){show("gameScreen");if(!state.tick)startTicker();render();}
    else {if(state.tick){clearInterval(state.tick);state.tick=null;}if(state.game&&state.game.status==="finished"){show("resultScreen");renderResult();}else{showLobby();renderLobby();}}
  }
  function renderLobby(){
    $("roomCodeDisplay").textContent=state.roomCode||"------";
    $("playerCount").textContent=state.players.length+"/8";
    $("lobbyPlayers").innerHTML=state.players.map((p,i)=>'<div class="player-card '+(p.host?"host":"")+'"><div class="avatar">'+escapeHtml(p.name.slice(0,1).toUpperCase())+'</div><span class="player-name">'+escapeHtml(p.name)+'</span>'+(p.host?'<span class="host-tag">HOST</span>':'')+'</div>').join("");
    $("startGameBtn").disabled=!state.host||state.players.length<2;
    $("startGameBtn").style.opacity=state.host&&state.players.length>=2?"1":".45";
    $("startGameBtn").textContent=state.host?"START GAME ↗":"WAITING FOR HOST";
    $("lobbyStatus").textContent=state.players.length<2?"Waiting for at least 2 players…":state.host?"Your squad is ready. Start when everyone is in.":"Waiting for the host to start…";
  }
  function startGame(){
    if(!state.host||state.players.length<2)return;
    state.round++;
    const duration=Number($("roundTime").value)||90;
    state.deck=window.BombTasks.shuffled();
    state.game={status:"playing",round:state.round,duration,endsAt:Date.now()+duration*1000,holderIndex:0,holderId:state.players[0].id,task:null,tasksCleared:0,taskSerial:0,history:[]};
    assignTask();sync();show("gameScreen");startTicker();playTone(660);
  }
  function assignTask(){
    if(!state.host||!state.game)return;
    if(!state.deck.length)state.deck=window.BombTasks.shuffled();
    const base=state.deck.pop();
    const task=window.BombTasks.create(base);
    state.game.task=task;state.game.taskSerial++;
    sync();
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
    state.game.status="finished";state.game.loserId=holderId;state.game.reason=reason||"The fuse ran out.";
    if(state.tick){clearInterval(state.tick);state.tick=null;}
    broadcast(snapshot());show("resultScreen");renderResult();playTone(130,.45);
  }
  function startTicker(){
    if(state.tick)clearInterval(state.tick);
    state.tick=setInterval(()=>{
      if(!state.game||state.game.status!=="playing")return;
      const left=Math.max(0,Math.ceil((state.game.endsAt-Date.now())/1000));
      updateTimer(left);
      if(left<=0)finishRound(state.game.holderId,"The fuse ran out.");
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
      $("gameRoomCode").textContent=state.roomCode;$("roundNumber").textContent=String(state.game.round).padStart(2,"0");
      $("tasksCleared").textContent=state.game.tasksCleared;
      const holder=playerName(state.game.holderId),next=state.players[(state.game.holderIndex+1)%state.players.length];
      $("holderName").textContent=holder.toUpperCase();$("nextName").textContent=next?.name?.toUpperCase()||"—";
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
    $("taskFeedback").textContent=mine?"COMPLETE THE TASK TO PASS THE BOMB":"THE BOMB IS WITH "+playerName(state.game.holderId).toUpperCase();
    const area=$("taskContent");area.innerHTML="";
    if(!mine){area.innerHTML='<div class="waiting-turn"><span>✹</span><b>HOLD TIGHT.</b><small>It will be your turn soon.</small></div>';return;}
    const done=()=>{if(state.host)advanceTurn();else {const conn=state.connections.get("host");if(conn?.open)conn.send({type:"complete",playerId:state.localId});}};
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
    $("resultStamp").textContent="BOOM!";
    $("resultTitle").innerHTML=escapeHtml(loser.toUpperCase())+"<br><span>GOT CAUGHT.</span>";
    $("resultCopy").textContent=state.game.reason||"The fuse ran out.";
    $("resultStats").innerHTML='<div><b>'+state.game.tasksCleared+'</b>TASKS CLEARED</div><div><b>'+state.players.length+'</b>PLAYERS</div><div><b>'+state.game.round+'</b>ROUND</div>';
    $("playAgainBtn").style.display=state.host?"inline-block":"none";
  }
  function backToLobby(){if(state.host){state.game=null;state.deck=[];state.taskKey="";sync();showLobby();}else toast("Only the host can reset the room.");}
  function leaveRoom(){
    if(state.host){
      if(!window.confirm("Close this room for everyone?"))return;
      broadcast({type:"closed"});
    }else{
      const c=state.connections.get("host");if(c?.open)c.send({type:"leave"});
    }
    if(state.tick){clearInterval(state.tick);state.tick=null;}
    state.peer?.destroy();state.peer=null;state.connections.clear();state.players=[];state.game=null;state.localId="";state.roomCode="";state.host=false;state.taskKey="";setConnection(false);show("homeScreen");
  }
  $("createRoomBtn").onclick=createRoom;
  $("showJoinBtn").onclick=()=>show("joinScreen");
  $("joinRoomBtn").onclick=joinRoom;
  $("startGameBtn").onclick=startGame;
  $("copyCodeBtn").onclick=()=>navigator.clipboard?.writeText(state.roomCode).then(()=>toast("ROOM CODE COPIED")).catch(()=>toast("CODE: "+state.roomCode));
  $("playAgainBtn").onclick=()=>{if(state.host)startGame();};
  $("backLobbyBtn").onclick=backToLobby;
  $("leaveGameBtn").onclick=leaveRoom;
  $("soundToggle").onclick=()=>{state.sound=!state.sound;$("soundToggle").style.color=state.sound?"var(--orange)":"var(--muted)";toast(state.sound?"SOUND ON":"SOUND OFF");};
  document.querySelectorAll("[data-screen]").forEach(b=>b.onclick=()=>show(b.dataset.screen));
  $("roomCodeInput").addEventListener("input",e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,""));
  $("roomCodeInput").addEventListener("keydown",e=>{if(e.key==="Enter")joinRoom();});
  window.addEventListener("beforeunload",()=>{if(state.tick)clearInterval(state.tick);});
  setConnection(false);
})();