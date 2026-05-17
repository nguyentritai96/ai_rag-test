import Link from "next/link";
import { Upload, MessageSquare } from "lucide-react";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl space-y-8 text-center">
        {/* Hero */}
        <div className="space-y-4">
          <h1 className="text-4xl font-bold tracking-tight">AI RAG System</h1>
          <p className="text-lg text-zinc-500">
            Upload PDFs and ask questions about their content using AI-powered
            retrieval augmented generation.
          </p>
        </div>

        {/* Feature cards */}
        <div className="grid gap-6 sm:grid-cols-2">
          <Link
            href="/upload"
            className="group rounded-xl border p-8 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/50"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <Upload className="h-6 w-6" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Upload PDF</h2>
            <p className="text-sm leading-relaxed text-zinc-500">
              Upload PDF documents to process and index them into the knowledge
              base.
            </p>
          </Link>

          <Link
            href="/chat"
            className="group rounded-xl border p-8 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:hover:border-zinc-700 dark:hover:bg-zinc-800/50"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-zinc-100 dark:bg-zinc-800">
              <MessageSquare className="h-6 w-6" />
            </div>
            <h2 className="mb-2 text-xl font-semibold">Chat</h2>
            <p className="text-sm leading-relaxed text-zinc-500">
              Ask questions about your documents and get AI-powered answers
              based on their content.
            </p>
          </Link>
        </div>

        {/* Tech stack */}
        <div className="border-t pt-8">
          <p className="text-xs text-zinc-400">
            Powered by Next.js, Vercel AI SDK, Google Gemini, Supabase
          </p>
        </div>
      </div>
    </div>
  );
}
