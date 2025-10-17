const qs = s => document.querySelector(s);
const qsa = s => Array.from(document.querySelectorAll(s));

const photos = qsa('.photo');
const reveal = qs('#reveal');
const btn = qs('#surpriseInitial');
const finalMessageEl = qs('#finalMessage');
const bokeh = qs('#bokeh');
const balloons = qsa('.balloon');
const confCanvas = qs('#confetti');
const ctx = confCanvas.getContext('2d');

// -------- Bokeh background --------
function makeBokeh() {
  const colors = ['rgba(255,220,235,0.45)','rgba(255,240,220,0.38)','rgba(210,255,240,0.36)','rgba(220,235,255,0.36)'];
  for(let i=0;i<18;i++){
    const d=document.createElement('div');
    d.className='dot';
    const size=Math.floor(Math.random()*160)+60;
    Object.assign(d.style,{
      width:size+'px',height:size+'px',left:Math.random()*100+'%',top:Math.random()*100+'%',
      background:colors[Math.floor(Math.random()*colors.length)],
      opacity:(0.2+Math.random()*0.7).toFixed(2),
      transform:`translate(-50%,-50%) scale(${0.8+Math.random()*1.2})`,
      animation:`floatB ${20+Math.random()*20}s linear infinite`
    });
    bokeh.appendChild(d);
  }
}
makeBokeh();

// -------- Confetti --------
let pieces=[];
function resizeCanvas(){confCanvas.width=window.innerWidth;confCanvas.height=window.innerHeight;}
window.addEventListener('resize',resizeCanvas); resizeCanvas();

function spawnConfetti(count=200){
  pieces=[]; 
  for(let i=0;i<count;i++){
    pieces.push({
      x:Math.random()*confCanvas.width,
      y:Math.random()*-confCanvas.height,
      r:4+Math.random()*10,
      color:['#FFD1E6','#FFEBC2','#D6FFE6','#DDE9FF'][Math.floor(Math.random()*4)],
      vx:(Math.random()-0.5)*2,
      vy:2+Math.random()*4,
      rot:Math.random()*360,
      vr:(Math.random()-0.5)*10
    });
  }
}
function updateConfetti(){
  ctx.clearRect(0,0,confCanvas.width,confCanvas.height);
  for(const p of pieces){
    p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;
    ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
    ctx.fillStyle=p.color; ctx.fillRect(-p.r/2,-p.r/2,p.r,p.r*1.6); ctx.restore();
    if(p.y>confCanvas.height+20){p.y=-20;p.x=Math.random()*confCanvas.width;}
  }
}
let confettiAnim;
function startConfetti(){spawnConfetti(); if(!confettiAnim) confettiAnim=setInterval(updateConfetti,10);}
// function stopConfetti(){if(confettiAnim){clearInterval(confettiAnim);confettiAnim=null;ctx.clearRect(0,0,confCanvas.width,confCanvas.height);}}

// -------- Balloons --------
function showBalloons(){balloons.forEach((b,i)=>setTimeout(()=>b.classList.add('show'),i*180));}

// -------- Photos --------
let idx=0, revealed=false, showingFinal=false, cycles=0;
function showPhoto(i){photos.forEach((p,pi)=>p.classList.toggle('visible',pi===i));}
function nextPhoto(){
  idx=(idx+1)%photos.length;
  showPhoto(idx);
  if(idx===0){cycles++; if(cycles>=1){showFinalMessage();}}
}
function autoSlideshow(){
  setInterval(()=>{if(revealed&&!showingFinal){nextPhoto();}},4000);
}

// -------- Final Message --------
function showFinalMessage(){
  if(showingFinal) return;
  showingFinal=true;
  finalMessageEl.classList.add('show');
  spawnConfetti(200);
  setTimeout(()=>{finalMessageEl.classList.remove('show');
    showingFinal=false;cycles=0;},6000);
}


// -------- Reveal Flow --------
const audioBirthday = new Audio('img/myinstants.mp3')
const audioBirthdayMusic = new Audio('img/38-Michael-Riepen-Happy-Birthday(chosic.com).mp3')
btn.addEventListener('click',()=>{
  btn.style.opacity=0;
    audioBirthday.play()
    setTimeout(() => {
        audioBirthdayMusic.play()
        audioBirthdayMusic.loop=true
    }, 3000);
  setTimeout(()=>btn.remove(),500);
  setTimeout(()=>{reveal.classList.add('show')
    showBalloons();
    startConfetti();
    startStack(); 
     ;revealed=true;},600);
  showBalloons();
  startConfetti();
  showPhoto(0);
  autoSlideshow();
//   setTimeout(stopConfetti,8000);
});

function updateStack() {
  photos.forEach((p, i) => {
    p.classList.remove('visible','behind1','behind2','behind3');
    const pos = (i - idx + photos.length) % photos.length;
    if(pos===0) p.classList.add('visible');
    else if(pos===1) p.classList.add('behind1');
    else if(pos===2) p.classList.add('behind2');
    else if(pos===3) p.classList.add('behind3');
  });
}

function nextPhoto() {
  idx = (idx+1) % photos.length;
  updateStack();
  if(idx===0) { cycles++; if(cycles>=1){ showFinalMessage(); } }
}

// auto slideshow every 2s
function autoSlideshow() {
  setInterval(() => { if(revealed && !showingFinal) nextPhoto(); }, 2000);
}

// Initialize first stack
updateStack();
let currentIdx = 0;

function initStack() {
  photos.forEach((p,i)=>p.setAttribute('data-index',i));
}

// throw top card
function nextCard() {
  if(currentIdx >= photos.length) {
    showFinalMessage();
    return;
  }
  const topCard = photos[currentIdx];
  topCard.classList.add('throw');

  // shift the stack: decrease data-index for remaining cards
  for(let i=currentIdx+1;i<photos.length;i++){
    let p = photos[i];
    let idx = parseInt(p.getAttribute('data-index'));
    p.setAttribute('data-index', idx-1);
  }

  currentIdx++;
}

// final message
function showFinalMessage(){
  finalMessageEl.classList.add('show');
}

// auto throw every 2s
function startStack() {
  revealed = true;
  initStack();

  const interval = setInterval(() => {
    // Stop once all cards thrown
    if (currentIdx >= photos.length) {
      clearInterval(interval);
      playFinalVideo(); // ✅ Now this runs after all photos done
    } else {
      nextCard();
    }
  }, 2000);
}

function nextCard() {
  const topCard = photos[currentIdx];
  topCard.classList.add('throw');

  // Move remaining cards “up” in stack
  for (let i = currentIdx + 1; i < photos.length; i++) {
    let p = photos[i];
    let idx = parseInt(p.getAttribute('data-index'));
    p.setAttribute('data-index', idx - 1);
  }

  currentIdx++;
}

function playFinalVideo() {
  const video = document.getElementById('birthdayVideo');
  video.classList.add('show');
  video.currentTime = 0;        

  // play sound off to avoid block
  const playPromise = video.play();
  if (playPromise !== undefined) {
    playPromise.then(() => {
      console.log('Video playing 🎬');
    }).catch(() => {
      console.warn('Autoplay blocked. Waiting for user gesture.');
      document.body.addEventListener('click', () => video.play(), { once: true });
    });
  }

  video.onended = () => {
    video.classList.remove('show');
    showFinalMessage();
    audioBirthdayMusic.play()

      photos.forEach((p, i) => {
    p.classList.remove('throw');
    p.setAttribute('data-index', i);
  });
  currentIdx = 0;
    startStack()
  };
}




