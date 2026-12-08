# MeawTube

MeawTube is a full-stack video-sharing application inspired by **Code With Antonio's YouTube Clone tutorial**. I used the tutorial as a starting point, then implemented the project hands-on and worked through the code, integrations, and debugging myself.

The project brings together video upload and playback, creator-side video management, community features, and AI-assisted tools for video metadata and thumbnail creation.

> **Tutorial credit:** This project is inspired by Code With Antonio's _Build a YouTube Clone with Next.js 15_ tutorial series. MeawTube is my own implementation and adaptation of that learning project.

## Links

- **Live Demo:** https://youtube-clone-chi-fawn.vercel.app/
- **Source Code:** https://github.com/ahmadmh404/youtube-clone
- **Original Tutorial — Part 1:** https://www.youtube.com/watch?v=ArmPzvHTcfQ
- **Original Tutorial — Part 2:** https://www.youtube.com/watch?v=ig26iRcMavQ
- **Code With Antonio Workshop:** https://www.codewithantonio.com/workshops/youtube-clone

## Features

### Video Experience

- Video upload and processing with Mux
- Video playback with quality controls
- Generated subtitles and transcription through Mux
- Video browsing, including trending and subscribed feeds
- Category-based browsing and video search
- Video views and watch history

### Creator Studio

- Dedicated Studio area for managing uploaded videos
- Edit video titles, descriptions, categories, and visibility
- Preview video details and processing status
- Restore a video's thumbnail from its Mux video thumbnail
- AI-assisted title and description generation from video transcripts
- Custom AI thumbnail generation using text prompts

### Community and Discovery

- Like and dislike videos
- Subscribe to creators
- Comments, replies, and comment reactions
- Create and manage custom playlists
- Creator profile pages and subscription-related views

### AI-Powered Workflows

- **Title and description generation:** Gemini processes the video's Mux transcript and generates suggested metadata.
- **Thumbnail generation:** Cloudflare Workers AI uses FLUX.1 Schnell to generate images from creator prompts.
- **Background processing:** Upstash Workflow runs AI generation tasks asynchronously.
- **Asset handling:** Generated thumbnail images are validated, converted into files, uploaded to UploadThing, and saved to the video record. The previous thumbnail is cleaned up after the replacement is stored.

## Tech Stack

| Area                 | Technologies                          |
| -------------------- | ------------------------------------- |
| Framework            | Next.js 16, React 19, TypeScript      |
| API                  | tRPC                                  |
| Database             | PostgreSQL, Neon, Drizzle ORM         |
| Authentication       | Clerk                                 |
| Video Infrastructure | Mux                                   |
| AI Text Generation   | Google GenAI / Gemini                 |
| AI Image Generation  | Cloudflare Workers AI, FLUX.1 Schnell |
| Background Workflows | Upstash Workflow                      |
| File Storage         | UploadThing                           |
| Data Fetching        | TanStack React Query                  |
| UI                   | Tailwind CSS 4, shadcn/ui, Radix UI   |

## Getting Started

### Prerequisites

You'll need:

- Node.js
- Bun (recommended for database scripts)
- PostgreSQL database (for example, Neon)
- Mux account
- Clerk application
- Upstash account
- Google GenAI API key
- Cloudflare account with Workers AI access
- UploadThing configuration

### Installation

Clone the repository:

\`\`\`bash
git clone https://github.com/ahmadmh404/youtube-clone.git
cd youtube-clone
\`\`\`

Install dependencies using Bun:

\`\`\`bash
bun install
\`\`\`

Or npm:

\`\`\`bash
npm install
\`\`\`

Copy the example environment file:

\`\`\`bash
cp .env.example .env
\`\`\`

### Environment Variables

Configure your `.env` file:

\`\`\`env

# Database

DATABASE_URL=your_postgres_url

# Application

NEXT_PUBLIC_APP_URL=http://localhost:3000

# Mux

MUX_TOKEN_ID=your_mux_token_id
MUX_TOKEN_SECRET=your_mux_token_secret
MUX_WEBHOOK_SECRET=your_mux_webhook_secret

# Google GenAI

GOOGLE_GEN_AI_API_KEY=your_google_genai_api_key

# Cloudflare Workers AI

CLOUDFLARE_ACCOUNT_ID=your_cloudflare_account_id
CLOUDFLARE_API_TOKEN=your_cloudflare_api_token

# Upstash

UPSTASH_REDIS_REST_URL=your_upstash_redis_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token
UPSTASH_WORKFLOW_URL=your_upstash_workflow_url
QSTASH_TOKEN=your_qstash_token

# Clerk

CLERK_SIGNING_SECRET=your_clerk_signing_secret
\`\`\`

Also configure the required Clerk and UploadThing settings for your deployment.

Never commit real credentials or secret tokens.

### Database Setup

Seed the video categories:

\`\`\`bash
bun run src/scripts/seed-categories.ts
\`\`\`

Alternatively:

\`\`\`bash
tsx src/scripts/seed-categories.ts
\`\`\`

### Run Locally

Start the application and webhook tunnel:

\`\`\`bash
bun run dev:all
\`\`\`

Or:

\`\`\`bash
npm run dev:all
\`\`\`

The `dev:all` script starts the Next.js development server and an ngrok tunnel for local webhook development.

Open http://localhost:3000 in your browser.

## Available Scripts

| Script        | Description                               |
| ------------- | ----------------------------------------- |
| `dev:app`     | Start the Next.js development server      |
| `dev:webhook` | Start the ngrok tunnel                    |
| `dev:all`     | Start the app and webhook tunnel together |
| `build`       | Build the application                     |
| `start`       | Start the production server               |
| `lint`        | Run ESLint                                |
| `db:migrate`  | Run Drizzle migrations                    |
| `db:push`     | Push the Drizzle schema                   |
| `db:studio`   | Open Drizzle Studio                       |
| `db:fresh`    | Run the fresh-database script             |

## Project Inspiration and Acknowledgements

A big thank-you to **[Code With Antonio](https://www.youtube.com/@codewithantonio)** for the original YouTube Clone tutorial and the detailed walkthrough of its architecture and implementation.

- [Part 1 — Build a YouTube Clone with Next.js 15](https://www.youtube.com/watch?v=ArmPzvHTcfQ)
- [Part 2 — Full Stack YouTube Clone](https://www.youtube.com/watch?v=ig26iRcMavQ)
- [Original Workshop](https://www.codewithantonio.com/workshops/youtube-clone)

The tutorial provided the foundation for this learning project. MeawTube reflects my hands-on implementation, integration work, adaptations, and debugging.

## Useful Documentation

- [Next.js](https://nextjs.org/docs)
- [React](https://react.dev/)
- [tRPC](https://trpc.io/docs)
- [Drizzle ORM](https://orm.drizzle.team/)
- [Neon](https://neon.tech/docs)
- [Mux](https://www.mux.com/docs)
- [Google GenAI SDK](https://ai.google.dev/gemini-api/docs)
- [Cloudflare Workers AI](https://developers.cloudflare.com/workers-ai/)
- [Upstash Workflow](https://upstash.com/docs/workflow)
- [UploadThing](https://docs.uploadthing.com/)
- [Clerk](https://clerk.com/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
