# GPFIRE v3.0 — Windows 64-bit Installer & iPhone Setup Guide

## Option A: Build `GPFIRE_v3.0_Setup.exe` Directly on Windows 10/11 (64-bit)

1. Extract `GPFIRE_v3.0_Windows_x64_Package.zip` to a folder (for example `C:\GPFIRE_Build`).
2. Make sure you have installed:
   - **Python 3.10+ (64-bit)** — check "Add Python to PATH" during install.
   - **Inno Setup 6** (optional for portable `.exe`, required for `GPFIRE_v3.0_Setup.exe`) — `winget install JRSoftware.InnoSetup`
3. Double-click **`packaging\BUILD_WINDOWS_EXE.bat`**.
4. Outputs generated:
   - **Direct Installer:** `dist_installer\GPFIRE_v3.0_Setup.exe` (x64, Start Menu + optional Desktop shortcut, preserves `green_pen_projects.db` & `uploads/` across upgrades and uninstalls).
   - **Standalone Portable EXE:** `backend\dist\GPFIRE.exe` (launches local API and opens your default browser automatically at `http://127.0.0.1:8050`).

## Option B: Build `GPFIRE_v3.0_Setup.exe` in the Cloud (Zero Local Install)

1. Push/upload this extracted folder to a GitHub repository.
2. Open **Actions → Build Windows 64-bit Installer (.exe) → Run workflow**.
3. Wait ~2–3 minutes for GitHub's `windows-latest` runner to compile both files.
4. Download **`GPFIRE_v3.0_Setup.exe`** directly from the workflow **Artifacts** section.

## Using GPFIRE v3.0 on iPhone / iPad

GPFIRE v3.0 is a full **Progressive Web App (PWA)** with iOS home-screen icon, standalone full-screen launch, and offline asset caching:

1. Open the hosted GPFIRE URL in **Safari** on your iPhone.
2. Tap the **Share** button (square with arrow pointing up).
3. Scroll down and tap **Add to Home Screen**.
4. Tap **Add**. GPFIRE now launches directly from your iPhone home screen like a native app.

> **Note:** For syncing projects across iPhone and desktop, use the hosted web URL. Standalone `GPFIRE.exe` stores data locally in `green_pen_projects.db` on your Windows PC.
