// The AI chooses the JSON field names, and they vary between generations
// (e.g. `HotelName` vs `name`, `placeName` vs `name`). This normalises a saved trip
// plan into one predictable shape so screens never read the wrong key.

const pick = (obj, keys, fallback) => {
  for (const k of keys) {
    const v = obj?.[k];
    if (v !== undefined && v !== null && v !== "") return v;
  }
  return fallback;
};

// Arrays stay as-is; objects keyed "day1", "day2"… become arrays; anything else is empty.
const toArray = (x) => {
  if (Array.isArray(x)) return x;
  if (x && typeof x === "object") return Object.values(x);
  return [];
};

export function parseGeo(g) {
  if (!g) return null;
  if (typeof g === "object") {
    const lat = g.latitude ?? g.lat;
    const lng = g.longitude ?? g.lng ?? g.lon;
    return lat != null && lng != null ? { lat: Number(lat), lng: Number(lng) } : null;
  }
  const m = String(g).match(/(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)/);
  return m ? { lat: Number(m[1]), lng: Number(m[2]) } : null;
}

/**
 * Google Maps link for a place. Searching by name + destination is more reliable than
 * the AI's coordinates (which are often approximate), so coordinates are the fallback.
 */
export function mapsUrl({ name, area, geo }) {
  const g = parseGeo(geo);
  const text = [name, area].filter(Boolean).join(", ");
  const query = text ? encodeURIComponent(text) : g ? `${g.lat},${g.lng}` : "";
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export const isUrl = (s) => typeof s === "string" && /^https?:\/\//i.test(s.trim());

export function normalizePlan(plan) {
  const hotels = toArray(plan?.hotels ?? plan?.hotel_options ?? plan?.hotelOptions).map((h) => ({
    name: pick(h, ["HotelName", "hotelName", "hotel_name", "name"], "Hotel"),
    address: pick(h, ["HotelAddress", "hotelAddress", "hotel_address", "address"]),
    price: pick(h, ["Price", "price", "hotel_price", "price_per_night"]),
    rating: pick(h, ["rating", "Rating"]),
    description: pick(h, ["description", "Description"]),
    imageUrl: pick(h, ["image_url", "hotel_image_url", "imageUrl"]),
    geo: pick(h, ["geo_coordinates", "coordinates"]),
  }));

  const flights = toArray(plan?.flights ?? plan?.flight_details ?? plan?.flightDetails).map((f) => ({
    airline: pick(f, ["airline", "Airline", "flight_name"], "Flight"),
    departure: pick(f, ["departure", "from", "departure_airport"]),
    arrival: pick(f, ["arrival", "to", "arrival_airport"]),
    date: pick(f, ["date", "departure_date"]),
    price: pick(f, ["price", "Price"]),
    bookingUrl: pick(f, ["booking_url", "bookingUrl", "booking_link"]),
  }));

  const days = toArray(plan?.itinerary ?? plan?.daily_plan ?? plan?.dailyPlan).map((d, i) => ({
    day: pick(d, ["day", "Day"], i + 1),
    title: pick(d, ["title", "theme"], ""),
    description: pick(d, ["description", "plan"]),
    bestTime: pick(d, ["best_time_to_visit", "best_time", "bestTime"]),
    places: toArray(d?.places ?? d?.places_to_visit ?? d?.placesToVisit).map((p) => ({
      name: pick(p, ["placeName", "name", "place_name"], "Place"),
      details: pick(p, ["details", "place_details", "description"]),
      travel: pick(p, ["time_to_travel", "travel_time", "time"]),
      ticket: pick(p, ["ticket_pricing", "ticket_price", "ticketPricing"]),
      imageUrl: pick(p, ["image_url", "place_image_url", "imageUrl"]),
      geo: pick(p, ["geo_coordinates", "coordinates"]),
    })),
  }));

  return { hotels, flights, days };
}

/** Plain-text summary used by the Share button. */
export function buildShareText(info, plan) {
  const lines = [`✈️ My trip to ${info.name}`, `📅 ${info.dateRange}${info.days ? ` (${info.days} days)` : ""}`];
  if (info.traveler) lines.push(`${info.travelerIcon ?? "👥"} ${info.traveler}`);
  if (info.budget) lines.push(`💰 ${info.budget} budget`);
  if (plan.days.length) {
    lines.push("", "Itinerary:");
    plan.days.forEach((d) => {
      lines.push(`Day ${d.day}: ${d.title}`);
      d.places.forEach((p) => lines.push(`  • ${p.name}`));
    });
  }
  lines.push("", "Planned with JourneyCraft");
  return lines.join("\n");
}
