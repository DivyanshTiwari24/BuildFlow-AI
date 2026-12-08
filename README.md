# BuildFlow.ai

BuildFlow.ai turns a natural-language brief into a responsive, single-file website. Generate a site, refine it in the editor with follow-up prompts, preview it, and publish it at a shareable URL.

**Live app:** [buildflow-ai-1-egj1.onrender.com](https://buildflow-ai-1-egj1.onrender.com)

## Features

- Generate complete HTML websites from a text prompt using OpenRouter.
- Edit generated sites with AI-assisted follow-up changes and preview the code.
- Save projects to your account and manage them from the dashboard.
- Publish a project to a public, shareable site URL.
- Sign up and sign in with email/password or Google.
- Purchase additional generation credits through Stripe.

## Tech stack

- **Frontend:** React 18, Vite, React Router, Redux Toolkit, Tailwind CSS, Monaco Editor, Firebase Authentication.
- **Backend:** Node.js, Express 5, MongoDB/Mongoose, JSON Web Tokens, OpenRouter, Stripe.

## Repository layout

```text
Backend/   Express API, MongoDB models, authentication, AI generation, billing
Frontend/  React single-page application
```

## Requirements

- Node.js (a current LTS release) and npm.
- A MongoDB database.
- An OpenRouter API key for website generation and editing.
- A Firebase project/API key for Google sign-in.
- Stripe API credentials to use paid plans and process billing webhooks.

## Local development

### 1. Configure the backend

```bash
cd Backend
npm install
```

Create `Backend/.env`:

```dotenv
PORT=3030
DB_URL=mongodb_connection_string
T_SECR=replace_with_a_long_random_secret
OPENROUTER_API_KEY=your_openrouter_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_stripe_webhook_signing_secret
FRONTEND_URL=http://localhost:5173
```

`DB_URL`, `T_SECR`, and valid Stripe credentials are needed by the backend configuration. OpenRouter credentials are needed for AI generation. `FRONTEND_URL` is used for billing redirects and published-site URLs. For local Stripe testing, configure a webhook endpoint at `http://localhost:3030/api/stripe/webhook` and use its signing secret as `STRIPE_WEBHOOK_SECRET`.

Start the API:

```bash
npm run dev
```

The API listens on port `3030` by default, or on the port specified by `PORT`.

### 2. Configure the frontend

In another terminal:

```bash
cd Frontend
npm install
```

Create `Frontend/.env`:

```dotenv
VITE_FIREBASE_API_KEY=your_firebase_web_api_key
```

The remaining Firebase project settings are currently defined in `Frontend/src/firebase.js`.

For local development, point the API URL in `Frontend/src/App.jsx` at `http://localhost:3030` (it currently points to the hosted API). Also update the allowed CORS origin in `Backend/index.js` to `http://localhost:5173`; the backend currently allows the hosted frontend origin.

Start the Vite development server:

```bash
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Available scripts

| Directory | Command | Description |
| --- | --- | --- |
| `Frontend` | `npm run dev` | Start the Vite development server |
| `Frontend` | `npm run build` | Create a production frontend build in `dist/` |
| `Frontend` | `npm run preview` | Preview the production build locally |
| `Backend` | `npm run dev` | Start the API with Nodemon |

## API overview

The API is mounted on the backend origin under `/api`:

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Create an account | No |
| `POST` | `/api/auth/login` | Sign in with email and password | No |
| `POST` | `/api/auth/google` | Sign in or register with Google profile data | No |
| `GET` | `/api/auth/logout` | Sign out | No |
| `GET` | `/api/user/me` | Get the current user | Yes |
| `POST` | `/api/website/generate` | Generate a website from a prompt | Yes |
| `GET` | `/api/website/get-all` | List the signed-in user's websites | Yes |
| `GET` | `/api/website/get-by-id/:id` | Get a website for editing | Yes |
| `POST` | `/api/website/update/:id` | Make an AI-assisted website update | Yes |
| `GET` | `/api/website/deploy/:id` | Publish a website | Yes |
| `GET` | `/api/website/get-by-slug/:slug` | Retrieve a published website | No |
| `POST` | `/api/billing` | Create a Stripe checkout session | Yes |
| `POST` | `/api/stripe/webhook` | Receive Stripe billing events | Stripe signature |

## Notes

- Website generation costs 50 credits; AI-assisted updates cost 25 credits.
- Do not commit `.env` files or expose backend secrets in the frontend.
- Generated websites are stored as HTML and displayed by the application; review generated content before publishing.
