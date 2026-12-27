(() => {
  const bank = [];
  const add = (category, kind, title, prompts, difficulty=1) => prompts.forEach((prompt, i) => bank.push({
    id: category.toLowerCase().replace(/[^a-z0-9]+/g,"-")+"-"+(bank.length+1),
    category, kind, title, prompt, difficulty
  }));

  add("MATH","input","QUICK CALC",[
    "Solve: {a} + {b} = ?", "Solve: {a} − {b} = ?", "Solve: {a} × {b} = ?",
    "Solve: {a} ÷ {b} = ?", "What is {a}% of {b}?", "Double {a}, then add {b}.",
    "Add {a}, {b}, and {c}.", "What is {a} squared?", "Solve: {a} ×  {b} − {c}.",
    "Find the missing number: {a} + ? = {b}.", "Find the missing number: ? × {a} = {b}.",
    "What is half of {a}, plus {b}?"
  ],1);
  add("NUMBERS","input","NUMBER SEQUENCE",[
    "Continue the sequence: {seq}", "What number comes next? {seq}",
    "Fill the gap: {seq}", "Find the next number in this pattern: {seq}",
    "Continue the pattern: {seq}", "One number is missing. What is it? {seq}",
    "What comes after this sequence? {seq}", "Complete the number chain: {seq}"
  ],2);
  add("WORDS","input","WORD SCRAMBLE",[
    "Unscramble these letters: {letters}", "Rearrange the letters into a word: {letters}",
    "Decode this mixed-up word: {letters}", "Put these letters in the right order: {letters}",
    "Find the hidden word: {letters}", "Unscramble the word before the timer runs out: {letters}",
    "Fix the scrambled letters: {letters}", "Make one common word from: {letters}"
  ],1);
  add("SPELLING","choice","SPELL CHECK",[
    "Choose the correctly spelled word.", "Which spelling is correct?",
    "Spot the correctly written word.", "Select the real spelling."
  ],1);
  add("LOGIC","choice","ODD ONE OUT",[
    "Three belong together. Pick the odd one out.", "Find the item that doesn't fit.",
    "Which one breaks the pattern?", "Spot the outsider."
  ],2);
  add("LOGIC","choice","LOGIC CHECK",[
    "Choose the only statement that must be true.", "Which option completes the logic?",
    "Find the only valid conclusion.", "Pick the statement that follows the rule."
  ],2);
  add("MEMORY","memory","MEMORY FLASH",[
    "Memorize the sequence, then repeat it.", "Watch carefully. Repeat the flashing pattern.",
    "Remember the order and tap it back.", "Copy the sequence from memory.",
    "Keep your eyes open. Repeat the pattern.", "Memorize the symbols in order."
  ],2);
  add("WIRES","wires","FIX THE WIRES",[
    "Connect each colour to its matching socket.", "Reconnect the four matching wires.",
    "Restore the circuit by pairing the colours.", "Match every wire with its socket.",
    "The circuit is scrambled. Reconnect all pairs.", "Pair the matching wire terminals."
  ],1);
  add("REACTION","reaction","REACTION TEST",[
    "Wait for the green signal, then hit it. Don't jump early.", "Hold steady. Tap only when the signal turns green.",
    "Wait for the target to appear, then react quickly.", "Don't blink. Tap when the signal changes.",
    "The light will change. Hit it as soon as it does.", "Wait for the GO signal. Early taps fail."
  ],2);
  add("SORTING","order","SORT IT OUT",[
    "Tap the numbers from smallest to largest.", "Put these values in ascending order.",
    "Sort the digits from lowest to highest.", "Arrange the numbers in increasing order.",
    "Tap the letters in alphabetical order.", "Sort the symbols in the order shown by their labels."
  ],1);
  add("COUNTING","input","COUNT THE OBJECTS",[
    "Count the shapes shown below.", "How many symbols are there?",
    "Count carefully. Enter the total.", "How many objects are on screen?",
    "Count the icons before answering.", "Enter the number of matching shapes."
  ],1);
  add("PATTERNS","choice","PATTERN LOCK",[
    "Choose the symbol that comes next.", "Complete the repeating pattern.",
    "Which tile finishes the sequence?", "Find the missing shape.",
    "Unlock the pattern by choosing the next tile.", "Select the next item in the visual sequence."
  ],2);
  add("DIRECTION","choice","NAVIGATION",[
    "Follow the directions and choose the final position.", "Where do you end up after these moves?",
    "Trace the route. Select the destination.", "Follow the arrow sequence to find the endpoint."
  ],2);
  add("SCIENCE","choice","QUICK KNOWLEDGE",[
    "Pick the correct basic science fact.", "Choose the right answer to this quick science check.",
    "One answer is scientifically correct. Find it.", "Select the correct everyday science answer."
  ],2);
  add("CLASSIC","choice","CARD MATCH",[
    "Find the matching pair.", "Select the two identical symbols.",
    "Match the two cards that are the same.", "Find the duplicate symbol."
  ],1);
  add("CLASSIC","input","CARD ACCESS",[
    "Enter the four-digit access code shown in the clue.", "Decode the access code from the clue.",
    "The keypad is locked. Enter the code.", "Read the clue and unlock the panel."
  ],2);
  add("CLASSIC","wires","POWER ROUTING",[
    "Route power by matching each terminal.", "Restore power: connect every matching terminal.",
    "The power grid is disconnected. Pair the terminals.", "Reconnect the control panel."
  ],2);
  add("CLASSIC","order","SAMPLE SORT",[
    "Sort the samples by their numbered labels.", "Put the sample tubes in numerical order.",
    "Arrange the sample codes from low to high.", "Sort the cargo in the requested order."
  ],1);
  add("VISUAL","choice","SHAPE SCAN",[
    "Find the shape that appears most often.", "Which shape is missing from the row?",
    "Choose the rotated version of the target.", "Spot the one shape that is different."
  ],2);
  add("PRECISION","reaction","TARGET TAP",[
    "Hit the moving target when it enters the circle.", "Wait for the target to cross the marker, then tap.",
    "Tap the target only when it reaches the centre.", "Stop the moving marker inside the highlighted zone."
  ],3);
  add("MEMORY","memory","SEQUENCE RECALL",[
    "Remember the digits and repeat them in order.", "Watch the tiles. Repeat the exact sequence.",
    "Memorize the colour order, then replay it.", "Repeat the flashing sequence without a mistake."
  ],3);
  add("WORDS","choice","WORD PAIR",[
    "Choose the word that means the opposite.", "Pick the closest synonym.",
    "Select the word that completes the phrase.", "Find the word that doesn't belong."
  ],1);
  add("MATH","choice","NUMBER COMPARE",[
    "Choose the larger value.", "Which expression has the greater result?",
    "Select the smallest fraction.", "Which calculation equals the target?"
  ],2);
  add("LOGIC","input","MISSING VALUE",[
    "Find the missing value: {a}, {b}, ?, {d}.", "Complete the equation: {a} × ? = {b}.",
    "A number plus {a} equals {b}. What is it?", "Find the missing number in the chain: {seq}"
  ],2);
  add("COUNTING","choice","ICON COUNT",[
    "Which number matches the highlighted icon count?", "Select the correct total.",
    "Choose how many times the target appears.", "Pick the count of the repeated symbol."
  ],1);
  add("CLASSIC","input","DATA UPLOAD",[
    "Enter the sum of the three displayed data packets.", "Calculate the checksum shown on screen.",
    "Add the packet values to verify the upload.", "Enter the total to complete the upload."
  ],2);
  add("CLASSIC","choice","SHIELD CALIBRATION",[
    "Choose the shield setting that matches the target.", "Find the matching shield symbol.",
    "Select the correct shield alignment.", "Choose the panel with the matching pattern."
  ],2);
  add("CLASSIC","order","ASTEROID TRACK",[
    "Tap the incoming objects in order of size.", "Sort the objects from nearest to farthest.",
    "Clear the numbered targets in ascending order.", "Select the orbit markers in numerical order."
  ],2);
  add("PATTERNS","input","PATTERN CODE",[
    "Enter the next number in the pattern: {seq}", "What comes next in this sequence? {seq}",
    "Complete the code: {seq}", "Find the missing number: {seq}"
  ],2);
  add("DIRECTION","order","ROUTE TRACE",[
    "Tap the compass directions in the displayed route.", "Repeat the route from north to the destination.",
    "Follow the arrows in the correct order.", "Trace the route by tapping each direction."
  ],2);

  // Additional crew-console tasks inspired by the full range of Among Us task types.
  add("CREW TASK","swipe","SWIPE CARD",["Drag the access card across the reader."],1);
  add("CREW TASK","input","UPLOAD DATA",["Upload checksum: enter {b} − {a}.","Verify the data packet: {b} minus {a} = ?"],1);
  add("CREW TASK","input","DOWNLOAD DATA",["Download checksum: enter {b} − {a}.","Verify the downloaded packet: {b} minus {a} = ?"],1);
  add("CREW TASK","input","ENTER ID CODE",["Enter the ID check result: {b} − {a}.","Calculate the access code: {b} minus {a} = ?"],1);
  add("CREW TASK","swipe","SCAN BOARDING PASS",["Slide the boarding pass through the scanner."],1);
  add("CREW TASK","choice","INSERT KEYS",["Choose the matching key symbol.","Select the key that fits the highlighted lock."],1);
  add("CREW TASK","input","FUEL ENGINES",["Fuel calculation: {b} − {a} units remain. Enter the result.","Calculate the fuel difference: {b} minus {a}."],1);
  add("CREW TASK","reaction","EMPTY GARBAGE",["Clear the chute when the green light appears.","Wait for the signal, then clear the waste chute."],2);
  add("CREW TASK","reaction","EMPTY CHUTE",["Wait for the indicator, then tap to clear the chute.","Tap the release only when the light turns green."],2);
  add("CREW TASK","reaction","CLEAR ASTEROIDS",["Tap the target when it appears. Wait for the signal.","Clear the target field with one precise tap."],2);
  add("CREW TASK","choice","PRIME SHIELDS",["Choose the shield pattern that matches the target.","Match the shield indicator to the displayed symbol."],1);
  add("CREW TASK","memory","SUBMIT SCAN",["Memorize the scan code and repeat it.","Repeat the scan sequence in the correct order."],2);
  add("CREW TASK","memory","INSPECT SAMPLE",["Remember the sample sequence, then repeat it.","Watch the sample indicators and replay their order."],2);
  add("CREW TASK","memory","START REACTOR",["Memorize the reactor sequence and repeat it.","Repeat the reactor's flashing pattern."],3);
  add("CREW TASK","wires","DIVERT POWER",["Route power by connecting matching terminals.","Connect the matching power lines."],2);
  add("CREW TASK","wires","ACCEPT DIVERTED POWER",["Reconnect the diverted power terminals.","Match each incoming power line to its socket."],2);
  add("CREW TASK","order","CALIBRATE DISTRIBUTOR",["Tap the numbered distributor nodes from lowest to highest.","Calibrate the nodes in ascending order."],2);
  add("CREW TASK","order","CHART COURSE",["Plot the course by tapping the numbered markers in order.","Set the route by selecting each marker from low to high."],1);
  add("CREW TASK","reaction","STABILIZE STEERING",["Wait for the marker to enter the target zone, then tap.","Tap when the steering pointer reaches the centre."],2);
  add("CREW TASK","order","ALIGN ENGINE OUTPUT",["Align the numbered engine markers in ascending order.","Tap the output markers from smallest to largest."],1);
  add("CREW TASK","wires","CLEAN O2 FILTER",["Reconnect the filter's colour-coded lines.","Match the filter wires to restore airflow."],1);
  add("CREW TASK","input","UNLOCK MANIFOLDS",["Manifold code: enter the difference between {b} and {a}.","Unlock calculation: {b} − {a} = ?"],2);
  add("CREW TASK","memory","RUN DIAGNOSTICS",["Memorize the diagnostic lights and repeat their sequence.","Repeat the diagnostic signal pattern."],2);
  add("CREW TASK","choice","BUY BEVERAGE",["Choose the symbol matching the order ticket.","Select the correct item shown on the order card."],1);
  add("CREW TASK","order","SORT SAMPLES",["Sort the sample tubes by their numbered labels.","Tap the sample numbers from lowest to highest."],2);
  add("CREW TASK","input","PROCESS DATA",["Data processing result: {b} − {a} = ?","Enter the processed value: subtract {a} from {b}."],2);
  add("CREW TASK","choice","MEASURE WEATHER",["Choose the weather symbol matching the sensor.","Match the displayed weather reading symbol."],1);
  add("CREW TASK","order","ASSEMBLE ARTIFACT",["Assemble the pieces in the numbered order.","Tap the artifact pieces from first to last."],2);
  add("CREW TASK","input","WATER PLANTS",["Watering gauge: calculate {b} − {a}.","Enter the remaining water amount: {b} minus {a}."],1);
  add("CREW TASK","input","RECORD TEMPERATURE",["Temperature check: enter {b} − {a}.","Calculate the temperature difference: {b} minus {a}."],1);
  add("CREW TASK","wires","FIX WEATHER NODE",["Reconnect the weather node's matching terminals.","Pair the colour-coded sensor wires."],2);
  add("CREW TASK","wires","OPEN WATERWAYS",["Connect the matching waterway controls.","Restore the water route by pairing each terminal."],2);
  add("CREW TASK","order","REPLACE WATER JUG",["Place the numbered containers in ascending order.","Tap the water containers from smallest to largest."],1);
  add("CREW TASK","memory","MONITOR TREE",["Memorize the tree sensor lights and repeat them.","Repeat the sequence shown by the tree monitor."],2);
  add("CREW TASK","input","FILL CANISTERS",["Canister fill level: enter {b} − {a}.","Calculate the remaining fill amount: {b} minus {a}."],1);
  add("CREW TASK","memory","REBOOT WIFI",["Remember the router's flashing sequence and repeat it.","Repeat the Wi-Fi reset pattern."],2);
  add("CREW TASK","wires","REPAIR DRILL",["Reconnect the drill's matching power cables.","Pair the drill terminals to restore power."],2);
  add("CREW TASK","choice","ALIGN TELESCOPE",["Choose the star symbol that matches the target.","Align the telescope by selecting the matching symbol."],2);
  add("CREW TASK","order","STORE ARTIFACTS",["Store the numbered artifacts from lowest to highest.","Tap the artifact labels in ascending order."],1);
  add("CREW TASK","memory","RESET BREAKERS",["Memorize the breaker sequence and repeat it.","Switch the breakers in the same order as the signal."],2);
  add("CREW TASK","reaction","POLISH RUBY",["Tap when the shine meter reaches the highlighted zone.","Wait for the sparkle, then tap to polish."],1);
  add("CREW TASK","choice","DRESS MANNEQUIN",["Choose the outfit symbol that matches the display.","Select the matching mannequin pattern."],1);
  add("CREW TASK","order","REWIND TAPES",["Tap the tape markers in reverse numerical order.","Rewind by selecting the numbered markers from high to low."],2);
  add("CREW TASK","memory","DEVELOP PHOTOS",["Remember the photo order and replay it.","Repeat the sequence of developing lights."],2);
  add("CREW TASK","order","DECONTAMINATE",["Tap the numbered chambers in the displayed order.","Select the chambers from lowest to highest."],2);
  add("CREW TASK","order","MAKE BURGER",["Stack the numbered ingredients in the shown order.","Tap the burger ingredients from first to last."],1);
  add("CREW TASK","wires","FIX SHOWER",["Reconnect the shower's colour-coded controls.","Pair the shower wires with their matching sockets."],1);
  add("CREW TASK","reaction","PICK UP TOWELS",["Tap the towel when it appears in the target zone.","Wait for the towel icon, then tap quickly."],1);
  add("CREW TASK","reaction","CLEAN TOILET",["Wait for the green indicator, then tap to finish.","Tap only when the cleaning light turns green."],1);
  add("CREW TASK","input","UNLOCK SAFE",["Safe combination check: calculate {b} − {a}.","Enter the safe's math code: {b} minus {a}."],2);
  add("CREW TASK","wires","START FANS",["Reconnect the fan power terminals.","Pair each fan wire with its matching socket."],1);
  add("CREW TASK","wires","CLEAN VENTS",["Reconnect the vent's colour-coded controls.","Pair each vent wire with its matching socket."],1);
  add("CREW TASK","memory","RESET ROUTER",["Memorize the router reset sequence and repeat it.","Repeat the router's blinking pattern."],2);
  add("CREW TASK","order","SORT RECORDS",["Sort the numbered records from lowest to highest.","Tap the record labels in ascending order."],1);
  const words = ["PLANET","GARDEN","POCKET","STREAM","BRIDGE","MARKET","SILVER","CANDLE","WINDOW","BUTTON","ORANGE","MONKEY","CASTLE","BOTTLE","ROCKET","TUNNEL","PENCIL","JUNGLE","CIRCLE","MAGNET"];
  const shuffle = a => {const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const rand = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
  const scramble = s => { let x=s; while(x===s) x=shuffle(s.split("")).join(""); return x; };
  const shapes = ["▲","●","■","◆","★","⬟","♥","✚"];
  const colors = ["RED","BLUE","GREEN","YELLOW"];
  const spelling = [["BEAUTIFUL","BEUTIFUL","BEAUTIFULL","BEATIFUL"],["SEPARATE","SEPERATE","SEPARATT","SEPARITE"],["NECESSARY","NECCESSARY","NECESARY","NECESSERY"],["CALENDAR","CALENDER","CALLENDAR","CALANDER"],["BEGINNING","BEGGINING","BEGINING","BEGENNING"]];
  const science = [
    ["Which planet is known as the Red Planet?",["Venus","Mars","Jupiter","Mercury"],"Mars"],
    ["Which gas do plants absorb?",["Oxygen","Nitrogen","Carbon dioxide","Hydrogen"],"Carbon dioxide"],
    ["What is H₂O commonly called?",["Salt","Water","Oxygen","Sugar"],"Water"],
    ["Which force pulls objects toward Earth?",["Friction","Magnetism","Gravity","Pressure"],"Gravity"],
    ["Which organ pumps blood around the body?",["Lungs","Heart","Liver","Kidney"],"Heart"],
    ["At what temperature does water freeze (°C)?",["0","10","32","100"],"0"]
  ];
  const vocab = [
    ["Choose the opposite of 'ancient'.",["Old","Modern","Historic","Early"],"Modern"],
    ["Choose a synonym for 'rapid'.",["Slow","Quick","Quiet","Weak"],"Quick"],
    ["Which word means 'to observe carefully'?",["Ignore","Inspect","Forget","Scatter"],"Inspect"],
    ["Choose the opposite of 'expand'.",["Increase","Stretch","Contract","Extend"],"Contract"],
    ["Choose a synonym for 'tiny'.",["Huge","Minute","Heavy","Wide"],"Minute"]
  ];

  function makePayload(t) {
    const p = {};
    if (t.kind==="input") {
      if (t.title==="QUICK CALC" || t.category==="MATH") {
        const a=rand(4,18), b=rand(2,12), op=rand(0,5);
        if(op===0){p.prompt="Solve: "+a+" + "+b+" = ?";p.answer=String(a+b);}
        else if(op===1){p.prompt="Solve: "+(a+b)+" − "+a+" = ?";p.answer=String(b);}
        else if(op===2){p.prompt="Solve: "+a+" × "+b+" = ?";p.answer=String(a*b);}
        else if(op===3){p.prompt="Solve: "+(a*b)+" ÷ "+a+" = ?";p.answer=String(b);}
        else if(op===4){const pct=rand(2,9)*10,base=rand(2,10)*10;p.prompt="What is "+pct+"% of "+base+"?";p.answer=String(pct*base/100);}
        else {p.prompt="Find the missing number: "+a+" + ? = "+(a+b);p.answer=String(b);}
      } else if (t.title==="MISSING VALUE") {
        const start=rand(2,9),step=rand(2,6),seq=[start,start+step,start+2*step];
        p.prompt="Find the missing value: "+seq.join(", ")+", ?";p.answer=String(start+3*step);
      } else if(t.title==="WORD SCRAMBLE") {
        const w=pick(words); p.prompt=t.prompt.replace("{letters}",scramble(w)); p.answer=w.toLowerCase();
      } else if(t.title==="NUMBER SEQUENCE" || t.title==="PATTERN CODE") {
        const start=rand(1,9),step=rand(2,7),seq=[0,1,2,3].map(i=>start+i*step); p.prompt=t.prompt.replace("{seq}",seq.join(", ")+", ?");p.answer=String(seq[4]||start+4*step);
      } else if(t.title==="COUNT THE OBJECTS") {
        const n=rand(5,12);p.prompt="Count the symbols shown: "+Array.from({length:n},()=>pick(["◆","●","▲","✦"])).join(" ");p.answer=String(n);
      } else if(t.title==="DATA UPLOAD") {
        const a=rand(4,18),b=rand(4,18),c=rand(2,9);p.prompt="Data packets: "+a+" + "+b+" + "+c+". Enter the checksum.";p.answer=String(a+b+c);
      } else if(t.title==="CARD ACCESS") {
        const a=rand(12,29),b=rand(11,19);p.prompt="Keypad clue: "+a+" + "+b+". Enter the access code.";p.answer=String(a+b);
      } else {
        const a=rand(3,15),b=rand(16,35);p.prompt=t.prompt.replace("{a}",a).replace("{b}",b).replace("{d}",b+rand(3,8)).replace("{seq}",[a,a+2,a+4,"?"].join(", "));p.answer=String(b-a);
      }
      p.placeholder="TYPE YOUR ANSWER";
    }
    if(t.kind==="choice") {
      let opts,answer;
      if(t.title==="SPELL CHECK"){const row=pick(spelling);answer=row[0];opts=shuffle(row);}
      else if(t.title==="QUICK KNOWLEDGE"){const row=pick(science);p.prompt=row[0];opts=row[1];answer=row[2];}
      else if(t.title==="WORD PAIR"){const row=pick(vocab);p.prompt=row[0];opts=row[1];answer=row[2];}
      else if(t.title==="ODD ONE OUT"){const groups=[["APPLE","BANANA","CARROT","GRAPE"],["MERCURY","VENUS","MARS","OAK"],["SQUARE","TRIANGLE","CIRCLE","BANANA"],["EAGLE","ROBIN","SHARK","SPARROW"]];const g=pick(groups);answer=g.find(x=>x==="CARROT"||x==="OAK"||x==="BANANA"||x==="SHARK");opts=shuffle(g);}
      else if(t.title==="NAVIGATION"){const dirs=["NORTH","EAST","SOUTH","WEST"];answer="EAST";opts=shuffle(dirs);p.prompt="Move ↑, then →, then ↓. Which side of your starting point do you finish on?";}
      else if(t.title==="PATTERN LOCK"||t.title==="SHAPE SCAN"||t.title==="SHIELD CALIBRATION"){const s=pick(shapes),next=shapes[(shapes.indexOf(s)+2)%shapes.length];answer=next;opts=shuffle([next,pick(shapes.filter(x=>x!==next)),pick(shapes.filter(x=>x!==next)),pick(shapes.filter(x=>x!==next))]);p.prompt="Pattern: "+s+"  "+next+"  "+s+"  "+next+"  "+s+"  ?";}
      else if(t.title==="NUMBER COMPARE"){const a=rand(4,20),b=rand(21,40);answer=String(b);opts=shuffle([String(a),String(b),String(a+b),String(b-a)]);p.prompt="Which value is largest: "+a+" + 2, "+b+", "+a+" × 2, or "+(b-a)+"?";answer=String(Math.max(a+2,b,a*2,b-a));opts=shuffle([String(a+2),String(b),String(a*2),String(b-a)]);}
      else {const target=pick(shapes);answer=target;opts=shuffle([target,...shuffle(shapes.filter(x=>x!==target)).slice(0,3)]);p.prompt=t.prompt+" Target: "+target+". Pick the matching symbol.";}
      p.options=opts;p.answer=String(answer);
    }
    if(t.kind==="memory"){p.sequence=Array.from({length:rand(4,6)},()=>rand(1,4));p.options=["1","2","3","4"];p.answer=p.sequence.join("");}
    if(t.kind==="swipe"){p.prompt=t.title==="SCAN BOARDING PASS"?"Slide the boarding pass all the way through the scanner.":"Drag the access card from left to right across the reader.";}
    if(t.kind==="wires"){p.pairs=shuffle(["RED","BLUE","GREEN","YELLOW"]);p.answer=p.pairs.join("|");}
    if(t.kind==="reaction"){p.delay=rand(1600,4200);p.target=rand(250,900);p.answer="tap";}
    if(t.kind==="order"){const values=t.title==="ROUTE TRACE"?shuffle(["N","E","S","W"]).slice(0,4):shuffle([4,9,15,22,31,40]).slice(0,4);p.values=values;p.prompt=t.title==="ROUTE TRACE"?"Tap the compass directions in the displayed route.":t.title==="REWIND TAPES"?"Tap the numbers from largest to smallest.":t.prompt+" Tap the numbers from smallest to largest.";p.answer=(t.title==="ROUTE TRACE"?values:values.slice().sort((a,b)=>t.title==="REWIND TAPES"?b-a:a-b)).join("|");}
    if(t.kind==="count"){const symbol=pick(shapes.slice(0,4)),n=rand(5,12);p.symbol=symbol;p.count=n;p.answer=String(n);}
    return p;
  }

  const api = {
    all: bank,
    get count(){return bank.length;},
    create(t){const payload=makePayload(t);return {...t,...payload,prompt:payload.prompt||t.prompt};},
    shuffled(){return shuffle(bank.filter(task=>task.kind!=="swipe"));}
  };
  window.PassTasks = api;
})();