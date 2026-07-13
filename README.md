# WSL Project Launcher Widget

A beautiful, hyper-fast, enterprise-grade desktop widget for Windows that seamlessly bridges your Windows desktop with your WSL (Windows Subsystem for Linux) web development environments. Built specifically for developers using DDEV, Antigravity, and OpenCode.

## Features

- **Instant Docker Sync:** Bypasses slow CLI checks and instantly queries your WSL Docker daemon to display real-time DDEV container statuses.
- **DDEV Framework Recognition:** Automatically parses your `.ddev/config.yaml` to display custom minimalist SVG icons for Drupal, Laravel, and WordPress projects.
- **Deep Insights:** Click on any project to gracefully slide open an accordion revealing your local URLs, PHP versions, database engine, and published ports.
- **Premium Glassmorphism UI:** Built with React and Tailwind CSS, featuring translucent backdrop blurs, fluid micro-interactions, and a sleek dark-mode aesthetic.
- **Edge-Screen Bookmark Mode:** Don't want it taking up space? Click the hide button and the widget teleports to the right edge of your screen, shrinking into a tiny 30px-wide transparent sticky bookmark. Drag it up or down to place it perfectly on your screen.
- **Native OS Integration:** Operates silently in the Windows System Tray and supports Autostart on boot. 
- **Editor Launching:** Instantly launch your WSL projects in Antigravity, OpenCode, Cursor, Zed, Vim, Nano, or Nvim with a single click.

## Tech Stack

- **Frontend:** React, Vite, Tailwind CSS, Lucide React
- **Backend:** Electron (IPC bridging Windows to WSL bash)
- **Environment:** Windows 11 + WSL2

## Installation

1. Clone this repository to your Windows filesystem (e.g. `C:\Users\User\Projects\wsl-widget`).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```

## How It Works

The Electron `main.js` backend uses `child_process.execFile` to securely inject bash scripts directly into the `wsl` executable, bypassing the Windows `cmd.exe` parser entirely. This allows for hyper-fast bulk fetching of Docker states and deep parsing of DDEV YAML files natively on the Linux side, while rendering a beautiful Windows-native transparent window.
