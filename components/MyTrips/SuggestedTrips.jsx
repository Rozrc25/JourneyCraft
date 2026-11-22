import {
  View,
  Text,
  FlatList,
  ImageBackground,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";
import {
  getSuggestions,
  suggestionPhotoUrl,
  tripsSignature,
} from "../../utils/suggestions";

const CARD_WIDTH = 230;

function SkeletonCard() {
  return <View style={[styles.card, styles.skeleton]} />;
}

function SuggestionCard({ item, onPress }) {
  const uri = suggestionPhotoUrl(item.photoRef);
  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => onPress(item)} style={styles.card}>
      <ImageBackground
        source={uri ? { uri } : undefined}
        style={styles.image}
        imageStyle={styles.imageRadius}
      >
        {!uri && <Text style={styles.placeholderEmoji}>🌍</Text>}
        <View style={styles.shade} />
        <View style={styles.topRow}>
          {item.tag ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>{item.tag}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.bottom}>
          <Text style={styles.destination} numberOfLines={2}>
            {item.destination}
          </Text>
          {item.reason ? (
            <Text style={styles.reason} numberOfLines={2}>
              {item.reason}
            </Text>
          ) : null}
          <View style={styles.footer}>
            <Text style={styles.meta} numberOfLines={1}>
              {[item.idealDays ? `${item.idealDays} days` : null, item.bestTime]
                .filter(Boolean)
                .join(" · ")}
            </Text>
            <View style={styles.plan}>
              <Text style={styles.planText}>Plan it</Text>
            </View>
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

/**
 * "Suggested for you": destinations picked by AI from the user's planned trips.
 * `trips` are the parsed trips from My Trip; `onPick(suggestion)` starts a prefilled trip.
 */
export default function SuggestedTrips({ trips, userKey, onPick }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const requestId = useRef(0);

  const signature = useMemo(() => tripsSignature(trips), [trips]);

  const load = useCallback(
    async (force = false) => {
      const id = ++requestId.current;
      setLoading(true);
      setError(false);
      try {
        const result = await getSuggestions(trips, { userKey, force });
        if (id !== requestId.current) return; // a newer request superseded this one
        setItems(result);
      } catch (e) {
        if (id !== requestId.current) return;
        console.warn("Could not load suggestions:", e?.message);
        setError(true);
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [signature, userKey],
  );

  // Regenerates only when the user's planned destinations change (otherwise cached).
  useEffect(() => {
    load(false);
  }, [load]);

  if (!trips || trips.length === 0) return null;

  const basedOn = trips
    .slice(0, 2)
    .map((t) => t.name.split(/,| - /)[0].trim())
    .join(" & ");

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <View style={styles.headerText}>
          <Text style={styles.title}>Suggested for you ✨</Text>
          <Text style={styles.subtitle} numberOfLines={1}>
            Because you planned {basedOn}
          </Text>
        </View>
        <TouchableOpacity
          onPress={() => load(true)}
          disabled={loading}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityLabel="Refresh suggestions"
        >
          <Ionicons
            name="refresh"
            size={20}
            color={loading ? Colors.GRAY : Colors.PRIMARY}
          />
        </TouchableOpacity>
      </View>

      {loading ? (
        <FlatList
          horizontal
          scrollEnabled={false}
          data={[1, 2, 3]}
          keyExtractor={(i) => String(i)}
          renderItem={() => <SkeletonCard />}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
        />
      ) : error || items.length === 0 ? (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>
            We couldn't load suggestions right now.
          </Text>
          <TouchableOpacity onPress={() => load(true)}>
            <Text style={styles.retry}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={items}
          keyExtractor={(item) => item.destination}
          renderItem={({ item }) => <SuggestionCard item={item} onPress={onPick} />}
          ItemSeparatorComponent={() => <View style={styles.gap} />}
          snapToInterval={CARD_WIDTH + 12}
          decelerationRate="fast"
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 26 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  headerText: { flex: 1, paddingRight: 12 },
  title: { fontFamily: "outfit-Bold", fontSize: 20, color: Colors.PRIMARY },
  subtitle: { fontFamily: "outfit", fontSize: 13, color: Colors.GRAY, marginTop: 2 },
  gap: { width: 12 },
  card: { width: CARD_WIDTH, height: 290, borderRadius: 22, backgroundColor: "#222" },
  skeleton: { backgroundColor: Colors.LIGHT_GRAY },
  image: {
    height: 290,
    justifyContent: "space-between",
    overflow: "hidden",
    borderRadius: 22,
  },
  imageRadius: { borderRadius: 22 },
  placeholderEmoji: { position: "absolute", alignSelf: "center", top: 80, fontSize: 52 },
  // Light overall tint; the text block below adds its own stronger scrim.
  shade: { ...StyleSheet.absoluteFillObject, backgroundColor: "rgba(0,0,0,0.15)" },
  // Absolute so the chip is pinned to the top-left whatever the text block's height.
  topRow: { position: "absolute", top: 0, left: 0, right: 0, flexDirection: "row", padding: 14 },
  tag: {
    backgroundColor: "rgba(255,255,255,0.92)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: { fontFamily: "outfit-Bold", fontSize: 12, color: Colors.PRIMARY },
  // Dark panel behind the text so it stays readable on bright photos.
  bottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    gap: 3,
    padding: 14,
    backgroundColor: "rgba(0,0,0,0.55)",
  },
  destination: { fontFamily: "outfit-Bold", fontSize: 21, color: "#fff" },
  reason: { fontFamily: "outfit", fontSize: 13, color: "rgba(255,255,255,0.92)" },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 8,
  },
  meta: { flex: 1, fontFamily: "outfit-Medium", fontSize: 12, color: "#fff", paddingRight: 8 },
  plan: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 14,
  },
  planText: { fontFamily: "outfit-Bold", fontSize: 12, color: Colors.PRIMARY },
  errorBox: {
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 16,
    padding: 18,
    alignItems: "center",
    gap: 8,
  },
  errorText: { fontFamily: "outfit", fontSize: 14, color: Colors.GRAY },
  retry: { fontFamily: "outfit-Bold", fontSize: 14, color: Colors.PRIMARY },
});
