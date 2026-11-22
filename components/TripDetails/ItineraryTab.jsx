import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import React, { useState } from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";
import { mapsUrl } from "../../utils/tripPlan";
import PlaceThumb from "./PlaceThumb";

function PlaceRow({ place, area, isLast }) {
  return (
    <View style={styles.placeRow}>
      {/* timeline rail */}
      <View style={styles.rail}>
        <View style={styles.dot} />
        {!isLast && <View style={styles.line} />}
      </View>

      <View style={styles.placeCard}>
        <PlaceThumb query={[place.name, area].filter(Boolean).join(", ")} style={styles.thumb} />
        <View style={styles.placeInfo}>
          <Text style={styles.placeName} numberOfLines={2}>
            {place.name}
          </Text>
          {place.details ? (
            <Text style={styles.placeDetails} numberOfLines={3}>
              {place.details}
            </Text>
          ) : null}
          <View style={styles.metaRow}>
            {place.travel ? <Text style={styles.meta}>⏱ {place.travel}</Text> : null}
            {place.ticket ? <Text style={styles.meta}>🎟 {place.ticket}</Text> : null}
          </View>
          <TouchableOpacity
            onPress={() => Linking.openURL(mapsUrl({ name: place.name, area, geo: place.geo }))}
            style={styles.mapButton}
          >
            <Ionicons name="navigate" size={13} color={Colors.PRIMARY} />
            <Text style={styles.mapButtonText}>Open in Maps</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

/** Day-by-day plan: collapsible days, each with a timeline of places. */
export default function ItineraryTab({ days, area }) {
  // The first day starts open so the tab never looks empty.
  const [open, setOpen] = useState(() => new Set(days.length ? [0] : []));

  if (days.length === 0) {
    return <Text style={styles.empty}>No itinerary available for this trip.</Text>;
  }

  const toggle = (i) =>
    setOpen((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });

  return (
    <View style={styles.wrap}>
      {days.map((d, i) => {
        const isOpen = open.has(i);
        return (
          <View key={i} style={styles.dayCard}>
            <TouchableOpacity activeOpacity={0.8} onPress={() => toggle(i)} style={styles.dayHeader}>
              <View style={styles.dayBadge}>
                <Text style={styles.dayBadgeText}>{d.day}</Text>
              </View>
              <View style={styles.dayTitleBox}>
                <Text style={styles.dayLabel}>Day {d.day}</Text>
                <Text style={styles.dayTitle} numberOfLines={isOpen ? 3 : 1}>
                  {d.title || `Day ${d.day}`}
                </Text>
              </View>
              <Ionicons
                name={isOpen ? "chevron-up" : "chevron-down"}
                size={20}
                color={Colors.GRAY}
              />
            </TouchableOpacity>

            {isOpen && (
              <View style={styles.dayBody}>
                {d.description ? <Text style={styles.dayDescription}>{d.description}</Text> : null}
                {d.bestTime ? (
                  <View style={styles.bestTime}>
                    <Text style={styles.bestTimeText}>🕒 Best time: {d.bestTime}</Text>
                  </View>
                ) : null}
                <View style={styles.places}>
                  {d.places.map((p, pi) => (
                    <PlaceRow key={pi} place={p} area={area} isLast={pi === d.places.length - 1} />
                  ))}
                </View>
              </View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 12 },
  empty: { fontFamily: "outfit", color: Colors.GRAY, textAlign: "center", marginTop: 30 },
  dayCard: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "#eee",
    backgroundColor: Colors.WHITE,
    overflow: "hidden",
  },
  dayHeader: { flexDirection: "row", alignItems: "center", padding: 14, gap: 12 },
  dayBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: Colors.PRIMARY,
    alignItems: "center",
    justifyContent: "center",
  },
  dayBadgeText: { fontFamily: "outfit-Bold", fontSize: 16, color: Colors.WHITE },
  dayTitleBox: { flex: 1 },
  dayLabel: { fontFamily: "outfit", fontSize: 12, color: Colors.GRAY },
  dayTitle: { fontFamily: "outfit-Bold", fontSize: 16, color: Colors.PRIMARY },
  dayBody: { paddingHorizontal: 14, paddingBottom: 14 },
  dayDescription: { fontFamily: "outfit", fontSize: 14, lineHeight: 20, color: "#444" },
  bestTime: {
    alignSelf: "flex-start",
    backgroundColor: Colors.LIGHT_GRAY,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 10,
  },
  bestTimeText: { fontFamily: "outfit-Medium", fontSize: 12, color: Colors.PRIMARY },
  places: { marginTop: 14 },
  placeRow: { flexDirection: "row" },
  rail: { width: 18, alignItems: "center" },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.PRIMARY,
    marginTop: 8,
  },
  line: { flex: 1, width: 2, backgroundColor: "#ddd", marginTop: 4 },
  placeCard: {
    flex: 1,
    flexDirection: "row",
    gap: 12,
    backgroundColor: "#fafafa",
    borderRadius: 14,
    padding: 10,
    marginLeft: 6,
    marginBottom: 12,
  },
  thumb: { width: 72, height: 72, borderRadius: 12 },
  placeInfo: { flex: 1, gap: 3 },
  placeName: { fontFamily: "outfit-Bold", fontSize: 15, color: Colors.PRIMARY },
  placeDetails: { fontFamily: "outfit", fontSize: 13, lineHeight: 18, color: Colors.GRAY },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 10, marginTop: 2 },
  meta: { fontFamily: "outfit-Medium", fontSize: 12, color: "#555" },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 5,
    marginTop: 6,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#ddd",
    backgroundColor: Colors.WHITE,
  },
  mapButtonText: { fontFamily: "outfit-Medium", fontSize: 12, color: Colors.PRIMARY },
});
