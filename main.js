import { app, BrowserWindow, ipcMain, screen, Tray, Menu, nativeImage } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { execFile } from 'child_process';
import util from 'util';

const execFileAsync = util.promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow;
let tray = null;

// Enable Autostart on Boot
if (process.env.NODE_ENV === 'production') {
    app.setLoginItemSettings({
        openAtLogin: true,
        path: app.getPath('exe')
    });
}

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 380,
        height: 650,
        x: undefined,
        y: undefined,
        frame: false,
        transparent: true,
        alwaysOnTop: true,
        skipTaskbar: true,
        // Removed resizable: false so Windows allows setSize to shrink the window
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            preload: path.join(__dirname, 'preload.cjs')
        }
    });

    if (process.env.NODE_ENV !== 'production') {
        mainWindow.loadURL('http://localhost:5173');
    } else {
        mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));
    }

    // Hide instead of close to stay in background
    mainWindow.on('close', (event) => {
        if (!app.isQuiting) {
            event.preventDefault();
            mainWindow.hide();
        }
        return false;
    });
}

app.whenReady().then(() => {
    createWindow();

    // Create System Tray Icon
    const iconBase64 = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAYAAADED76LAAAAOElEQVR42mP8z8AARGD8D8QgwMTAwIAmBBXEhMHAwIjOhwkwhcEUMGEywBQxYVJMTBgV41KMSzEAANq1CQGz/Y9cAAAAAElFTkSuQmCC";
    tray = new Tray(nativeImage.createFromDataURL(iconBase64));
    
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Show Widget', click: () => mainWindow.show() },
        { type: 'separator' },
        { label: 'Quit', click: () => {
            app.isQuiting = true;
            app.quit();
        }}
    ]);
    tray.setToolTip('WSL Project Launcher');
    tray.setContextMenu(contextMenu);
    tray.on('click', () => {
        if (mainWindow.isVisible()) {
            mainWindow.hide();
        } else {
            mainWindow.show();
        }
    });

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
});

// IPC Handlers for WSL
ipcMain.handle('fetch-projects-data', async () => {
    try {
        const script = `for d in /home/user/Projects/*/; do if [ -d "$d" ]; then proj=$(basename "$d"); type="unknown"; if [ -f "$d/.ddev/config.yaml" ]; then type=$(grep "^type:" "$d/.ddev/config.yaml" | cut -d " " -f 2 | tr -d "\\r" | tr -d "\\n"); fi; echo "$proj|$type"; fi; done`;
        const { stdout } = await execFileAsync('wsl', ['-e', 'bash', '-c', script]);
        const lines = stdout.trim().split('\n');
        return lines.filter(l => l.includes('|')).map(l => {
            const [name, type] = l.split('|');
            return { name, type: type || 'unknown' };
        });
    } catch (error) {
        return [];
    }
});

ipcMain.handle('fetch-active-containers', async () => {
    try {
        const { stdout } = await execFileAsync('wsl', ['-e', 'docker', 'ps', '--format', '{{.Names}}']);
        return stdout.trim().split('\n');
    } catch (e) {
        return [];
    }
});

ipcMain.handle('fetch-ddev-details', async (event, projectName) => {
    try {
        const { stdout } = await execFileAsync('wsl', ['-e', 'bash', '-c', `cd /home/user/Projects/${projectName} && ddev status -j`]);
        const status = JSON.parse(stdout);
        const info = status.raw || {};
        const primaryUrl = info.primary_url || 'Unknown URL';
        const phpVersion = (info.php_version) ? info.php_version : 'N/A';
        
        let dbInfo = 'Unknown DB';
        if (info.database_type) {
            dbInfo = `${info.database_type} ${info.database_version || ''}`;
        }
        
        const dbPort = (info.dbinfo && info.dbinfo.published_port) ? info.dbinfo.published_port : 'N/A';
        
        return {
            url: primaryUrl,
            php: phpVersion,
            db: dbInfo,
            port: dbPort
        };
    } catch (error) {
        return { url: 'Offline', php: '-', db: '-', port: '-' };
    }
});

ipcMain.handle('launch-project', async (event, projectName, ide) => {
    try {
        await execFileAsync('wsl', ['-e', 'bash', '-c', `cd /home/user/Projects/${projectName} && ${ide} .`]);
        return true;
    } catch (error) {
        return false;
    }
});

let previousBounds;
ipcMain.handle('resize-window', (event, isCollapsed) => {
    if (!mainWindow) return;
    const display = screen.getPrimaryDisplay();
    const { width, height } = display.workAreaSize;

    if (isCollapsed) {
        previousBounds = mainWindow.getBounds();
        mainWindow.setSize(30, 150, true);
        mainWindow.setPosition(width - 30, Math.floor((height - 150) / 2), true);
    } else {
        const currentBounds = mainWindow.getBounds();
        if (previousBounds) {
            const newY = currentBounds.y + Math.floor(currentBounds.height / 2) - Math.floor(previousBounds.height / 2);
            mainWindow.setBounds({
                x: previousBounds.x,
                y: newY > 0 ? newY : 0,
                width: previousBounds.width,
                height: previousBounds.height
            }, true);
        } else {
            mainWindow.setSize(380, 650, true);
            mainWindow.center();
        }
    }
});
