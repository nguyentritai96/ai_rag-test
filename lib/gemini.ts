import { google } from "@ai-sdk/google";

/**
 * Gemini chat model for streaming responses.
 * Uses gemini-2.5-flash (free tier).
 */
export const chatModel = google("gemini-2.5-flash");

/**
 * Gemini embedding model for generating vector embeddings.
 * Uses gemini-embedding-001 with 768 dimensions.
 */
export const embeddingModel = google.textEmbeddingModel("gemini-embedding-001");
