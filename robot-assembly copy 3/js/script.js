// ==============================
// Firebase Setup
const firebaseConfig = {
    apiKey: "AIzaSyCWLxDuidO-eyta3F0qSmXAxf7mK_-aREE",
    authDomain: "robot-assemble-game.firebaseapp.com",
    databaseURL: "https://robot-assemble-game-default-rtdb.asia-southeast1.firebasedatabase.app/",
    projectId: "robot-assemble-game",
    storageBucket: "robot-assemble-game.firebasestorage.app",
    messagingSenderId: "269824658617",
    appId: "1:269824658617:web:a3cb6d79a6550bc719df68",
};
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// ==============================
// Canvas Setup
const canvas = document.getElementById("robotCanvas");
const ctx = canvas.getContext("2d");
const tapCounterDiv = document.getElementById("tapCounter");
const leaderboardDiv = document.getElementById("leaderboard");
const leaderboardList = document.getElementById("leaderboardList");

// ==============================
// Images
const energyImage = new Image();
energyImage.src = 'images/energy_core.png';
const metalRobotImage = new Image();
metalRobotImage.src = 'images/metal_robot.png';

// ==============================
// Audio
const tapSound = new Audio('audio/tap.mp3');
tapSound.volume = 0.2;

const audioLevelStart = new Audio('audio/level_start.mp3');
const audioCountdown = new Audio('audio/countdown.mp3');
const audioLevelComplete = new Audio('audio/level_complete.mp3');
const audioHello = new Audio('audio/hello_roboxion.mp3');
const audioWelcome = new Audio('audio/welcome_roboxion.mp3');

const bgMusic = new Audio('audio/background_music.mp3');
bgMusic.loop = true;
bgMusic.volume = 0.2;

// ==============================
// Registration
const registrationDiv = document.getElementById('registration');
const registerBtn = document.getElementById('registerBtn');
const playerNameInput = document.getElementById('playerNameInput');

let playerName = "";
let playerId = "";
let startTime = null;
let gameCompleted = false;
let currentTaps = 0;

// ==============================
// Tap Game Setup
const TOTAL_TAPS_NEEDED = 500;
const FRAG_ROWS = 50;
const FRAG_COLS = 20;
let fragments = [];
let revealedFragments = 0;
let particles = [];

metalRobotImage.onload = () => {
    const fragWidth = metalRobotImage.width / FRAG_COLS;
    const fragHeight = metalRobotImage.height / FRAG_ROWS;

    for (let r = 0; r < FRAG_ROWS; r++) {
        for (let c = 0; c < FRAG_COLS; c++) {
            fragments.push({
                x: c * fragWidth,
                y: r * fragHeight,
                width: fragWidth,
                height: fragHeight,
                revealed: false,
                alpha: 0,
                offsetY: Math.random() * 20 - 10
            });
        }
    }
    shuffleArray(fragments);
    resizeCanvas();
};

function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;

    const scaleX = canvas.width / metalRobotImage.width;
    const scaleY = canvas.height / metalRobotImage.height;
    scale = Math.min(scaleX, scaleY);

    offsetX = (canvas.width - metalRobotImage.width * scale) / 2;
    offsetY = (canvas.height - metalRobotImage.height * scale) / 2;
    draw();
}

window.addEventListener('resize', resizeCanvas);

let scale = 1, offsetX = 0, offsetY = 0;

// ==============================
// Registration & Duplicate Check
registerBtn.addEventListener('click', async () => {
    const name = playerNameInput.value.trim();
    if(name === "") { alert("Please enter your name"); return; }

    // Check duplicates
    const snapshot = await database.ref('players').once('value');
    let duplicate = false;
    snapshot.forEach(child => {
        if(child.val().name.toLowerCase() === name.toLowerCase()){
            duplicate = true;
        }
    });
    if(duplicate){ alert("Name already taken. Try another."); return; }

    playerName = name;
    playerId = 'player_' + Date.now();

    await database.ref('players/' + playerId).set({
        name: playerName,
        taps: 0,
        finished: false,
        startTime: null,
        endTime: null
    });

    registrationDiv.style.display = 'none';
    startCountdown(startGame);
});

// ==============================
// Countdown
function startCountdown(callback){
    const countdownDiv = document.getElementById('countdownDisplay');
    countdownDiv.style.display = 'block';
    let count = 3;

    const interval = setInterval(()=>{
        if(count>0){
            countdownDiv.textContent = count;
            audioCountdown.play().catch(()=>{});
            count--;
        } else {
            countdownDiv.textContent = 'GO!';
            audioLevelStart.play().catch(()=>{});
            setTimeout(()=>{
                countdownDiv.style.display = 'none';
                callback();
            }, 1000);
            clearInterval(interval);
        }
    }, 1000);
}

// ==============================
// Start Game
function startGame(){
    startTime = Date.now();
    gameCompleted = false;
    currentTaps = 0;
    revealedFragments = 0;
    fragments.forEach(f => f.revealed = false);
    updateTapCounter();
    draw();
    bgMusic.play().catch(()=>{});

    // Play greeting audio
    if(audioHello){ audioHello.play().catch(() => {}); }
    setTimeout(()=>{ if(audioWelcome) audioWelcome.play().catch(() => {}); }, 1500);
}

