// Data storage
let schedules = JSON.parse(localStorage.getItem('schedules')) || [];
let appLimits = JSON.parse(localStorage.getItem('appLimits')) || [];
let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
let selectedDays = [];
let deferredPrompt;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    renderSchedules();
    renderApps();
    renderReminders();
    updateStats();
    initDaySelector();
    checkReminders();
    checkOfflineStatus();
    
    // Check reminders every minute
    setInterval(checkReminders, 60000);
    
    // Check offline status
    window.addEventListener('online', checkOfflineStatus);
    window.addEventListener('offline', checkOfflineStatus);
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
});

// PWA Installation
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById('installPrompt').classList.add('show');
});

document.getElementById('installButton').addEventListener('click', async () => {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        if (outcome === 'accepted') {
            document.getElementById('installPrompt').classList.remove('show');
        }
        deferredPrompt = null;
    }
});

// Register Service Worker
if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(() => {
        console.log('Service Worker registered');
    }).catch(err => {
        console.log('Service Worker registration failed:', err);
    });
}

// Tab switching
function switchTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    
    // Update active states
    const tabs = document.querySelectorAll('.tab-btn');
    const navItems = document.querySelectorAll('.nav-item');
    const tabNames = ['timetable', 'apps', 'reminders', 'stats'];
    const index = tabNames.indexOf(tabName);
    
    if (tabs[index]) tabs[index].classList.add('active');
    if (navItems[index]) navItems[index].classList.add('active');
}

// Day selector
function initDaySelector() {
    document.querySelectorAll('.day-chip').forEach(chip => {
        chip.addEventListener('click', function() {
            this.classList.toggle('selected');
            const day = this.dataset.day;
            
            if (selectedDays.includes(day)) {
                selectedDays = selectedDays.filter(d => d !== day);
            } else {
                selectedDays.push(day);
            }
        });
    });
}

// Schedule Form
document.getElementById('scheduleForm').addEventListener('submit', function(e) {
    e.preventDefault();
    
    if (selectedDays.length === 0) {
        showNotification('Please select at least one day', 'warning');
        return;
    }

    const schedule = {
        id: Date.now(),
        name: document.getElementById('activityName').value,
        startTime: document.getElementById('startTime').value,
        endTime: document.getElementById('endTime').value,
        days: [...selectedDays],
        notes: document.getElementById('activityNotes').value
    };

    schedules.push(schedule);
    localStorage.setItem('schedules', JSON.stringify(schedules));
    
    renderSchedules();
    updateStats();
    this.reset();
    
    // Reset day selection
    document.querySelectorAll('.day-chip').forEach(chip => {
        chip.classList.remove('selected');
    });
    selectedDays = [];
    
    showNotification('Schedule added!', 'success');
});

// App Limit Form
document.getElementById('appLimitForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const appLimit = {
        id: Date.now(),
        name: document.getElementById('appName').value,
        dailyLimit: parseInt(document.getElementById('dailyLimit').value),
        currentUsage: parseInt(document.getElementById('currentUsage').value),
        alertThreshold: parseInt(document.getElementById('alertThreshold').value)
    };

    appLimits.push(appLimit);
    localStorage.setItem('appLimits', JSON.stringify(appLimits));
    
    renderApps();
    updateStats();
    this.reset();
    
    showNotification('App limit added!', 'success');
});

// Reminder Form
document.getElementById('reminderForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const reminder = {
        id: Date.now(),
        title: document.getElementById('reminderTitle').value,
        time: document.getElementById('reminderTime').value,
        repeat: document.getElementById('reminderRepeat').value,
        message: document.getElementById('reminderMessage').value,
        enabled: true
    };

    reminders.push(reminder);
    localStorage.setItem('reminders', JSON.stringify(reminders));
    
    renderReminders();
    updateStats();
    this.reset();
    
    showNotification('Reminder created!', 'success');
});

