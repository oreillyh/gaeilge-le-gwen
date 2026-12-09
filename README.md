# Gaeilge le Gwen

An Irish language learning application with AI-assisted content authoring.

## About

Gaeilge le Gwen is an interactive platform for learning Irish (Gaeilge) through structured topics and lessons.

AI is used only behind the scenes: administrators use an AI model (Amazon Ergo on Amazon Bedrock by default, or Anthropic's Claude) to draft and refine course content, which is reviewed before publication. Learners do not interact with the LLM; everything they see is pre-authored content.

## Site Structure

The application consists of three main sections:

### 1. Topicí (Topics)
Browse and study Irish language topics organized by theme and difficulty level:
- Vocabulary lessons by category
- Grammar concepts and rules
- Common phrases and expressions
- Interactive exercises and quizzes

### 2. Aiseanna (Lessons/Resources)
Structured learning resources and tools:
- Guided lesson plans
- Progressive learning paths
- Practice exercises
- Pronunciation guides
- Cultural context and background

### 3. Teagmháil (Contact)
Get in touch and manage your learning:
- Contact details
- User profile settings
- Support and feedback
- Learning preferences
- Account management

## Tech Stack

- **Frontend**: React 19 + TypeScript (strict), built with Vite; content checked against a Zod schema
- **Backend**: Python (Flask/FastAPI)
- **AI**: Amazon Ergo on Amazon Bedrock by default, or the Anthropic Claude API (`AI_PROVIDER=anthropic`), used only in the admin panel and content generation scripts for drafting and refining course content (not exposed to learners)
- **Language**: Irish (Gaeilge) with English translations

## Getting Started

### Prerequisites
- Node.js 22.22+ and npm
- Python 3.10+
- For admin content generation only: AWS credentials with Amazon Bedrock access (default, for Amazon Ergo), or an Anthropic API key (from the [Claude Console](https://console.anthropic.com/)) if you set `AI_PROVIDER=anthropic`

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd "Gaeilge Tutor"
```

2. Set up the backend:
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Add your ADMIN_PASSWORD to .env, and AWS_PROFILE for Amazon Ergo
# To use Claude instead, set AI_PROVIDER=anthropic and ANTHROPIC_API_KEY
# (optionally CLAUDE_MODEL to use a different Claude model)
```

3. Set up the frontend:
```bash
cd frontend
npm install
```

### Running the Application

Start the backend server:
```bash
cd backend
python app.py
```

Start the frontend development server:
```bash
cd frontend
npm start
```

The application will be available at `http://localhost:3000`

Other frontend commands (run in `frontend/`):

- `npm test`: run the tests (including the course content schema check)
- `npm run lint` / `npm run format`: lint and format the code
- `npm run ci`: everything the Amplify build runs (lint, formatting, tests, type check, build, performance budget)
- `npm run check-size`: check the built site against the performance budget in `scripts/check-bundle-size.mjs`
- `npm run e2e`: end-to-end tests in Chrome (desktop and phone sizes) against an isolated test backend with temporary content copies. Needs Google Chrome and the backend's `venv`; runs locally only

To point the frontend at an admin API other than `http://localhost:5001/api`, set `VITE_API_URL`.

### Admin panel

The admin (`/admin`) edits the course content through the local backend. It is built into the dev server (`npm start`) only; production builds leave it out entirely, so the live site has no admin pages or link. To include it in a build anyway, set `VITE_ENABLE_ADMIN=true` at build time.

- Log in with `ADMIN_PASSWORD` from `backend/.env`. The backend returns a signed token that expires (12 hours by default); the browser keeps it for the tab session only.
- Saving a topic writes `backend/generated_content/all_topics.json` and `frontend/src/data/all_topics.json`. Deploy the frontend to publish changes.
- Backend tests: `pip install -r requirements-dev.txt`, then `python -m pytest` in `backend/`.

## Features

- 📚 **Structured Topics**: Learn vocabulary and grammar by theme
- 🌍 **Cultural Context**: Learn about Irish culture alongside the language
- 📱 **Responsive Design**: Works on desktop and mobile devices
- 🛠️ **AI-Assisted Authoring (admin only)**: Administrators draft and edit topic content with AI; learners never interact with the LLM directly

## Development Status

This project is in early development. Core features are being implemented.

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

[Add your license here]

## Contact

For questions or feedback, use the Teagmháil (Contact) section of the application.

---

**Go n-éirí an t-ádh leat!** (Good luck with your learning!)
