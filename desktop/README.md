# PHSS desktop app (Windows)

A small Electron app that opens the live site (https://phss-school.in/app/) in its own window.
It adds no data of its own: Library and Staff Records work exactly as in the browser, and every website update appears
in the app automatically.

## Build the Windows folder

1. Download the Windows Electron runtime (`electron-v33.4.11-win32-x64.zip`) from
   https://github.com/electron/electron/releases and unzip it into a folder called `PHSS-Desktop`.
2. Copy `main.js`, `package.json`, `offline.html` and `icon.png` from this folder into `PHSS-Desktop/resources/app/`.
3. Delete `PHSS-Desktop/resources/default_app.asar` and rename `electron.exe` to `PHSS.exe`.
4. Zip the folder. Users extract it and double-click `PHSS.exe`.

To try it on a computer with Node installed: `npm install electron@33` then `npx electron .` in this folder.
Set `PHSS_START_URL` to test against another address.
