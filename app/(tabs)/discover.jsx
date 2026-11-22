import React, { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Image,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  Linking,
} from "react-native";
import axios from "axios";
import * as Location from "expo-location";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors } from "../../constants/Colors";

const API_KEY = process.env.EXPO_PUBLIC_GOOGLE_MAP_KEY;
const RADII_KM = [5, 15, 30];
const SORTS = [
  { id: "distance", label: "Nearest" },
  { id: "rating", label: "Top rated" },
];

// Great-circle distance in km between two lat/lng points.
function distanceKm(a, b) {
  const rad = (d) => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLng = rad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
}

function formatDistance(km) {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

const CATEGORIES = [
  { id: "tourist_attraction", label: "Attractions" },
  { id: "amusement_park", label: "Amusement" },
  { id: "restaurant", label: "Food" },
  { id: "museum", label: "Museums" },
  { id: "park", label: "Parks" },
  { id: "lodging", label: "Stays" },
];

// Human-readable messages for Google Places API statuses.
const STATUS_MESSAGES = {
  REQUEST_DENIED:
    "Google rejected the request. Check that the Places API is enabled for your key and billing is on.",
  OVER_QUERY_LIMIT: "Google API quota exceeded. Try again later.",
  INVALID_REQUEST: "The request to Google was invalid.",
  UNKNOWN_ERROR: "Google had a temporary problem. Please retry.",
};

function photoUrl(place) {
  const ref = place.photos?.[0]?.photo_reference;
  if (!ref || !API_KEY) return null;
  return `https://maps.googleapis.com/maps/api/place/photo?maxwidth=600&photoreference=${ref}&key=${API_KEY}`;
}

async function getCoords() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== "granted") {
    throw new Error(
      "Location permission was denied. Enable it in settings to see places near you.",
    );
  }
  try {
    // A fresh GPS fix can hang indefinitely (emulators, indoors), so cap the wait.
    const pos = await Promise.race([
      Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("location timeout")), 10000),
      ),
    ]);
    return pos.coords;
  } catch {
    // Emulators and weak GPS often fail here; fall back to the last known fix.
    const last = await Location.getLastKnownPositionAsync();
    if (last) return last.coords;
    throw new Error(
      "Could not determine your location. Turn on location services and retry.",
    );
  }
}

async function fetchNearbyPlaces({ latitude, longitude }, type, radiusKm) {
  if (!API_KEY) {
    throw new Error("Google Maps API key is missing (EXPO_PUBLIC_GOOGLE_MAP_KEY).");
  }
  const { data } = await axios.get(
    "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
    {
      params: {
        location: `${latitude},${longitude}`,
        radius: radiusKm * 1000,
        type,
        key: API_KEY,
      },
      timeout: 15000,
    },
  );

  if (data.status === "OK") return data.results;
  if (data.status === "ZERO_RESULTS") return [];
  // Log status only — never the URL, which contains the API key.
  console.warn("Places API status:", data.status, data.error_message || "");
  throw new Error(
    STATUS_MESSAGES[data.status] ||
      data.error_message ||
      `Places API error: ${data.status}`,
  );
}

