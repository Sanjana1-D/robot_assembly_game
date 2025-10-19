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
// Admin Credentials
const ADMIN_USERNAME = "roboxion";
const ADMIN_PASSWORD = "svyasarobo";

// ==============================
// DOM
const adminUsernameInput = document.getElementById('adminUsername');
const adminPasswordInput = document.getElementById('adminPassword');
const adminLoginBtn = document.getElementById('adminLoginBtn');
const dashboardDiv = document.getElementById('dashboard');
const participantCountSpan = document.getElementById('participantCount');
const participantList = document.getElementById('participantList');
const leaderboardList = document.getElementById('leaderboardList');
const clearBtn = document.getElementById('clearLeaderboardBtn');

// ==============================
// Admin Login
adminLoginBtn.addEventListener('click', ()=>{
    const username = adminUsernameInput.value.trim();
    const password = adminPasswordInput.value.trim();

    if(username === ADMIN_USERNAME && password === ADMIN_PASSWORD){
        alert("Login Successful!");
        adminUsernameInput.style.display = 'none';
        adminPasswordInput.style.display = 'none';
        adminLoginBtn.style.display = 'none';
        dashboardDiv.style.display = 'block';
        loadDashboard();
    } else {
        alert("Incorrect Username or Password!");
    }
});

// ==============================
// Load Dashboard
function loadDashboard(){
    database.ref('players').on('value', snapshot=>{
        const players = [];
        participantList.innerHTML = '';
        leaderboardList.innerHTML = '';

        snapshot.forEach(child=>{
            const p = child.val();
            players.push(p);
            const li = document.createElement('li');
            li.textContent = p.name;
            participantList.appendChild(li);
        });

        participantCountSpan.textContent = players.length;

        // Leaderboard sorted by fastest time
        const finishedPlayers = players.filter(p=>p.finished && p.startTime && p.endTime);
        finishedPlayers.sort((a,b)=> (a.endTime - a.startTime) - (b.endTime - b.startTime));
        finishedPlayers.forEach((p,i)=>{
            const li = document.createElement('li');
            li.textContent = `${i+1}. ${p.name}: ${((p.endTime - p.startTime)/1000).toFixed(2)} sec`;
            leaderboardList.appendChild(li);
        });
    });
}

// ==============================
// Clear Leaderboard (Admin Only)
clearBtn.addEventListener('click', ()=>{
    if(confirm("Are you sure you want to clear all records?")){
        database.ref('players').remove().then(()=>{
            participantList.innerHTML = '';
            leaderboardList.innerHTML = '';
            participantCountSpan.textContent = '0';
            alert("Leaderboard cleared successfully!");
        }).catch(err=>console.error(err));
    }
});
