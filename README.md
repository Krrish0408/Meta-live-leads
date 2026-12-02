# LiveLeads – Real-Time Meta Lead Ads Integration

LiveLeads is a working Proof of Concept (PoC) that demonstrates real-time integration between Meta Lead Ads and a React Native mobile application.

Whenever a user submits a lead through a Meta Lead Ad form, the application automatically receives and displays the lead without requiring any manual refresh or interaction with the mobile device.

The integration is tested using the Meta Lead Ads Testing Tool without running paid advertisements.

## Key Features

- Real-time lead reception using Socket.IO.
- Automatic updates to the mobile application's leads list.
- Meta Lead Ads webhook integration.
- Lead details retrieval using the Meta Graph API.
- Secure webhook signature verification using HMAC SHA-256.
- API key-based REST API and Socket.IO authentication.
- Duplicate lead prevention.
- Live connection status indicator.
- Initial lead retrieval through a REST API.
- Environment-based credential configuration.

## Technology Stack

| Component | Technology |
|---|---|
| Mobile Application | React Native, Expo |
| Backend | Node.js, Express.js |
| Real-Time Communication | Socket.IO |
| External Integration | Meta Graph API |
| Webhook Tunneling | ngrok |
| Authentication | API Key |
| Webhook Security | HMAC SHA-256 |
| Data Storage | In-memory storage |
| API Testing | Postman |
| Version Control | Git and GitHub |

## System Architecture

```text
Meta Lead Ads Testing Tool
            |
            | Lead submission
            v
       Meta Webhook
            |
            | HTTPS request via ngrok
            v
   Node.js / Express Server
            |
            | Webhook signature validation
            v
       Meta Graph API
            |
            | Retrieve lead details
            v
   Process and Store Lead
            |
            | Socket.IO newLead event
            v
   React Native Application
            |
            v
    Real-Time UI Update
```

### How It Works

1. A test lead is submitted using the Meta Lead Ads Testing Tool.
2. Meta sends a webhook notification to the backend through the public ngrok URL.
3. The backend validates the webhook signature to verify the authenticity of the request.
4. The lead generation ID is extracted from the webhook payload.
5. The backend uses the Meta Graph API to retrieve the submitted lead details.
6. The lead is processed and checked for duplicate entries.
7. The backend stores the lead in memory and broadcasts a `newLead` event using Socket.IO.
8. The React Native application receives the event and updates its leads list automatically.

No manual refresh or device interaction is required.

## Project Structure

```text
Meta-live-leads/
│
├── frontend/
│   ├── assets/
│   ├── App.js
│   ├── app.json
│   ├── index.js
│   ├── package.json
│   ├── .env.example
│   └── .gitignore
│
├── postman/
├── .postman/
├── server.js
├── socket-practice.js
├── test-client.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## Prerequisites

Before running the project, make sure the following tools and services are available:

- Node.js and npm
- Git
- ngrok
- Expo Go or a compatible mobile simulator
- Meta Developer account
- Meta Developer application
- Facebook Page with a lead form
- Valid Meta Page Access Token with the required permissions

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Krrish0408/Meta-live-leads.git
cd Meta-live-leads
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Backend Environment Variables

Create a `.env` file using the provided template:

```bash
cp .env.example .env
```

Update the following variables with your own configuration:

```env
PORT=3000
META_APP_SECRET=your_meta_app_secret
META_PAGE_ACCESS_TOKEN=your_page_access_token
META_VERIFY_TOKEN=your_webhook_verify_token
META_GRAPH_API_VERSION=your_graph_api_version
CLIENT_API_KEY=your_client_api_key
```

A client API key can be generated using:

```bash
openssl rand -hex 32
```

### Backend Environment Variables

| Variable | Description |
|---|---|
| `PORT` | Port on which the backend server runs |
| `META_APP_SECRET` | Secret used to validate incoming Meta webhook signatures |
| `META_PAGE_ACCESS_TOKEN` | Access token used to retrieve lead details from the Graph API |
| `META_VERIFY_TOKEN` | Token used during Meta webhook verification |
| `META_GRAPH_API_VERSION` | Meta Graph API version used by the backend |
| `CLIENT_API_KEY` | Shared key used for REST API and Socket.IO authentication |

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
```

### 5. Configure Frontend Environment Variables

```bash
cp .env.example .env
```

Update the frontend `.env` file:

```env
EXPO_PUBLIC_CLIENT_API_KEY=your_client_api_key
```

The frontend client API key must match the `CLIENT_API_KEY` configured in the backend.

Update the backend URL in `frontend/App.js` to point to your active backend endpoint or ngrok HTTPS URL.

Do not place Meta access tokens or the Meta App Secret in the frontend environment file.

## Running the Application

The project requires three running terminal sessions.

### Terminal 1 — Backend Server

From the project root directory:

```bash
npm start
```

For development with automatic server restarts:

```bash
npm run dev
```

The backend runs at:

```text
http://localhost:3000
```

### Terminal 2 — ngrok Tunnel