function PlaceCard({ place }) {
  const uri = photoUrl(place);
  const open = place.business_status === "OPERATIONAL";
  const openNow = place.opening_hours?.open_now;

  const openInMaps = () => {
    const { lat, lng } = place.geometry?.location || {};
    if (lat == null) return;
    Linking.openURL(
      `https://www.google.com/maps/search/?api=1&query=${lat},${lng}&query_place_id=${place.place_id}`,
    );
  };

  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.85} onPress={openInMaps}>
      {uri ? (
        <Image source={{ uri }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Text style={styles.noImageText}>No photo</Text>
        </View>
      )}
      <Text style={styles.cardTitle} numberOfLines={2}>
        {place.name}
      </Text>
      <Text style={styles.cardAddress} numberOfLines={2}>
        {place.vicinity}
      </Text>
      <View style={styles.metaRow}>
        {place.rating != null && (
          <Text style={styles.rating}>
            ★ {place.rating.toFixed(1)}
            {place.user_ratings_total ? ` (${place.user_ratings_total})` : ""}
          </Text>
        )}
        {place.distanceKm != null && (
          <Text style={styles.distance}>{formatDistance(place.distanceKm)}</Text>
        )}
        {place.business_status && (
          <Text
            style={[
              styles.status,
              open && openNow !== false ? styles.open : styles.closed,
            ]}
          >
            {!open ? "Closed temporarily" : openNow === false ? "Closed now" : "Open"}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function Discover() {
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [coords, setCoords] = useState(null);
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [radiusKm, setRadiusKm] = useState(RADII_KM[1]);
  const [sort, setSort] = useState("distance");
  const [openOnly, setOpenOnly] = useState(false);
  const requestId = useRef(0); // ignore stale responses when switching categories fast

  const load = useCallback(
    async ({
      forceLocation = false,
      type = category,
      radius = radiusKm,
      pull = false,
    } = {}) => {
      const id = ++requestId.current;
      setError(null);
      pull ? setRefreshing(true) : setLoading(true);
      try {
        const position = !forceLocation && coords ? coords : await getCoords();
        if (id !== requestId.current) return;
        setCoords(position);
        const results = await fetchNearbyPlaces(position, type, radius);
        if (id !== requestId.current) return;
        setPlaces(results);
      } catch (e) {
        if (id !== requestId.current) return;
        setPlaces([]);
        setError(
          e.response
            ? `Network error (${e.response.status}). Please retry.`
            : e.message || "Something went wrong.",
        );
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    },
    [category, coords, radiusKm],
  );

  // Distance, "open now" filter and sorting are applied client-side.
  const visiblePlaces = useMemo(() => {
    let list = places.map((p) => {
      const loc = p.geometry?.location;
      return coords && loc
        ? {
            ...p,
            distanceKm: distanceKm(coords, { latitude: loc.lat, longitude: loc.lng }),
          }
        : p;
    });
    if (openOnly) {
      list = list.filter(
        (p) => p.business_status === "OPERATIONAL" && p.opening_hours?.open_now !== false,
      );
    }
    return list.sort((a, b) =>
      sort === "rating"
        ? (b.rating ?? 0) - (a.rating ?? 0)
        : (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity),
    );
  }, [places, coords, openOnly, sort]);

  useEffect(() => {
    load({ forceLocation: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSelectCategory = (id) => {
    if (id === category) return;
    setCategory(id);
    load({ type: id });
  };

  const onSelectRadius = (km) => {
    if (km === radiusKm) return;
    setRadiusKm(km);
    load({ radius: km });
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <Text style={styles.title}>Discover Nearby</Text>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.chips}
        contentContainerStyle={styles.chipsContent}
      >
        {CATEGORIES.map((c) => (
          <TouchableOpacity
            key={c.id}
            onPress={() => onSelectCategory(c.id)}
            style={[styles.chip, category === c.id && styles.chipActive]}
          >
            <Text
              style={[styles.chipText, category === c.id && styles.chipTextActive]}
            >
              {c.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <View style={styles.controls}>
        {SORTS.map((s) => (
          <TouchableOpacity
            key={s.id}
            onPress={() => setSort(s.id)}
            style={[styles.chipSmall, sort === s.id && styles.chipActive]}
          >
            <Text style={[styles.chipText, sort === s.id && styles.chipTextActive]}>
              {s.label}
            </Text>
          </TouchableOpacity>
        ))}
        <TouchableOpacity
          onPress={() => setOpenOnly((v) => !v)}
          hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          accessibilityRole="button"
          accessibilityState={{ selected: openOnly }}
          style={[styles.chipSmall, openOnly && styles.chipActive]}
        >
          <Text style={[styles.chipText, openOnly && styles.chipTextActive]}>
            {openOnly ? "✓ Open now" : "Open now"}
          </Text>
        </TouchableOpacity>
        <View style={styles.lineBreak} />
        {RADII_KM.map((km) => (
          <TouchableOpacity
            key={km}
            onPress={() => onSelectRadius(km)}
            style={[styles.chipSmall, radiusKm === km && styles.chipActive]}
          >
            <Text style={[styles.chipText, radiusKm === km && styles.chipTextActive]}>
              {km} km
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.PRIMARY} style={styles.loader} />
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity
            style={styles.retry}
            onPress={() => load({ forceLocation: true })}
          >
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={visiblePlaces}
          keyExtractor={(item) => item.place_id}
          renderItem={({ item }) => <PlaceCard place={item} />}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => load({ forceLocation: true, pull: true })}
            />
          }
          ListEmptyComponent={
            <Text style={styles.empty}>
              {openOnly
                ? "Nothing open right now. Turn off “Open now” or widen the radius."
                : `No places found within ${radiusKm} km.`}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
    paddingTop: 10,
    paddingHorizontal: 20,
  },
  title: { fontFamily: "outfit-Bold", fontSize: 28, marginBottom: 12 },
  // Fixed height + no shrink: on iOS a horizontal ScrollView sharing a column with
  // a FlatList can be squeezed to nothing, which made the chips clip and overlap.
  chips: { flexGrow: 0, flexShrink: 0, height: 44, marginBottom: 8 },
  chipsContent: { gap: 8, paddingRight: 20, alignItems: "center" },
  controls: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 14,
  },
  // Zero-height full-width item: forces the radius chips onto their own row.
  lineBreak: { width: "100%", height: 0 },
  chip: {
    height: 40,
    paddingHorizontal: 16,
    borderRadius: 20,
    justifyContent: "center",
    backgroundColor: Colors.LIGHT_GRAY,
  },
  chipSmall: {
    height: 34,
    paddingHorizontal: 14,
    borderRadius: 17,
    justifyContent: "center",
    backgroundColor: Colors.LIGHT_GRAY,
  },
  chipActive: { backgroundColor: Colors.PRIMARY },
  distance: { fontFamily: "outfit", fontSize: 14, color: Colors.GRAY },
  chipText: { fontFamily: "outfit-Medium", fontSize: 14, color: "#333" },
  chipTextActive: { color: Colors.WHITE },
  list: { paddingBottom: 30 },
  card: {
    marginBottom: 15,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.LIGHT_GRAY,
  },
  image: { width: "100%", height: 140 },
  noImage: { backgroundColor: "#ddd", justifyContent: "center", alignItems: "center" },
  noImageText: { fontFamily: "outfit", color: Colors.GRAY },
  cardTitle: {
    paddingHorizontal: 12,
    paddingTop: 10,
    fontFamily: "outfit-Medium",
    fontSize: 16,
    color: "#333",
  },
  cardAddress: {
    paddingHorizontal: 12,
    paddingTop: 2,
    fontFamily: "outfit",
    fontSize: 14,
    color: "#666",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 12,
  },
  rating: { fontFamily: "outfit-Medium", fontSize: 14, color: "#b8860b" },
  status: { fontFamily: "outfit", fontSize: 14 },
  open: { color: "green" },
  closed: { color: "red" },
  loader: { flex: 1, justifyContent: "center" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  errorText: {
    fontFamily: "outfit",
    fontSize: 15,
    color: "#b00020",
    textAlign: "center",
    marginBottom: 16,
  },
  retry: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 10,
  },
  retryText: { color: Colors.WHITE, fontFamily: "outfit-Medium", fontSize: 15 },
  empty: { fontFamily: "outfit", textAlign: "center", marginTop: 40, color: Colors.GRAY },
});
