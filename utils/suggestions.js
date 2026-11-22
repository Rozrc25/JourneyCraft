import AsyncStorage from "@react-native-async-storage/async-storage";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { GetPhotoRef } from "../configs/GooglePlaceApi";

// A separate model call from trip generation, so it never touches the itinerary chat.
const model = new GoogleGenerativeAI(
  process.env.EXPO_PUBLIC_GOOGLE_GEMINI_API_KEY,
).getGenerativeModel({
  model: "gemini-3.5-flash",
  generationConfig: {
    temperature: 0.9,
    maxOutputTokens: 2048,
    responseMimeType: "application/json",
  },
});

const CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000; // refresh weekly at most, unless trips change
const COUNT = 6;

/** Changes whenever the set of planned destinations changes. */
export function tripsSignature(trips) {
  return trips
    .map((t) => t.name)
    .sort()
    .join("|");
}

export function suggestionPhotoUrl(photoRef, width = 600) {
  if (!photoRef) return null;
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${width}&photo_reference=${photoRef}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAP_KEY}`;
}

// The most common value in a list ("a couple", "Mid-Range"), or undefined.
function mostCommon(values) {
  const counts = {};
  values.filter(Boolean).forEach((v) => (counts[v] = (counts[v] || 0) + 1));
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
}

function buildPrompt(trips) {
  const lines = trips
    .map(
      (t) =>
        `- ${t.name}: ${t.days ?? "?"} days, ${t.traveler ?? "unknown travellers"}, ${t.budget ?? "unknown"} budget`,
    )
    .join("\n");
  const usualTraveler = mostCommon(trips.map((t) => t.traveler));
  const usualBudget = mostCommon(trips.map((t) => t.budget));

  return `You are an expert travel advisor. A user has planned these trips:
${lines}

They usually travel as: ${usualTraveler ?? "unknown"}. Their usual budget: ${usualBudget ?? "unknown"}.

Suggest ${COUNT} NEW destinations they would love, based on the style, climate, activities and budget of their planned trips. Do NOT suggest any destination they already planned. Mix well-known and slightly surprising picks.

Return JSON only, in this exact shape:
{"suggestions":[{"destination":"City, Country","tag":"one word like Beach, City, Culture, Nature, Adventure, Food","reason":"max 80 chars, mention a planned trip it relates to","idealDays":5,"bestTime":"e.g. Nov–Mar"}]}`;
}

async function generate(trips) {
  const result = await model.generateContent(buildPrompt(trips));
  const text = result.response
    .text()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/, "")
    .trim();
  const parsed = JSON.parse(text);
  const list = Array.isArray(parsed) ? parsed : parsed.suggestions;
  if (!Array.isArray(list)) throw new Error("Unexpected suggestions format");

  // Drop anything the user already planned, and anything malformed.
  const planned = new Set(trips.map((t) => t.name.split(",")[0].trim().toLowerCase()));
  return list
    .filter((s) => s && typeof s.destination === "string" && s.destination.trim())
    .filter((s) => !planned.has(s.destination.split(",")[0].trim().toLowerCase()))
    .slice(0, COUNT);
}

// Adds a photo and coordinates to each suggestion using the existing Places helper.
async function attachPlaces(items) {
  return Promise.all(
    items.map(async (item) => {
      try {
        const place = (await GetPhotoRef(item.destination))?.results?.[0];
        return {
          ...item,
          photoRef: place?.photos?.[0]?.photo_reference,
          coordinates: place?.geometry?.location,
        };
      } catch {
        return item;
      }
    }),
  );
}

/**
 * Personalised destination suggestions for a user's planned trips.
 * Cached per user; only calls the AI again when their trips change, after a week,
 * or when `force` is true.
 */
export async function getSuggestions(trips, { userKey, force = false } = {}) {
  if (!trips || trips.length === 0) return [];

  const signature = tripsSignature(trips);
  const cacheKey = `suggestions:v1:${userKey ?? "anon"}`;

  if (!force) {
    try {
      const cached = JSON.parse(await AsyncStorage.getItem(cacheKey));
      if (
        cached?.signature === signature &&
        Date.now() - cached.at < CACHE_TTL_MS &&
        cached.items?.length
      ) {
        return cached.items;
      }
    } catch {
      // A bad cache entry just means we regenerate.
    }
  }

  const items = await attachPlaces(await generate(trips));
  try {
    await AsyncStorage.setItem(cacheKey, JSON.stringify({ signature, at: Date.now(), items }));
  } catch {
    // Caching is best-effort.
  }
  return items;
}
