import { NextRequest, NextResponse } from "next/server";
import { embedMany } from "ai";
import { embeddingModel } from "@/lib/gemini";
import { getSupabaseAdmin } from "@/lib/supabase";
import { chunkText } from "@/lib/chunk-text";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return NextResponse.json(
        { error: "Only PDF files are accepted" },
        { status: 400 }
      );
    }

    // Parse PDF to text using pdf-parse v2 class-based API
    const arrayBuffer = await file.arrayBuffer();
    const { PDFParse } = await import("pdf-parse");
    const pdfDoc = new PDFParse({ data: Buffer.from(arrayBuffer) });
    const textResult = await pdfDoc.getText();
    const text = textResult.text;
    await pdfDoc.destroy();

    if (!text.trim()) {
      return NextResponse.json(
        { error: "PDF contains no extractable text" },
        { status: 400 }
      );
    }

    // Split text into overlapping chunks
    const chunks = chunkText(text, 1000, 200);

    if (chunks.length === 0) {
      return NextResponse.json(
        { error: "No text chunks could be extracted" },
        { status: 400 }
      );
    }

    // Generate embeddings for all chunks in bulk
    const { embeddings } = await embedMany({
      model: embeddingModel,
      values: chunks,
      providerOptions: {
        google: { outputDimensionality: 768 },
      },
    });

    // Prepare database records
    const records = chunks.map((chunk, index) => ({
      file_name: file.name,
      content: chunk,
      embedding: embeddings[index],
    }));

    // Insert into Supabase
    const supabaseAdmin = getSupabaseAdmin();

    const { error: insertError } = await supabaseAdmin
      .from("documents")
      .insert(records);

    if (insertError) {
      console.error("Supabase insert error:", insertError);
      return NextResponse.json(
        { error: "Failed to store document chunks" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      fileName: file.name,
      chunkCount: chunks.length,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}