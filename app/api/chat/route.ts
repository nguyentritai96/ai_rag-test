import { NextRequest } from "next/server";
import { streamText, embed } from "ai";
import { chatModel, embeddingModel } from "@/lib/gemini";
import { getSupabaseAdmin } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: "Messages array is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json" },
        },
      );
    }

    // Get the last user message (the new one just submitted)
    const lastUserMessage = [...messages]
      .reverse()
      .find((m: { role: string }) => m.role === "user");

    if (!lastUserMessage) {
      return new Response(JSON.stringify({ error: "No user message found" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Extract text from the user message's parts
    let userQuestion = "";
    if (lastUserMessage.parts) {
      userQuestion = lastUserMessage.parts
        .filter((p: { type: string; text?: string }) => p.type === "text")
        .map((p: { text?: string }) => p.text || "")
        .join("");
    } else if (lastUserMessage.content) {
      userQuestion = lastUserMessage.content;
    }

    if (!userQuestion.trim()) {
      return new Response(JSON.stringify({ error: "User message is empty" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Generate embedding for the user's question
    const { embedding } = await embed({
      model: embeddingModel,
      value: userQuestion,
      providerOptions: {
        google: { outputDimensionality: 768 },
      },
    });

    const supabaseAdmin = getSupabaseAdmin();

    // Query Supabase for similar chunks
    let contextChunks: string[] = [];

    // Try RPC first
    const { data: similarChunks, error: queryError } = await supabaseAdmin.rpc(
      "match_documents",
      {
        query_embedding: embedding,
        match_threshold: 0.3,
        match_count: 3,
      },
    );

    if (queryError || !similarChunks || similarChunks.length === 0) {
      // Fallback: direct query
      const { data: directChunks, error: directError } = await supabaseAdmin
        .from("documents")
        .select("content")
        .order("embedding <=> " + JSON.stringify(embedding) + "::vector", {
          ascending: true,
        })
        .limit(3);

      if (!directError && directChunks) {
        contextChunks = directChunks.map((c: { content: string }) => c.content);
      }
    } else {
      contextChunks = similarChunks.map((c: { content: string }) => c.content);
    }

    // Build context
    if (contextChunks.length === 0) {
      contextChunks = [
        "No relevant documents found in the database. The user hasn't uploaded any PDFs yet, or the query doesn't match any content.",
      ];
    }

    const context = contextChunks.join("\n\n---\n\n");

    const systemPrompt = `You are a helpful assistant. Answer the user's question ONLY using the provided context below. If the answer isn't in the context, say you don't know — do not make up information.

    Context:
    ${context}`;

    // Convert UI messages to model messages for streamText
    // Filter out system messages since we use the `system` parameter
    const modelMessages = messages
      .filter((m: { role: string }) => m.role !== "system")
      .map(
        (m: {
          role: string;
          parts?: Array<{ type: string; text?: string }>;
          content?: string;
        }) => {
          // Extract text content from parts
          let text = "";
          if (m.parts) {
            text = m.parts
              .filter((p) => p.type === "text")
              .map((p) => p.text || "")
              .join("");
          } else if (m.content) {
            text = m.content;
          }
          return {
            role: m.role as "user" | "assistant",
            content: text,
          };
        },
      )
      .filter((m: { content: string }) => m.content.trim().length > 0);

    // Stream the response using UIMessageStream format (compatible with useChat)
    const result = streamText({
      model: chatModel,
      system: systemPrompt,
      messages: modelMessages,
    });

    // Return SSE stream of UIMessageChunks
    return result.toUIMessageStreamResponse();
  } catch (error) {
    console.error("Chat error:", error);
    return new Response(JSON.stringify({ error: "Internal server error" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
