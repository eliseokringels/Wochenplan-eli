/**
 * SilverE HordanG Janson5 - Master Script
 * Eliseo's Weg zum Fachinformatiker & persönlichem Wachstum
 */

// 1. Datenstruktur & Mantras
const defaultData = [
    { id: "mo", tag: "Montag", chakra: "Wurzel", mantra: "Ich bin sicher, geerdet und bereit.", aufgaben: [] },
    { id: "di", tag: "Dienstag", chakra: "Sakral", mantra: "Meine Kreativität fließt ungehindert.", aufgaben: [] },
    { id: "mi", tag: "Mittwoch", chakra: "Solarplexus", mantra: "Ich besitze die Kraft für meine Ziele.", aufgaben: [] },
    { id: "do", tag: "Donnerstag", chakra: "Herz", mantra: "Ich arbeite mit Freude und Mitgefühl.", aufgaben: [] },
    { id: "fr", tag: "Freitag", chakra: "Hals", mantra: "Ich kommuniziere klar und wahrhaftig.", aufgaben: [] },
    { id: "sa", tag: "Samstag", chakra: "Drittes Auge", mantra: "Ich vertraue meiner inneren Führung.", aufgaben: [] },
    { id: "so", tag: "Sonntag", chakra: "Krone", mantra: "Ich bin eins mit meinem Ziel.", aufgaben: [] }
];

let scheduleData = JSON.parse(localStorage.getItem('silvere-chakra-plan')) || defaultData;

const storage = {
    get: (key, fallback = "") => localStorage.getItem(key) || fallback,
    set: (key, val) => localStorage.setItem(key, val)
};

/**
 * Kern-Funktion: App zeichnen
 */
function renderApp() {
    const list = document.getElementById('main-list');
    if (!list) return;
    
    const now = new Date();
    const todayName = now.toLocaleDateString('de-DE', { weekday: 'long' });
    
    // Header & Countdown
    let appHTML = `
        <div class="progress-container"><div class="progress-fill" id="pb-fill"></div></div>
        <div id="countdown-timer" style="text-align:center; font-size:0.8rem; color:white; margin-bottom:20px; letter-spacing:2px; font-family:'Cinzel', serif;"></div>
    `;

    // Karten rendern
    appHTML += scheduleData.map(day => createDayCard(day, todayName)).join('');
    list.innerHTML = appHTML;
    
    // Veredeltes Datum oben links
    const formattedDate = now.toLocaleDateString('de-DE', { 
        day: '2-digit', month: 'long', year: 'numeric' 
    }).toUpperCase().split('. ').join(' . ');
    document.getElementById('current-date').innerText = formattedDate;
    
    updateProgress();
    startCountdown();
}

/**
 * Einzelne Tageskarte erstellen
 */
function createDayCard(day, todayName) {
    const isToday = day.tag === todayName;
    const isCollapsed = storage.get(`collapsed-${day.id}`, !isToday) === "true";
    const tasksHTML = day.aufgaben.map((task, i) => createTaskItem(day.id, task, i)).join('');
    const energyVal = storage.get(`energy-${day.id}`, 4);

    return `
        <div class="card ${isToday ? 'card-active' : ''}" id="card-${day.id}">
            <div class="tag-header" onclick="toggleDay('${day.id}')">
                <div class="header-info">
                    <h3>${day.tag}</h3>
                    <div class="fokus-tag">${day.chakra} Chakra</div>
                </div>
                <span class="arrow">${isCollapsed ? '▼' : '▲'}</span>
            </div>
            
            <div class="card-content" id="content-${day.id}" style="display: ${isCollapsed ? 'none' : 'block'}">
                <ul class="exercise-list">${tasksHTML || '<li class="rest-day">Stille & Fokus...</li>'}</ul>
                
                <button class="btn-add-exercise" onclick="addTask('${day.id}')">+ Neue Energie (Aufgabe)</button>
                
                <a href="https://eliseokringels.github.io/eli-sportplan/" target="_blank" class="btn-sport-link">
                    Körper-Chakra stärken (Sport)
                </a>
                
                <div style="margin-top:20px; border-top: 1px solid rgba(255,255,255,0.05); padding-top:10px;">
                    <label style="font-size:0.6rem; text-transform:uppercase; color:rgba(255,255,255,0.4)">Tages-Energie:</label>
                    <input type="range" min="1" max="7" value="${energyVal}" 
                           style="width:100%; accent-color:var(--c-${day.id})" 
                           onchange="storage.set('energy-${day.id}', this.value)">
                </div>
            </div>
        </div>
    `;
}

