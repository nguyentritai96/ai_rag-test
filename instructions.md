# AI RAG System — Setup Instructions

## Prerequisites

1. **Node.js 18+** and npm installed
2. **Google Gemini API Key** (free tier) — get one at https://aistudio.google.com/apikey
3. **Supabase Project** (free tier) — create one at https://supabase.com

## Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your values:

```
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here
```

## Database Setup

Run the SQL migration in `sql/001_rag_schema.sql` in your Supabase SQL Editor:

1. Go to Supabase Dashboard > SQL Editor
2. Paste the contents of `sql/001_rag_schema.sql`
3. Click "Run" to enable pgvector, create the documents table, and the match_documents function

## Running the App

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

## Usage

1. **Home** (`/`) — Landing page with links to Upload and Chat
2. **Upload** (`/upload`) — Drag and drop a PDF file to parse, chunk, embed, and store it
3. **Chat** (`/chat`) — Ask questions about your uploaded PDFs

## Tech Stack

- **Framework:** Next.js 16 (App Router)
- **AI SDK:** Vercel AI SDK v6 + @ai-sdk/google v3
- **LLM:** Google Gemini 2.5 Flash (chat) + text-embedding-004 (embeddings)
- **Database:** Supabase with pgvector extension
- **Styling:** Tailwind CSS v4 + @tailwindcss/typography
- **PDF Parser:** pdf-parse v2
