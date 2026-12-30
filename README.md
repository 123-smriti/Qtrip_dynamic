# QTrip

QTrip is a travel discovery and adventure reservation web app built with vanilla JavaScript, HTML, CSS and an Express/LowDB API.

## Features

- Search destinations, categories and listed experiences with live suggestions.
- Browse the full catalog or a destination and combine destination, category, duration and price filters.
- Sort by listed price and carry discovery selections through to experience details.
- Review experience details, gallery images, global availability and per-person pricing.
- Review a booking summary before submitting a reservation to the backend.
- See an explicit empty state for ratings, reviews and other details that the catalog does not provide.
- Responsive layouts for desktop, tablet and mobile.

Experience names, descriptions, prices, durations, categories and availability are rendered from the existing API data. Ratings, reviews, login, newsletter sign-up, contact details and social accounts are not provided by the current backend and are not represented as working QTrip features.

## Run locally

1. Install the backend dependencies from `backend` and start the API with `npm start`. The API listens on port `8082` by default.
2. Serve the `frontend` directory from a local static HTTP server. Open its `index.html` through that server; ES modules generally do not run from a `file:` URL.
3. To use a local API, set `backendEndpoint` in `frontend/src/config/index.js` to the local API URL. The current setting points to the deployed QTrip API.

## Existing routes

- `frontend/index.html` — destination discovery and featured adventures.
- `frontend/pages/adventures/` — searchable adventure catalog; optional `city`, `category`, `q`, `duration`, `minPrice`, `maxPrice` and `sort` query parameters.
- `frontend/pages/adventures/?city=<city-id>` — adventures filtered to a destination.
- `frontend/pages/adventures/detail/?adventure=<adventure-id>` — adventure details and reservation form.
- `frontend/pages/adventures/booking/?adventure=<adventure-id>&date=<YYYY-MM-DD>&person=<count>` — booking review and reservation submission.
- `frontend/pages/adventures/reservations/` — reservations returned by the API.

The backend is an Express API backed by `backend/db.json`. Its routes handle destination and adventure reads and reservation creation. The booking review page submits only after the customer confirms; its success state is shown only after the API accepts the reservation. Availability is global per experience in the current backend, not date-specific inventory. The frontend does not add authentication, payment processing, ratings, reviews, or locally invented booking confirmations.

## Project structure

```
backend/
  server.js          starts the server
  data/db.json       LowDB data
  src/app.js         Express setup
  src/routes/        cities, adventures, reservations
  src/db.js          database connection
frontend/
  index.html
  pages/             HTML pages
  src/pages/         one script per page
  src/components/    header and footer
  src/config/        API URL
  src/utils/         helpers
  styles/            CSS
  assets/            images
```
