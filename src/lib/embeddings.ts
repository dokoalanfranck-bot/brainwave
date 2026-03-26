import OpenAI from "openai";
import { prisma } from "@/lib/prisma";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Generate embedding for a text chunk
export async function generateEmbedding(text: string): Promise<number[]> {
  const response = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return response.data[0].embedding;
}

// Split text into chunks for embedding
export function chunkText(text: string, maxChunkSize = 1000): string[] {
  const sentences = text.split(/[.!?\n]+/).filter((s) => s.trim().length > 0);
  const chunks: string[] = [];
  let currentChunk = "";

  for (const sentence of sentences) {
    const trimmed = sentence.trim();
    if ((currentChunk + " " + trimmed).length > maxChunkSize && currentChunk) {
      chunks.push(currentChunk.trim());
      currentChunk = trimmed;
    } else {
      currentChunk = currentChunk ? currentChunk + ". " + trimmed : trimmed;
    }
  }

  if (currentChunk.trim()) {
    chunks.push(currentChunk.trim());
  }

  return chunks;
}

// Process and store knowledge base content
export async function processKnowledgeContent(
  knowledgeItemId: string,
  content: string
): Promise<void> {
  try {
    const chunks = chunkText(content);

    // Generate embeddings and store chunks
    for (let i = 0; i < chunks.length; i++) {
      const embedding = await generateEmbedding(chunks[i]);

      await prisma.knowledgeChunk.create({
        data: {
          knowledgeItemId,
          content: chunks[i],
          embedding,
          tokenCount: Math.ceil(chunks[i].length / 4),
          chunkIndex: i,
        },
      });
    }

    // Update knowledge item status
    await prisma.knowledgeItem.update({
      where: { id: knowledgeItemId },
      data: {
        status: "processed",
        pages: chunks.length,
      },
    });
  } catch (error) {
    console.error("Error processing knowledge content:", error);
    await prisma.knowledgeItem.update({
      where: { id: knowledgeItemId },
      data: { status: "error" },
    });
    throw error;
  }
}

// Cosine similarity between two vectors
function cosineSimilarity(a: number[], b: number[]): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

// Search knowledge base for relevant chunks
export async function searchKnowledge(
  agentId: string,
  query: string,
  topK = 5
): Promise<string> {
  const queryEmbedding = await generateEmbedding(query);

  // Get all chunks for this agent
  const chunks = await prisma.knowledgeChunk.findMany({
    where: {
      knowledgeItem: {
        agentId,
        status: "processed",
      },
    },
    select: {
      content: true,
      embedding: true,
    },
  });

  if (chunks.length === 0) {
    return "";
  }

  // Calculate similarity and rank
  const scored = chunks
    .map((chunk) => ({
      content: chunk.content,
      score: cosineSimilarity(queryEmbedding, chunk.embedding),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  // Filter by minimum similarity threshold
  const relevant = scored.filter((s) => s.score > 0.3);

  if (relevant.length === 0) {
    return "";
  }

  return relevant.map((r) => r.content).join("\n\n---\n\n");
}
