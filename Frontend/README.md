# AI Website Builder - Frontend Client

This is the complete frontend source code for the AI Website Builder.

## Tech Stack
- React 18 + Vite
- Tailwind CSS v4
- Redux Toolkit (state management)
- React Router v7
- Monaco Editor (`@monaco-editor/react`)
- Motion (`motion/react`)
- Axios
- Firebase (Google OAuth)

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   In `.env`:
   ```env
   VITE_FIREBASE_API_KEY=your_actual_firebase_api_key
   ```
   In `src/firebase.js`:
   Update your Firebase project credentials.

3. **Backend Connection**:
   By default, `serverUrl` is defined in `src/App.jsx` as `http://localhost:8000`. Adjust it if your backend runs on a different port or domain.

4. **Start Development Server**:
   ```bash
   npm run dev
   ```
