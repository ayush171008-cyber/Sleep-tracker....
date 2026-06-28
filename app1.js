/**
• SleepTracker Core Application Engine
• Pure Vanilla Object-Oriented State Controller
*/

class SleepTrackerApp {
constructor() {
this.db = null;
this.currentView = 'dashboard';
this.chartInstances = {};
this.lastDeletedRecord = null;
this.appState = {
targetDuration: 8,
timeFormat: '24',
theme: 'dark'
};

// Initialize Native Processing Pipeline
this.initIndexedDB().then(() => {
this.loadSettings();
this.registerServiceWorker();
this.bindUIEvents();
this.routeView(this.currentView);
});
}

// Modern Asynchronous Promise Wrap for client-side Storage
initIndexedDB() {
return new Promise((resolve, reject) => {
const request = indexedDB.open('SleepTrackerDB', 2);
request.onupgradeneeded = (e) => {
const db = e.target.result;
if (!db.objectStoreNames.contains('logs')) {
db.createObjectStore('logs', { keyPath: 'id', autoIncrement: true });
}
};
request.onsuccess = (e) => {
this.db = e.target.result;
resolve();
};
request.onerror = () => reject('Database initialization failed.');
});
}

bindUIEvents() {
// App Core View Matrix Routing Routing
document.querySelectorAll('.nav-links li').forEach(link => {
link.addEventListener('click', (e) => {
document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
const item = e.currentTarget;
item.classList.add('active');
this.routeView(item.dataset.target);
});
});

// Form Slider Dynamic Binding Listeners
document.getElementById('log-quality').addEventListener('input', (e) => {
document.getElementById('quality-val').innerText = ${e.target.value}/10; }); document.getElementById('log-energy').addEventListener('input', (e) =&gt; { document.getElementById('energy-val').innerText = ``${e.target.value}/10;
});

// Save Operations Hook
document.getElementById('sleep-form').addEventListener('submit', (e) => this.handleFormSubmit(e));
document.getElementById('cancel-btn').addEventListener('click', () => this.resetForm());

// Reactive Live Queries filtering Engine
document.getElementById('search-input').addEventListener('input', () => this.renderHistoryPage());
document.getElementById('sort-filter').addEventListener('change', () => this.renderHistoryPage());

// Timeline Filter Switchers inside Graphs Component
document.querySelectorAll('.time-btn').forEach(btn => {
btn.addEventListener('click', (e) => {
document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
e.target.classList.add('active');
this.buildAnalyticsCharts(parseInt(e.target.dataset.days));
});
});

// Settings Dynamic Mutation Hooks
document.getElementById('set-theme').addEventListener('change', (e) => {
this.appState.theme = e.target.value;
document.documentElement.setAttribute('data-theme', e.target.value);
this.saveSettings();
});
document.getElementById('set-clock').addEventListener('change', (e) => {
this.appState.timeFormat = e.target.value;
this.saveSettings();
this.refreshActiveView();
});
document.getElementById('set-target-hours').addEventListener('change', (e) => {
this.appState.targetDuration = parseFloat(e.target.value) || 8;
this.saveSettings();
this.refreshActiveView();
});

// Import & Export Operational Buttons
document.getElementById('btn-export-json').addEventListener('click', () => this.exportDataJSON());
document.getElementById('btn-export-csv').addEventListener('click', () => this.exportDataCSV());
document.getElementById('btn-import-file').addEventListener('change', (e) => this.importDataJSON(e));
document.getElementById('btn-reset-data').addEventListener('click', () => this.wipeApplicationStorage());
document.getElementById('toast-undo-btn').addEventListener('click', () => this.executeUndoAction());

// Mobile Sidebar Toggle
document.getElementById('menu-toggle').addEventListener('click', () => {
document.querySelector('.sidebar').classList.toggle('collapsed');
});
}

async routeView(viewID) {
this.currentView = viewID;
document.querySelectorAll('.app-section').forEach(s => s.classList.remove('active-section'));
document.getElementById(viewID).classList.add('active-section');

// Dynamic Workspace Title Setter
const titles = { dashboard: 'Dashboard Metrics', log: 'Log Sleep Session', history: 'Sleep Log Database', analytics: 'Deep Telemetry Analytics', goals: 'Milestone Progress Tracker', settings: 'Global Application Engines' };
document.getElementById('page-title').innerText = titles[viewID] || 'SleepTracker';

// Lazy Evaluation Matrix Initialization per Tab
const data = await this.getAllLogs();
this.updateGlobalStreakBadge(data);

if (viewID === 'dashboard') this.renderDashboard(data);
if (viewID === 'history') this.renderHistoryPage(data);
if (viewID === 'analytics') this.buildAnalyticsCharts(7, data);
if (viewID === 'goals') this.renderGoalsPage(data);
}

refreshActiveView() {
this.routeView(this.currentView);
}

/* Core Metrics Engine (Pure Mathematics Logic Architecture) */
getAllLogs() {
return new Promise((resolve) => {
const tx = this.db.transaction('logs', 'readonly');
const store = tx.objectStore('logs');
const request = store.getAll();
request.onsuccess = () => resolve(request.result.sort((a,b) => new Date(b.date) - new Date(a.date)));
});
}

calculateDuration(bedtime, waketime) {
let [bH, bM] = bedtime.split(':').map(Number);
let [wH, wM] = waketime.split(':').map(Number);
let bedDate = new Date(2020, 0, 1, bH, bM);
let wakeDate = new Date(2020, 0, 1, wH, wM);
if (wakeDate <= bedDate) wakeDate.setDate(wakeDate.getDate() + 1);
return ((wakeDate - bedDate) / 1000 / 60 / 60);
}

calculateSleepScore(log) {
const duration = this.calculateDuration(log.bedtime, log.waketime);
const ratio = Math.min(duration / this.appState.targetDuration, 1);
const durationScore = ratio * 50;
const qualityScore = (parseInt(log.quality) / 10) * 40;
const energyScore = (parseInt(log.energy) / 10) * 10;
return Math.round(durationScore + qualityScore + energyScore);
}

calculateStreaks(logs) {
if (!logs.length) return { current: 0, longest: 0 };
let sorted = [...logs].map(l => l.date).filter((v, i, a) => a.indexOf(v) === i).sort((a,b) => new Date(b) - new Date(a));

let currentStreak = 0;
let longestStreak = 0;
let tempStreak = 0;
let today = new Date().toISOString().split('T')[0];
let yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

if (sorted[0] === today || sorted[0] === yesterday) {
currentStreak = 1;
for(let i=0; i<sorted.length-1; i++) {
let diff = (new Date(sorted[i]) - new Date(sorted[i+1])) / 86400000;
if(diff === 1) currentStreak++;
else if(diff > 1) break;
}
}

for(let i=0; i<sorted.length; i++) {
if(i === 0 || (new Date(sorted[i-1]) - new Date(sorted[i])) / 86400000 === 1) {
tempStreak++;
} else if ((new Date(sorted[i-1]) - new Date(sorted[i])) / 86400000 > 1) {
if(tempStreak > longestStreak) longestStreak = tempStreak;
tempStreak = 1;
}
}
if(tempStreak > longestStreak) longestStreak = tempStreak;
return { current: currentStreak, longest: longestStreak };
}

/* Rendering Pipeline Engines */
renderDashboard(data) {
const todayStr = new Date().toISOString().split('T')[0];
const lastNight = data[0]; // Sorted descending

if (lastNight) {
const dur = this.calculateDuration(lastNight.bedtime, lastNight.waketime);
document.getElementById('dash-today-duration').innerText = ${dur.toFixed(1)} hrs; document.getElementById('dash-today-times').innerText =Bedtime: ${lastNight.bedtime} | Wake: ${lastNight.waketime}; document.getElementById('dash-today-score').innerText =Sleep Score: ${this.calculateSleepScore(lastNight)}/100;
} else {
document.getElementById('dash-today-duration').innerText = --;
}

// Averages Computations
if (data.length) {
const totalHrs = data.reduce((acc, log) => acc + this.calculateDuration(log.bedtime, log.waketime), 0);
const avg = totalHrs / data.length;
document.getElementById('dash-weekly-avg').innerText = ${avg.toFixed(1)} hrs; document.getElementById('mini-monthly-avg').innerText = ``${avg.toFixed(1)} hrs;
document.getElementById('dash-weekly-progress').style.width = ${Math.min((avg / this.appState.targetDuration) * 100, 100)}%`;

const debt = (this.appState.targetDuration * data.length) - totalHrs;
document.getElementById('dash-sleep-debt').innerText = ``${debt > 0 ? debt.toFixed(1) : 0} hrs`;

const avgQual = data.reduce((acc, log) => acc + parseInt(log.quality), 0) / data.length;
document.getElementById('mini-avg-quality').innerText = ${avgQual.toFixed(1)}/10`;
}
this.generateInsights(data);
}

generateInsights(data) {
const el = document.getElementById('dashboard-insights');
if (!data.length) {
el.innerHTML = <p class="subtext"&gt;Add sleep sessions to generate smart predictive analysis.&lt;/p>;
return;
}
let html = '';
const lastNight = data[0];
const dur = this.calculateDuration(lastNight.bedtime, lastNight.waketime);

if (dur < this.appState.targetDuration) {
html += <p class="subtext danger-text"&gt;⚠️ Rest deprivation detected last night (${dur.toFixed(1)}h vs target ${this.appState.targetDuration}h). Priority optimization recommended.&lt;/p>;
} else {
html += <p class="subtext" style="color:var(--accent)"&gt;🚀 Target sleep parameters successfully reached. Excellent circadian balance.&lt;/p>;
}

const qualities = data.map(d => parseInt(d.quality));
const avgQ = qualities.reduce((a,b)=>a+b,0)/data.length;
if(avgQ < 6) {
html += <p class="subtext"&gt;📉 Sleep architecture quality trends lower. Minimize latency triggers (blue light, evening snacks) 2h prior to bedtime.&lt;/p>;
}
el.innerHTML = html;
}

async renderHistoryPage(providedData) {
const data = providedData || await this.getAllLogs();
const search = document.getElementById('search-input').value.toLowerCase();
const sort = document.getElementById('sort-filter').value;
const container = document.getElementById('history-container');
container.innerHTML = '';

let processed = data.filter(log => (log.notes || '').toLowerCase().includes(search) || (log.mood || '').includes(search));

if (sort === 'oldest') processed.sort((a,b) => new Date(a.date) - new Date(b.date));
if (sort === 'highest-quality') processed.sort((a,b) => b.quality - a.quality);
if (sort === 'longest') processed.sort((a,b) => this.calculateDuration(b.bedtime, b.waketime) - this.calculateDuration(a.bedtime, a.waketime));

processed.forEach(log => {
const hours = this.calculateDuration(log.bedtime, log.waketime).toFixed(1);
const card = document.createElement('div');
card.className = 'card glass log-card';
card.innerHTML = &lt;div&gt; &lt;h4&gt;${log.date} <span class="subtext">({log.bedtime} - {log.quality}/10 | Mood: {log.notes ? <p class="subtext" style="margin-top:0.5rem; italic"&gt;"${log.notes}"</p>: ''} &lt;/div&gt; &lt;div class="card-actions"&gt; &lt;button class="action-icon-btn edit-btn" data-id="${log.id}"><span class="material-symbols-rounded">edit</span></button>
<button class="action-icon-btn del-btn" data-id="${log.id}"&gt;&lt;span class="material-symbols-rounded"&gt;delete&lt;/span&gt;&lt;/button&gt; &lt;/div&gt;;

card.querySelector('.edit-btn').addEventListener('click', () => this.editRecord(log));
card.querySelector('.del-btn').addEventListener('click', () => this.deleteRecord(log.id));
container.appendChild(card);
});
}

buildAnalyticsCharts(daysFilter, providedData) {
this.getAllLogs().then(data => {
const dataset = data.slice(0, daysFilter).reverse();
const labels = dataset.map(d => d.date);
const durations = dataset.map(d => this.calculateDuration(d.bedtime, d.waketime));
const qualities = dataset.map(d => parseInt(d.quality));
const energies = dataset.map(d => parseInt(d.energy));

if (this.chartInstances.duration) this.chartInstances.duration.destroy();
if (this.chartInstances.quality) this.chartInstances.quality.destroy();

// Native Chart 1 Context Injection
this.chartInstances.duration = new Chart(document.getElementById('durationChart').getContext('2d'), {
type: 'line',
data: {
labels,
datasets: [{ label: 'Hours Slept', data: durations, borderColor: '#6366f1', tension: 0.3, fill: true, backgroundColor: 'rgba(99, 102, 241, 0.05)' }]
},
options: { responsive: true, scales: { y: { grid: { color: 'rgba(255,255,255,0.05)' } } } }
});

// Native Chart 2 Context Injection
this.chartInstances.quality = new Chart(document.getElementById('qualityChart').getContext('2d'), {
type: 'bar',
data: {
labels,
datasets: [
{ label: 'Quality', data: qualities, backgroundColor: '#22c55e' },
{ label: 'Energy', data: energies, backgroundColor: '#a855f7' }
 ]
},
options: { responsive: true }
});

this.buildMicroHeatmap(data);
});
}

buildMicroHeatmap(data) {
const container = document.getElementById('heatmap');
container.innerHTML = '';
// Pull latest 30 dates mapping to custom color maps
const latest = data.slice(0, 30).reverse();
latest.forEach(log => {
const hr = this.calculateDuration(log.bedtime, log.waketime);
const cell = document.createElement('div');
cell.className = 'heatmap-cell';
cell.title = ``${log.date}: ${hr.toFixed(1)}h;

let color = 'rgba(255,255,255,0.1)';
if (hr < 5) color = 'var(--danger)';
else if (hr < 7) color = '#f97316';
else if (hr < 9) color = 'var(--accent)';
else color = '#3b82f6';

cell.style.backgroundColor = color;
container.appendChild(cell);
});
}

renderGoalsPage(data) {
const streaks = this.calculateStreaks(data);
const target = this.appState.targetDuration;
const metadataAchieved = data.filter(log => this.calculateDuration(log.bedtime, log.waketime) >= target).length;

const percent = data.length ? Math.round((metadataAchieved / data.length) * 100) : 0;
document.getElementById('goal-percentage').innerText = ``${percent}%`;

const circle = document.getElementById('goal-progress-ring');
const radius = circle.r.baseVal.value;
const circumference = radius * 2 * Math.PI;
circle.style.strokeDasharray = ${circumference} ${circumference};
circle.style.strokeDashoffset = circumference - (percent / 100) * circumference;

document.getElementById('goal-summary-text').innerText = Target Met on ${metadataAchieved} of ${data.length} Tracked Sessions.;

// Render Achievement Framework Engine
const badges = [
{ id: '1', title: 'First Nap', desc: 'Log your initial session', check: (d) => d.length >= 1 },
{ id: '2', title: 'Consistency', desc: 'Reach a 7-day streak', check: () => streaks.longest >= 7 },
{ id: '3', title: 'Sleep Sage', desc: 'Achieve perfect score metric', check: (d) => d.some(l => this.calculateSleepScore(l) >= 95) }
 ];

const badgeBox = document.getElementById('badge-container');
badgeBox.innerHTML = '';
badges.forEach(b => {
const pass = b.check(data);
badgeBox.innerHTML += &lt;div class="badge-item ${pass ? 'unlocked' : ''}">
<span class="material-symbols-rounded" style="font-size:2.5rem; color:${pass ? 'var(--primary)': 'grey'}"&gt;workspace_premium&lt;/span&gt; &lt;h4&gt;${b.title}</h4>
<p class="subtext" style="font-size:0.75rem">${b.desc}&lt;/p&gt; &lt;/div&gt;;
});
}

updateGlobalStreakBadge(data) {
const streaks = this.calculateStreaks(data);
document.getElementById('streak-count-top').innerText = ${streaks.current} Active Days`;
}

/* CRUD Operations Controllers */
handleFormSubmit(e) {
e.preventDefault();
const id = document.getElementById('entry-id').value;
const logData = {
date: document.getElementById('log-date').value,
bedtime: document.getElementById('log-bedtime').value,
waketime: document.getElementById('log-waketime').value,
quality: document.getElementById('log-quality').value,
energy: document.getElementById('log-energy').value,
mood: document.getElementById('log-mood').value,
notes: document.getElementById('log-notes').value
};

if (id) logData.id = parseInt(id);

const tx = this.db.transaction('logs', 'readwrite');
const store = tx.objectStore('logs');
store.put(logData);

tx.oncomplete = () => {
this.showToast('Log instance updated successfully.');
this.resetForm();
this.routeView('dashboard');
};
}

editRecord(log) {
document.getElementById('entry-id').value = log.id;
document.getElementById('log-date').value = log.date;
document.getElementById('log-bedtime').value = log.bedtime;
document.getElementById('log-waketime').value = log.waketime;
document.getElementById('log-quality').value = log.quality;
document.getElementById('quality-val').innerText = ``${log.quality}/10; document.getElementById('log-energy').value = log.energy; document.getElementById('energy-val').innerText =${log.energy}/10;
document.getElementById('log-mood').value = log.mood;
document.getElementById('log-notes').value = log.notes || '';

document.getElementById('save-btn').innerText = 'Update Record';
document.getElementById('cancel-btn').style.display = 'inline-flex';
this.currentView = 'log';
document.querySelectorAll('.app-section').forEach(s => s.classList.remove('active-section'));
document.getElementById('log').classList.add('active-section');
}

deleteRecord(id) {
const tx = this.db.transaction('logs', 'readwrite');
const store = tx.objectStore('logs');

store.get(id).onsuccess = (e) => {
this.lastDeletedRecord = e.target.result;
store.delete(id);
tx.oncomplete = () => {
this.showToast('Record deleted.', true);
this.refreshActiveView();
};
};
}

executeUndoAction() {
if (!this.lastDeletedRecord) return;
delete this.lastDeletedRecord.id; // Allow re-indexing safely
const tx = this.db.transaction('logs', 'readwrite');
tx.objectStore('logs').put(this.lastDeletedRecord);
tx.oncomplete = () => {
this.lastDeletedRecord = null;
this.showToast('Action reversed safely.');
this.refreshActiveView();
};
}

resetForm() {
document.getElementById('entry-id').value = '';
document.getElementById('sleep-form').reset();
document.getElementById('save-btn').innerText = 'Save Entry';
document.getElementById('cancel-btn').style.display = 'none';
}

/* Notification Engine UI Orchestrator */
showToast(msg, allowUndo = false) {
const toast = document.getElementById('toast-notification');
document.getElementById('toast-message').innerText = msg;
const undoBtn = document.getElementById('toast-undo-btn');
undoBtn.style.display = allowUndo ? 'inline-block' : 'none';

toast.classList.remove('toast-hidden');
setTimeout(() => toast.classList.add('toast-hidden'), 4500);
}

/* Backup Systems Configuration Pipeline */
loadSettings() {
const local = localStorage.getItem('SleepTracker_Settings');
if (local) {
this.appState = JSON.parse(local);
document.documentElement.setAttribute('data-theme', this.appState.theme);
document.getElementById('set-theme').value = this.appState.theme;
document.getElementById('set-clock').value = this.appState.timeFormat;
document.getElementById('set-target-hours').value = this.appState.targetDuration;
}
}

saveSettings() {
localStorage.setItem('SleepTracker_Settings', JSON.stringify(this.appState));
}

async exportDataJSON() {
const data = await this.getAllLogs();
const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = sleeptracker_export_${Date.now()}.json`;
a.click();
}

async exportDataCSV() {
const data = await this.getAllLogs();
let csv = 'Id,Date,Bedtime,WakeTime,Quality,Energy,Mood\n';
data.forEach(l => {
csv += ${l.id},${l.date},${l.bedtime},${l.waketime},${l.quality},${l.energy},"${l.mood}"\n; }); const blob = new Blob([csv], { type: 'text/csv' }); const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download =sleeptracker_${Date.now()}.csv;
a.click();
}

importDataJSON(e) {
const reader = new FileReader();
reader.onload = (event) => {
try {
const parsed = JSON.parse(event.target.result);
const tx = this.db.transaction('logs', 'readwrite');
const store = tx.objectStore('logs');
parsed.forEach(item => {
delete item.id; // Regenerate auto indices cleanly
store.put(item);
});
tx.oncomplete = () => {
this.showToast('Data parsed and restored safely.');
this.refreshActiveView();
};
} catch (err) {
alert('Invalid backup file schema.');
}
};
reader.readAsText(e.target.files[0]);
}

wipeApplicationStorage() {
if(confirm('Are you absolutely sure? This will remove all local historical logs.')) {
const tx = this.db.transaction('logs', 'readwrite');
tx.objectStore('logs').clear();
tx.oncomplete = () => {
localStorage.clear();
window.location.reload();
};
}
}

registerServiceWorker() {
if ('serviceWorker' in navigator) {
navigator.serviceWorker.register('sw.js').catch(err => console.log("Offline pipeline offline structural hold: ", err));
}
}
}

// Instantiate App Sandbox Execution Container
window.addEventListener('DOMContentLoaded', () => {
window.SleepTracker = new SleepTrackerApp();
});