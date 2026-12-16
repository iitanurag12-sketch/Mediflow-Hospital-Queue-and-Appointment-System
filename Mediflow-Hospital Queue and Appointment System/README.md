# Mediflow — Hospital Queue and Appointment System

A ready-to-run full-stack mini project with a responsive hospital landing page, doctor directory, appointment booking, account registration/login, and digital queue token tracking.

## Requirements
- Node.js 18 or newer
- VS Code (recommended)

## Run in VS Code
1. Extract the ZIP file.
2. Open the extracted `Mediflow-Hospital-Queue-and-Appointment-System` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

   ```bash
   npm start
   ```

5. Open `http://localhost:5000` in your browser.

No `npm install` is required. The backend uses Node.js built-in modules only.

## Demo queue tokens
- `CARD-03`
- `ORTH-01`

## Main features
- Responsive dark navy and teal dashboard inspired by the supplied reference screenshot.
- Search doctors by name, specialty, or department.
- Book appointment and generate a queue token.
- Track token status and estimated waiting time.
- Register and login demo accounts.
- Node.js HTTP backend with JSON-file persistence in `data/db.json`.

## Project structure
```text
Mediflow-Hospital-Queue-and-Appointment-System/
├── data/
│   └── db.json
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── package.json
├── server.js
├── README.md
└── .gitignore
```

## GitHub upload
Create a new repository on GitHub, then run these commands in the VS Code terminal:

```bash
git init
git add .
git commit -m "Initial Mediflow hospital queue and appointment system"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL.

## Important note
This is an academic/demo project. It stores demo user data in a local JSON file and uses plain-text demo passwords; do not use it for real patient information or production healthcare services.
