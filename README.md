# QTrip Dynamic

QTrip Dynamic is a travel and adventure discovery website. Visitors can browse destinations, explore available adventures, view adventure details, and submit reservations.

## Live Demo

- **Frontend:** https://qtrip-frontend-01si.onrender.com/
- **Backend API:** https://qtrip-backend-tool.onrender.com/cities

## Features

- Browse travel destinations
- Explore adventures by city
- View adventure details
- Filter and discover activities
- Submit adventure reservations
- View reservation information
- Responsive interface for different screen sizes

## Tech Stack

| Area | Technologies |
|---|---|
| Frontend | HTML, CSS, JavaScript, Bootstrap |
| Backend | Node.js, Express.js |
| Data storage | LowDB with a JSON file |
| API | REST |
| Deployment | Render |

## Project Structure

```text
QTripDynamic/
├── backend/
│   ├── db.json
│   ├── random_data.js
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── conf/
│   ├── css/
│   ├── modules/
│   ├── pages/
│   └── index.html
├── .gitignore
└── README.md
```

## Run Locally

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/QTripDynamic.git
cd QTripDynamic
```

### 2. Start the backend

```bash
cd backend
npm install
npm start
```

The backend server listens on port `8082`.

### 3. Configure the frontend API endpoint

The frontend API endpoint is configured in `frontend/conf/index.js`. The supplied project currently points to the deployed backend:

```js
const config = {
  backendEndpoint: "https://qtrip-backend-tool.onrender.com"
};
```

To use your local backend, change the endpoint to:

```js
const config = {
  backendEndpoint: "http://localhost:8082"
};
```

### 4. Start the frontend

Serve the `frontend` directory using a local static web server, such as the VS Code Live Server extension. Open `frontend/index.html` through that server.

## Notes

- The backend uses a local JSON file (`backend/db.json`) through LowDB for data storage.
- The frontend currently uses the deployed backend URL by default.
- This repository is an educational portfolio project. Retain appropriate attribution and publish or redistribute institute-provided or third-party materials only where you have permission.

## Author

**Smriti Kumari**

Software Engineer | Full-Stack Developer

- GitHub: https://github.com/123-smriti