```bash
ngrok http 3000
```

Copy the generated public HTTPS URL.

This URL allows Meta to send webhook notifications to the locally running backend.

### Terminal 3 — React Native Application

From the frontend directory:

```bash
cd frontend
npx expo start --clear
```

Open the application by scanning the QR code using Expo Go or launching a compatible simulator.

Ensure that the application displays the live connection status before testing lead submissions.

## Meta Webhook Configuration

1. Open the Meta Developer Dashboard.
2. Select the configured Meta application.
3. Navigate to the Webhooks configuration.
4. Configure the webhook for the Page object.
5. Set the callback URL to:

```text
https://your-ngrok-domain/webhook
```

6. Enter the same verification token configured as `META_VERIFY_TOKEN` in the backend.
7. Complete webhook verification.
8. Subscribe to the `leadgen` webhook field.
9. Ensure that the relevant Facebook Page is subscribed to the application and that the required permissions are configured.

If the public ngrok URL changes, update the webhook callback URL and the frontend backend URL accordingly.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Basic server availability endpoint |
| GET | `/leads` | Retrieve stored leads |
| GET | `/webhook` | Meta webhook verification |
| POST | `/webhook` | Receive Meta lead generation notifications |

### Retrieve Leads

```http
GET /leads
x-api-key: YOUR_CLIENT_API_KEY
```

The endpoint returns the leads currently stored by the backend.

### Webhook Verification

The webhook verification endpoint validates the verification token and returns the challenge provided by Meta when the request is valid.

### Webhook Notifications

The POST webhook endpoint validates incoming request signatures, processes lead generation notifications, retrieves lead details from the Meta Graph API and broadcasts new leads to connected clients.

## Real-Time Communication

Socket.IO establishes a persistent connection between the backend and the React Native application.

The mobile application authenticates the connection using the configured client API key.

| Event | Purpose |
|---|---|
| `connect` | Detect successful server connection |
| `disconnect` | Detect connection loss |
| `connect_error` | Handle connection or authentication errors |
| `newLead` | Receive newly submitted leads |

The application initially retrieves available leads through the REST API. Subsequent lead submissions are delivered through Socket.IO, allowing the UI to update without polling or manual refresh.

## Security

The following security measures are implemented within the scope of this Proof of Concept:

- Sensitive backend credentials are managed using environment variables.
- Actual `.env` files are excluded from version control.
- Incoming Meta webhook signatures are validated using HMAC SHA-256.
- Signature comparison uses a timing-safe comparison.
- The leads retrieval endpoint requires API key authentication.
- Socket.IO connections require API key authentication.
- Graph API requests include timeout and error handling.
- Duplicate lead entries are filtered.

The frontend API key is intended for demonstration-level access control. Expo public environment variables are accessible within the client application bundle and should not be treated as production secrets.

## Testing the Integration

The application can be tested without running real Meta advertisements.

1. Start the backend server.
2. Start the ngrok tunnel.
3. Open the React Native application.
4. Confirm that the application is connected to the backend.
5. Open the Meta Lead Ads Testing Tool:

   https://developers.facebook.com/tools/lead-ads-testing/

6. Select the configured Facebook Page and lead form.
7. Create a test lead.
8. Observe the new lead appearing automatically in the mobile application.

The mobile application should remain open throughout the demonstration without any manual refresh or interaction.

To generate another test lead using the same form, delete the previous test lead from the Meta Testing Tool and create a new one.

## Assumptions and Limitations

- The application is designed as a Proof of Concept rather than a production-ready CRM system.
- Lead data is stored in memory instead of a persistent database.
- Stored leads are lost when the backend server restarts.
- A valid Meta Page Access Token and the necessary application permissions are required.
- The backend must be publicly accessible through an active HTTPS endpoint.
- The demonstration uses ngrok for exposing the local backend.
- The mobile application must have an active backend connection to receive real-time events.
- A shared client API key is used for demonstration purposes rather than individual user authentication.
- Test leads are generated using the Meta Lead Ads Testing Tool without paid advertisements.
- No persistent lead deletion synchronization is implemented.
- Production deployment, persistent storage, advanced authentication and automated retry mechanisms are outside the current PoC scope.

## Future Improvements

For a production implementation, the following improvements could be considered:

- Persistent database integration using PostgreSQL or MongoDB.
- User-based authentication and authorization.
- Reliable webhook processing using message queues.
- Automatic reconnection and missed-event recovery.
- Automated integration testing.
- Cloud deployment and monitoring.

## Demonstration

- **Working Application Demo:** Loom link to be added.
- **Code and Architecture Walkthrough:** Loom link to be added.

## Project Objective

The primary objective of LiveLeads is to demonstrate that a Meta Lead Ad submission can be received, processed and displayed in an already-open React Native application in real time, without requiring any manual action on the mobile device.

## Author

**Krrish Jain**

GitHub: https://github.com/Krrish0408

---

Built as a technical assignment to demonstrate real-time event-driven communication, webhook integration, backend development and mobile application integration.