// ==============================
// Drawing
function draw() {
    ctx.clearRect(0,0,canvas.width, canvas.height);

    // Energy image
    ctx.drawImage(
        energyImage,
        0, 0, energyImage.width, energyImage.height,
        offsetX, offsetY,
        energyImage.width * scale,
        energyImage.height * scale
    );

    // Robot fragments
    fragments.forEach(f => {
        if(f.revealed){
            ctx.globalAlpha = f.alpha;
            ctx.drawImage(
                metalRobotImage,
                f.x, f.y, f.width, f.height,
                offsetX + f.x*scale,
                offsetY + f.y*scale + f.offsetY,
                f.width*scale,
                f.height*scale
            );
            ctx.globalAlpha = 1;
        }
    });

    // Particles
    particles.forEach(p=>{
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI*2);
        ctx.fill();
        ctx.globalAlpha = 1;
    });
}

// ==============================
// Tap Handling
canvas.addEventListener('click', handleTap);
canvas.addEventListener('touchstart', e => { e.preventDefault(); handleTap(); });

function handleTap(){
    if(gameCompleted) return;
    currentTaps++;
    tapSound.currentTime = 0; tapSound.play();

    if(playerName && playerId){
        database.ref('players/' + playerId + '/taps').set(currentTaps);
    }

    // Reveal fragments
    if(revealedFragments < fragments.length){
        let toReveal = Math.min(2, fragments.length - revealedFragments);
        for(let i=0;i<toReveal;i++){
            const f = fragments[revealedFragments];
            f.revealed = true;
            animateFragment(f);
            revealedFragments++;
        }
    }

    updateTapCounter();

    if(currentTaps >= TOTAL_TAPS_NEEDED && !gameCompleted){
        gameCompleted = true;
        const finishTime = Date.now();
        database.ref('players/' + playerId).update({
            finished: true,
            startTime: startTime,
            endTime: finishTime
        });
        triggerCompletion(finishTime - startTime);
        updateLeaderboard();
    }
}

// ==============================
// Fragment Animation
function animateFragment(fragment){
    const steps = 20;
    let currentStep = 0;
    const initialOffset = fragment.offsetY;

    const interval = setInterval(()=>{
        currentStep++;
        fragment.alpha = currentStep / steps;
        fragment.offsetY = initialOffset*(1-currentStep/steps);
        draw();
        if(currentStep>=steps) clearInterval(interval);
    }, 300/steps);
}

// ==============================
// Completion
function triggerCompletion(duration){
    audioLevelComplete.play();
    startParticleEffect();

    const msgDiv = document.createElement('div');
    msgDiv.innerHTML = `
        <h2 style="color:#FFD700; margin:0;">🎉 Congratulations, ${playerName}! 🎉</h2>
        <p style="color:#87CEEB; margin:5px 0;">You completed the game in ${(duration/1000).toFixed(2)} sec</p>
        <p style="color:#FFA500; margin:5px 0;">Welcome to Roboxion!</p>
    `;
    msgDiv.style.position = 'absolute';
    msgDiv.style.bottom = '10%';
    msgDiv.style.left = '50%';
    msgDiv.style.transform = 'translateX(-50%)';
    msgDiv.style.background = 'rgba(0,0,0,0.8)';
    msgDiv.style.padding = '15px 20px';
    msgDiv.style.borderRadius = '15px';
    msgDiv.style.border = '2px solid #FFD700';
    msgDiv.style.textAlign = 'center';
    msgDiv.style.zIndex = '50';
    document.getElementById('canvasContainer').appendChild(msgDiv);

    setTimeout(()=> msgDiv.remove(), 6000);
}

// ==============================
// Particles
function startParticleEffect(){
    for(let burst=0;burst<3;burst++){
        setTimeout(()=>{
            for(let i=0;i<50;i++){
                const angle = (Math.PI*2*i)/50;
                const speed = Math.random()*3+1;
                particles.push({
                    x:canvas.width/2,
                    y:canvas.height/2,
                    size:Math.random()*4+2,
                    color:`hsl(${Math.random()*60+300},100%,${Math.random()*30+60}%)`,
                    alpha:1,
                    speedX:Math.cos(angle)*speed,
                    speedY:Math.sin(angle)*speed-1,
                    life:1,
                    decay:0.02+Math.random()*0.01
                });
            }
        }, burst*200);
    }
    animateParticles();
}

function animateParticles(){
    particles.forEach(p=>{
        p.x+=p.speedX; p.y+=p.speedY;
        p.speedY+=0.05;
        p.alpha-=p.decay;
        p.life-=p.decay;
    });
    particles = particles.filter(p=>p.alpha>0 && p.life>0);
    if(particles.length>0) requestAnimationFrame(animateParticles);
    draw();
}

// ==============================
// Tap Counter
function updateTapCounter(){
    tapCounterDiv.textContent = `Taps: ${currentTaps}`;
}

// ==============================
// Leaderboard
function updateLeaderboard(){
    database.ref('players').once('value').then(snapshot => {
        const players = [];
        snapshot.forEach(child => {
            const p = child.val();
            if(p.finished && p.startTime && p.endTime){
                players.push({
                    name: p.name || 'Unknown',
                    time: (p.endTime - p.startTime)/1000
                });
            }
        });
        players.sort((a,b)=>a.time-b.time);
        leaderboardList.innerHTML = '';
        players.forEach((p,i)=>{
            const li = document.createElement('li');
            li.textContent = `${i+1}. ${p.name}: ${p.time.toFixed(2)} sec`;
            leaderboardList.appendChild(li);
        });
        leaderboardDiv.style.display = 'block';
    });
}

// ==============================
// Utility
function shuffleArray(a){
    for(let i=a.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [a[i],a[j]] = [a[j],a[i]];
    }
}
