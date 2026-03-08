import 'dotenv/config';
import { QdrantClient } from '@qdrant/js-client-rest';
import { createEmbedding, recipeToText } from './embed.js';

const COLLECTION_NAME = process.env.QDRANT_COLLECTION || 'recipes';
const VECTOR_SIZE = 1536;
const BATCH_SIZE = 10;
const PUBLIC_DATA_BASE_URL = 'https://openapi.foodsafetykorea.go.kr/api';

interface RawRecipe {
  RCP_SEQ: string;
  RCP_NM: string;
  RCP_WAY2: string;
  RCP_PAT2: string;
  RCP_PARTS_DTLS: string;
  MANUAL01?: string;
  MANUAL02?: string;
  MANUAL03?: string;
  MANUAL04?: string;
  MANUAL05?: string;
  ATT_FILE_NO_MAIN?: string;
}

async function fetchRecipes(start: number, end: number): Promise<RawRecipe[]> {
  const apiKey = process.env.PUBLIC_DATA_API_KEY;
  if (!apiKey) throw new Error('PUBLIC_DATA_API_KEY is not set');

  const url = `${PUBLIC_DATA_BASE_URL}/${apiKey}/COOKRCP01/json/${start}/${end}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch failed: ${res.status}`);

  const json = (await res.json()) as {
    COOKRCP01?: { row?: RawRecipe[]; RESULT?: { CODE: string; MSG: string } };
  };

  const result = json.COOKRCP01;
  if (result?.RESULT?.CODE !== 'INFO-000') {
    throw new Error(`API error: ${result?.RESULT?.MSG}`);
  }

  return result?.row || [];
}

async function ensureCollection(client: QdrantClient): Promise<void> {
  const { collections } = await client.getCollections();
  const exists = collections.some((c) => c.name === COLLECTION_NAME);

  if (!exists) {
    await client.createCollection(COLLECTION_NAME, {
      vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
    });
    console.log(`[Qdrant] Created collection: ${COLLECTION_NAME}`);
  } else {
    console.log(`[Qdrant] Collection already exists: ${COLLECTION_NAME}`);
  }
}

async function ingestBatch(client: QdrantClient, recipes: RawRecipe[]): Promise<void> {
  const points = await Promise.all(
    recipes.map(async (recipe) => {
      const text = recipeToText({
        title: recipe.RCP_NM,
        ingredients: recipe.RCP_PARTS_DTLS,
        category: recipe.RCP_PAT2,
        cookingMethod: recipe.RCP_WAY2,
      });

      const vector = await createEmbedding(text);
      const steps = [
        recipe.MANUAL01,
        recipe.MANUAL02,
        recipe.MANUAL03,
        recipe.MANUAL04,
        recipe.MANUAL05,
      ]
        .filter((s): s is string => !!s && s.trim() !== '')
        .map((s) => s.trim());

      return {
        id: parseInt(recipe.RCP_SEQ, 10),
        vector,
        payload: {
          title: recipe.RCP_NM,
          ingredients: recipe.RCP_PARTS_DTLS,
          category: recipe.RCP_PAT2,
          cookingMethod: recipe.RCP_WAY2,
          steps,
          imageUrl: recipe.ATT_FILE_NO_MAIN || '',
          source: 'public_data',
        },
      };
    }),
  );

  await client.upsert(COLLECTION_NAME, { points });
}

async function main() {
  const qdrantUrl = process.env.QDRANT_URL;
  const qdrantApiKey = process.env.QDRANT_API_KEY;

  if (!qdrantUrl) throw new Error('QDRANT_URL is not set');

  const client = new QdrantClient({ url: qdrantUrl, apiKey: qdrantApiKey });

  await ensureCollection(client);

  const totalRecipes = 1000;
  let ingested = 0;

  for (let start = 1; start <= totalRecipes; start += 100) {
    const end = Math.min(start + 99, totalRecipes);
    console.log(`[Ingest] Fetching recipes ${start}~${end}...`);

    const recipes = await fetchRecipes(start, end);
    console.log(`[Ingest] Fetched ${recipes.length} recipes`);

    for (let i = 0; i < recipes.length; i += BATCH_SIZE) {
      const batch = recipes.slice(i, i + BATCH_SIZE);
      await ingestBatch(client, batch);
      ingested += batch.length;
      console.log(`[Ingest] Ingested ${ingested} recipes total`);

      // Rate limiting
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }

  console.log(`[Ingest] Done! Total ingested: ${ingested}`);
}

main().catch(console.error);