/**
 * Aufgaben-Logik
 */
function createTaskItem(dayId, task, index) {
    const taskId = `${dayId}-${index}`;
    const isDone = storage.get(`${taskId}-done`) === "true";
    return `
        <li class="exercise-item ${isDone ? 'is-done' : ''}">
            <input type="checkbox" ${isDone ? 'checked' : ''} onchange="completeTask('${dayId}', '${index}')">
            <input type="time" class="weight-input" value="${task.zeit || '08:00'}" onchange="updateTaskTime('${dayId}', ${index}, this.value)">
            <input type="text" class="exercise-name" value="${task.text}" onchange="updateTaskText('${dayId}', ${index}, this.value)">
            <button onclick="deleteTask('${dayId}', ${index})" style="background:none; border:none; cursor:pointer; opacity:0.3;">🗑️</button>
        </li>
    `;
}

function completeTask(dayId, index) {
    const taskId = `${dayId}-${index}`;
    const isDone = storage.get(`${taskId}-done`) === "true";
    storage.set(`${taskId}-done`, !isDone);
    if (!isDone) showMantra(scheduleData.find(d => d.id === dayId).mantra);
    renderApp();
}

/**
 * Spezielle Features: Fokus & Mantras
 */
function toggleFokus() {
    document.body.classList.toggle('fokus-aktiv');
    const btn = document.querySelector('.fokus-toggle');
    if (document.body.classList.contains('fokus-aktiv')) {
        btn.innerText = "✨";
        showMantra("Fokus aktiviert. Nur das Jetzt zählt.");
    } else {
        btn.innerText = "👁️";
    }
}

function showMantra(text) {
    const msg = document.createElement('div');
    msg.style.cssText = `position:fixed; top:50%; left:50%; transform:translate(-50%,-50%); background:rgba(5,5,5,0.95); color:white; padding:30px; border-radius:20px; z-index:3000; text-align:center; font-family:'Cinzel', serif; border:1px solid rgba(255,255,255,0.2); backdrop-filter:blur(15px); width:80%; transition: opacity 0.5s;`;
    msg.innerText = text;
    document.body.appendChild(msg);
    setTimeout(() => { msg.style.opacity = "0"; setTimeout(() => msg.remove(), 500); }, 2000);
}

function startCountdown() {
    const target = new Date("2026-05-26T00:00:00");
    const diff = target - new Date();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const el = document.getElementById('countdown-timer');
    if(el) el.innerText = days > 0 ? `NOCH ${days} TAGE BIS ZUM ABSCHLUSS 🚀` : "ZIEL ERREICHT! 🎓";
}

// Hilfs- & Speicherfunktionen
function updateTaskText(dayId, idx, val) { scheduleData.find(d => d.id === dayId).aufgaben[idx].text = val; save(); }
function updateTaskTime(dayId, idx, val) { scheduleData.find(d => d.id === dayId).aufgaben[idx].zeit = val; save(); }
function addTask(dayId) { scheduleData.find(d => d.id === dayId).aufgaben.push({zeit: "09:00", text: "Neue Aufgabe"}); save(); renderApp(); }
function deleteTask(dayId, idx) { scheduleData.find(d => d.id === dayId).aufgaben.splice(idx, 1); save(); renderApp(); }
function toggleDay(id) { storage.set(`collapsed-${id}`, !(storage.get(`collapsed-${id}`) === "true")); renderApp(); }
function save() { localStorage.setItem('silvere-chakra-plan', JSON.stringify(scheduleData)); }
function updateProgress() {
    const checks = document.querySelectorAll('input[type="checkbox"]');
    const done = document.querySelectorAll('input[type="checkbox"]:checked');
    const fill = document.getElementById('pb-fill');
    if(fill && checks.length > 0) fill.style.width = (done.length / checks.length * 100) + "%";
}

window.onload = renderApp;