// Render functions
function renderSchedules() {
    const container = document.getElementById('scheduleItems');
    
    if (schedules.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No schedules yet. Add your first activity!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = schedules.map(schedule => `
        <div class="schedule-item">
            <div class="item-info">
                <h3>${schedule.name}</h3>
                <p>⏰ ${schedule.startTime} - ${schedule.endTime}</p>
                <p>📅 ${schedule.days.join(', ')}</p>
                ${schedule.notes ? `<p>📝 ${schedule.notes}</p>` : ''}
            </div>
            <div class="item-actions">
                <button class="btn btn-danger" onclick="deleteSchedule(${schedule.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

function renderApps() {
    const container = document.getElementById('appItems');
    
    if (appLimits.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No app limits set yet!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = appLimits.map(app => {
        const percentage = Math.min((app.currentUsage / app.dailyLimit) * 100, 100);
        const isOverLimit = percentage >= 100;
        const isNearLimit = percentage >= app.alertThreshold;
        
        return `
            <div class="app-item">
                <div class="item-info">
                    <h3>${app.name}</h3>
                    <p>Limit: ${app.dailyLimit} min | Used: ${app.currentUsage} min (${percentage.toFixed(0)}%)</p>
                    <div class="usage-bar">
                        <div class="usage-fill" style="width: ${percentage}%"></div>
                    </div>
                    ${isOverLimit ? '<p style="color: #F44336; font-weight: 600; margin-top: 5px;">⚠️ Limit exceeded!</p>' : ''}
                    ${isNearLimit && !isOverLimit ? '<p style="color: #FFC107; font-weight: 600; margin-top: 5px;">⚡ Approaching limit</p>' : ''}
                </div>
                <div class="item-actions">
                    <button class="btn" onclick="updateAppUsage(${app.id})" style="font-size: 13px; padding: 8px 12px;">Update</button>
                    <button class="btn btn-danger" onclick="deleteApp(${app.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function renderReminders() {
    const container = document.getElementById('reminderItems');
    
    if (reminders.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>No reminders yet!</p>
            </div>
        `;
        return;
    }

    container.innerHTML = reminders.map(reminder => `
        <div class="reminder-item">
            <div class="item-info">
                <h3>${reminder.title}</h3>
                <p>⏰ ${reminder.time}</p>
                <p>🔁 ${reminder.repeat.charAt(0).toUpperCase() + reminder.repeat.slice(1)}</p>
                ${reminder.message ? `<p>💬 ${reminder.message}</p>` : ''}
            </div>
            <div class="item-actions">
                <button class="btn ${reminder.enabled ? 'btn-secondary' : ''}" onclick="toggleReminder(${reminder.id})" style="font-size: 13px; padding: 8px 12px;">
                    ${reminder.enabled ? 'Disable' : 'Enable'}
                </button>
                <button class="btn btn-danger" onclick="deleteReminder(${reminder.id})">Delete</button>
            </div>
        </div>
    `).join('');
}

// Delete functions
function deleteSchedule(id) {
    if (confirm('Delete this schedule?')) {
        schedules = schedules.filter(s => s.id !== id);
        localStorage.setItem('schedules', JSON.stringify(schedules));
        renderSchedules();
        updateStats();
        showNotification('Schedule deleted', 'success');
    }
}

function deleteApp(id) {
    if (confirm('Delete this app limit?')) {
        appLimits = appLimits.filter(a => a.id !== id);
        localStorage.setItem('appLimits', JSON.stringify(appLimits));
        renderApps();
        updateStats();
        showNotification('App limit deleted', 'success');
    }
}

function deleteReminder(id) {
    if (confirm('Delete this reminder?')) {
        reminders = reminders.filter(r => r.id !== id);
        localStorage.setItem('reminders', JSON.stringify(reminders));
        renderReminders();
        updateStats();
        showNotification('Reminder deleted', 'success');
    }
}

// Update app usage
function updateAppUsage(id) {
    const newUsage = prompt('Enter current usage (minutes):');
    if (newUsage !== null && !isNaN(newUsage)) {
        const app = appLimits.find(a => a.id === id);
        if (app) {
            app.currentUsage = parseInt(newUsage);
            localStorage.setItem('appLimits', JSON.stringify(appLimits));
            renderApps();
            updateStats();
            showNotification('Usage updated!', 'success');
        }
    }
}

// Toggle reminder
function toggleReminder(id) {
    const reminder = reminders.find(r => r.id === id);
    if (reminder) {
        reminder.enabled = !reminder.enabled;
        localStorage.setItem('reminders', JSON.stringify(reminders));
        renderReminders();
        showNotification(`Reminder ${reminder.enabled ? 'enabled' : 'disabled'}`, 'success');
    }
}

// Check reminders
function checkReminders() {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const currentDay = now.getDay();
    
    reminders.forEach(reminder => {
        if (!reminder.enabled) return;
        
        if (reminder.time === currentTime) {
            let shouldAlert = false;
            
            switch (reminder.repeat) {
                case 'once':
                    shouldAlert = true;
                    reminder.enabled = false;
                    break;
                case 'daily':
                    shouldAlert = true;
                    break;
                case 'weekdays':
                    shouldAlert = currentDay >= 1 && currentDay <= 5;
                    break;
                case 'weekends':
                    shouldAlert = currentDay === 0 || currentDay === 6;
                    break;
            }
            
            if (shouldAlert) {
                showNotification(`${reminder.title}\n${reminder.message}`, 'warning');
                
                if ('Notification' in window && Notification.permission === 'granted') {
                    new Notification(reminder.title, {
                        body: reminder.message,
                        icon: '/icon-192.png',
                        badge: '/icon-192.png'
                    });
                }
                
                // Vibrate if available
                if ('vibrate' in navigator) {
                    navigator.vibrate([200, 100, 200]);
                }
            }
        }
    });
    
    localStorage.setItem('reminders', JSON.stringify(reminders));
}

// Update statistics
function updateStats() {
    document.getElementById('totalSchedules').textContent = schedules.length;
    document.getElementById('totalApps').textContent = appLimits.length;
    document.getElementById('totalReminders').textContent = reminders.filter(r => r.enabled).length;
    
    if (appLimits.length > 0) {
        const avgUsage = appLimits.reduce((sum, app) => sum + app.currentUsage, 0) / appLimits.length;
        document.getElementById('avgAppUsage').textContent = Math.round(avgUsage);
    } else {
        document.getElementById('avgAppUsage').textContent = '0';
    }
}

// Notification
function showNotification(message, type = 'success') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type} show`;
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Export/Import
function exportData() {
    const data = {
        schedules,
        appLimits,
        reminders,
        exportDate: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dvds-schedule-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    showNotification('Data exported!', 'success');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            
            if (confirm('This will replace all data. Continue?')) {
                schedules = data.schedules || [];
                appLimits = data.appLimits || [];
                reminders = data.reminders || [];
                
                localStorage.setItem('schedules', JSON.stringify(schedules));
                localStorage.setItem('appLimits', JSON.stringify(appLimits));
                localStorage.setItem('reminders', JSON.stringify(reminders));
                
                renderSchedules();
                renderApps();
                renderReminders();
                updateStats();
                
                showNotification('Data imported!', 'success');
            }
        } catch (error) {
            showNotification('Error importing data', 'danger');
        }
    };
    reader.readAsText(file);
}

// Check offline status
function checkOfflineStatus() {
    const indicator = document.getElementById('offlineIndicator');
    if (!navigator.onLine) {
        indicator.classList.add('show');
    } else {
        indicator.classList.remove('show');
    }
}
