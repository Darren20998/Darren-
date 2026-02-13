# DVDs Schedule - Time & App Manager

A Progressive Web App (PWA) for managing your daily schedule, tracking app usage limits, and setting reminders. Works completely offline!

## Features

### 📅 Timetable Management
- Create scheduled activities with start/end times
- Select specific days of the week
- Add notes for each activity
- View all scheduled activities

### 📱 App Limit Tracking
- Set daily time limits for apps (in minutes)
- Track current usage vs. limits
- Visual progress bars
- Customizable alert thresholds (50%, 75%, 90%, 100%)
- Automatic warnings when approaching limits
- Manual usage updates

### 🔔 Smart Reminders
- Time-based reminders
- Repeat options: Once, Daily, Weekdays, Weekends
- Enable/disable reminders
- Browser notifications
- Vibration alerts (mobile)

### 📊 Statistics
- Total scheduled activities
- Number of monitored apps
- Active reminders count
- Average app usage

### 💾 Offline Support
- Works completely offline
- All data stored locally
- Export/import functionality
- Service Worker for caching

## Installation

### For Android:

1. **Open in Chrome Browser:**
   - Copy all files to a web server or use a local server
   - Open `dvds-schedule.html` in Chrome on your Android phone

2. **Install as App:**
   - Tap the three dots menu (⋮) in Chrome
   - Select "Install app" or "Add to Home screen"
   - Or tap the install prompt that appears at the top
   - The app will be installed on your home screen

3. **Alternative Method:**
   - In Chrome, tap the menu
   - Go to "Settings" → "Add to Home screen"
   - Name it "DVDs Schedule" and tap "Add"

### For iPhone/iOS:

1. **Open in Safari:**
   - Open `dvds-schedule.html` in Safari browser

2. **Add to Home Screen:**
   - Tap the Share button (square with arrow)
   - Scroll down and tap "Add to Home Screen"
   - Name it "DVDs Schedule"
   - Tap "Add"
   - The app will appear on your home screen

### For Desktop:

1. **Chrome/Edge:**
   - Open the HTML file in Chrome or Edge
   - Click the install icon (➕) in the address bar
   - Or go to Menu → "Install DVDs Schedule"

2. **The app will:**
   - Install as a standalone application
   - Work offline
   - Have its own window

## Local Setup (For Development)

### Option 1: Simple HTTP Server (Python)

```bash
# Navigate to the folder with the files
cd /path/to/dvds-schedule

# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# Then open: http://localhost:8000/dvds-schedule.html
```

### Option 2: Node.js HTTP Server

```bash
# Install http-server globally
npm install -g http-server

# Navigate to the folder
cd /path/to/dvds-schedule

# Run server
http-server -p 8000

# Then open: http://localhost:8000/dvds-schedule.html
```

### Option 3: VS Code Live Server

1. Install "Live Server" extension in VS Code
2. Right-click on `dvds-schedule.html`
3. Select "Open with Live Server"

## Files Included

- `dvds-schedule.html` - Main HTML file
- `app.js` - JavaScript functionality
- `manifest.json` - PWA manifest
- `sw.js` - Service Worker for offline support
- `README.md` - This file

## Usage

### Creating a Schedule:
1. Go to Schedule tab
2. Enter activity name, start/end time
3. Select days of the week
4. Add optional notes
5. Tap "Add Schedule"

### Setting App Limits:
1. Go to Apps tab
2. Enter app name and daily limit
3. Set current usage (if any)
4. Choose alert threshold
5. Tap "Add App"

### Creating Reminders:
1. Go to Alerts tab
2. Enter reminder title and time
3. Choose repeat option
4. Add optional message
5. Tap "Create Reminder"

### Viewing Statistics:
1. Go to Stats tab
2. View your usage statistics
3. Export data for backup
4. Import previous backups

## Data Storage

- All data is stored locally using localStorage
- No internet connection required
- Data persists between sessions
- Export/import functionality for backups

## Browser Compatibility

- ✅ Chrome (Android & Desktop)
- ✅ Safari (iOS & macOS)
- ✅ Edge (Desktop)
- ✅ Firefox (Desktop & Android)
- ✅ Samsung Internet

## Permissions

The app may request:
- **Notifications** - For reminder alerts
- **Vibration** - For alert feedback (mobile)

These are optional and the app works without them.

## Troubleshooting

### App won't install:
- Make sure you're using Chrome, Safari, or Edge
- Try clearing browser cache
- Check if the site is served over HTTPS (required for PWA)

### Notifications not working:
- Grant notification permission when prompted
- Check browser notification settings
- Make sure notifications are enabled for the app

### Data lost:
- Always export your data regularly
- Check if localStorage is enabled in browser
- Avoid clearing browser data

## Privacy

- No data is sent to any server
- Everything stays on your device
- No tracking or analytics
- Export your data anytime

## Credits

Created for personal time management and productivity tracking.

## License

Free to use and modify for personal use.
