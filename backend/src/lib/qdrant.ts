import { QdrantClient } from '@qdrant/js-client-rest';

let qdrantClient: QdrantClient | null = null;

export function getQdrantClient(): QdrantClient {
  if (!qdrantClient) {
    const url = process.env.QDRANT_URL;
    const apiKey = process.env.QDRANT_API_KEY;

    if (!url) {
      throw new Error('Missing QDRANT_URL environment variable');
    }

    qdrantClient = new QdrantClient({ url, apiKey });
  }
  return qdrantClient;
}

export const COLLECTION_NAME = process.env.QDRANT_COLLECTION || 'recipes';
export const VECTOR_SIZE = 1536; // text-embedding-3-small dimension

export async function ensureCollection(): Promise<void> {
  const client = getQdrantClient();
  const collections = await client.getCollections();
  const exists = collections.collections.some((c) => c.name === COLLECTION_NAME);

  if (!exists) {
    await client.createCollection(COLLECTION_NAME, {
      vectors: {
        size: VECTOR_SIZE,
        distance: 'Cosine',
      },
    });
    console.log(`[Qdrant] Collection '${COLLECTION_NAME}' created`);
  }
}

export async function searchSimilarRecipes(
  vector: number[],
  topK = 5,
): Promise<Array<{ id: string | number; score: number; payload: Record<string, unknown> | null }>> {
  const client = getQdrantClient();
  const results = await client.search(COLLECTION_NAME, {
    vector,
    limit: topK,
    with_payload: true,
  });

  return results.map((r) => ({
    id: r.id,
    score: r.score,
    payload: r.payload ?? null,
  }));
}
