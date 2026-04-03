# AI-Powered Support Ticket Triage System

This is a minimal, fast, and bug-free full-stack application that analyzes support tickets using predefined keywords without external AI APIs.

## Tech Stack
- **Backend:** Node.js, Express, in-memory array storage.
- **Frontend:** React (Vite), Tailwind CSS.

## Setup Instructions

### Using Docker (Recommended)
1. Ensure Docker and Docker Compose are installed.
2. Run the following command from the root directory:
   ```sh
   docker-compose up --build
   ```
3. Open your browser and navigate to `http://localhost:5173`.
4. The backend API is available at `http://localhost:3001`.

### Manual Setup
**Backend:**
1. Navigate to the `backend` directory: `cd backend`
2. Install dependencies: `npm install`
3. Start the server: `node index.js` (runs on port 3001)

**Frontend:**
1. Navigate to the `frontend` directory: `cd frontend`
2. Install dependencies: `npm install`
3. Start the dev server: `npm run dev` (runs on port 5173)

## Design Decisions
- **Apple-like UI:** The frontend adheres to an Apple-inspired aesthetic. It features a predominantly white background with light gray sections, soft shadows, rounded corners, subtle transitions, and clean typography utilizing the system font stack. The primary accent color is a soft blue.
- **In-memory Storage:** The backend utilizes an in-memory array (`tickets = []`) for simplicity and rapid prototyping, keeping the solution minimal and dependency-free.
- **Keyword Matching:** The triage system categorizes tickets based on a predefined set of keywords and priorities, ensuring predictable and fast execution without the overhead of external NLP APIs.

## Custom Rule Explanation
**Mandatory Rule:** Any ticket containing the word "refund" is automatically categorized under **Billing** and receives a minimum priority of **P1** (unless already classified as P0). This rule guarantees that refund requests are handled with high importance.

## Limitations
- **Data Persistence:** Because the system uses in-memory storage, all ticket data is lost when the backend server restarts.
- **Basic Analysis Logic:** The keyword matching is rudimentary and cannot understand context, synonyms, or complex sentences.

## Improvements
- **Database Integration:** Replace the in-memory array with a proper database (e.g., PostgreSQL, MongoDB) for persistent storage.
- **Advanced NLP:** Integrate a real NLP model or an external AI API (like OpenAI) for more accurate intent classification and sentiment analysis.
- **Authentication & Authorization:** Add user login, roles (e.g., user vs. agent), and secure the API endpoints.
- **Pagination:** Implement pagination on the backend and frontend to handle a large number of tickets efficiently.