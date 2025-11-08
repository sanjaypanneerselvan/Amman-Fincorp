# Amman Finance Web App

A full-stack web application for managing client loans and daily collections with Excel-based data storage.

## Tech Stack

- **Frontend**: React + Vite + TailwindCSS
- **Backend**: Node.js + Express
- **Database**: Excel files (using xlsx package)
- **Charts**: Recharts
- **PDF**: jsPDF

## Features

- ✅ Login authentication (username: admin, password: 1234)
- ✅ Client management with add/edit capabilities
- ✅ Real-time balance calculation
- ✅ Daily collection tracking
- ✅ Dashboard with visual charts
- ✅ Daily collection report with PDF export
- ✅ Excel-based data storage

## Installation

### Backend Setup

1. Navigate to the server directory:
```bash
cd server
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The server will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the client directory:
```bash
cd client
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3000`

## Usage

1. Start both the backend and frontend servers
2. Open your browser and navigate to `http://localhost:3000`
3. Login with:
   - Username: `admin`
   - Password: `1234`
4. Start managing clients and collections!

## Project Structure

```
amman-finance/
├── server/
│   ├── index.js
│   ├── excelHandler.js
│   ├── package.json
│   ├── clients.xlsx (auto-generated)
│   └── collections.xlsx (auto-generated)
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Home.jsx
│   │   │   └── Reports.jsx
│   │   ├── components/
│   │   │   ├── AddClientModal.jsx
│   │   │   ├── ClientTable.jsx
│   │   │   └── DashboardCharts.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
└── README.md
```

## Notes

- Excel files are automatically created when the server starts
- All data is persisted in Excel files in the `server` directory
- Collections are automatically logged to the daily report
- The app uses a white and blue color scheme throughout

