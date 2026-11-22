import { useEffect, useState } from "react";
import { GetPhotoRef } from "../configs/GooglePlaceApi";

export function placePhotoUrl(photoRef, width = 600) {
  if (!photoRef) return null;
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=${width}&photo_reference=${photoRef}&key=${process.env.EXPO_PUBLIC_GOOGLE_MAP_KEY}`;
}

// Shared across screens: each place name is looked up at most once per app session.
const photoCache = new Map();

/**
 * Photo URL for a place, looked up by name via Google Places (null while loading
 * or when none is found). The AI's own image URLs are often dead, so this is the
 * reliable source.
 */
export function usePlacePhoto(query) {
  const [uri, setUri] = useState(photoCache.get(query) ?? null);

  useEffect(() => {
    if (!query) return undefined;
    if (photoCache.has(query)) {
      setUri(photoCache.get(query));
      return undefined;
    }
    let alive = true;
    GetPhotoRef(query)
      .then((res) => {
        const ref = res?.results?.[0]?.photos?.[0]?.photo_reference;
        const url = placePhotoUrl(ref);
        photoCache.set(query, url);
        if (alive) setUri(url);
      })
      .catch(() => photoCache.set(query, null));
    return () => {
      alive = false;
    };
  }, [query]);

  return uri;
}
