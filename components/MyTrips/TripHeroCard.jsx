import { View, Text, ImageBackground, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";

const CHIP_COLORS = {
  upcoming: { bg: "#ffffff", text: "#111" },
  live: { bg: "#1e8e3e", text: "#fff" },
  past: { bg: "rgba(255,255,255,0.85)", text: "#555" },
  none: { bg: "transparent", text: "transparent" },
};

/** Large featured card for the user's next (or most recent) trip. */
export default function TripHeroCard({ trip, onPress, onDelete }) {
  const chip = CHIP_COLORS[trip.status.kind];

  return (
    <TouchableOpacity activeOpacity={0.92} onPress={onPress} style={styles.card}>
      <ImageBackground
        source={trip.photoUri ? { uri: trip.photoUri } : undefined}
        style={styles.image}
        imageStyle={styles.imageRadius}
      >
        {!trip.photoUri && <Text style={styles.placeholderEmoji}>🌍</Text>}
        <View style={styles.shade} />

        <View style={styles.topRow}>
          {trip.status.label ? (
            <View style={[styles.chip, { backgroundColor: chip.bg }]}>
              <Text style={[styles.chipText, { color: chip.text }]}>{trip.status.label}</Text>
            </View>
          ) : (
            <View />
          )}
          <TouchableOpacity
            onPress={onDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.iconButton}
            accessibilityLabel="Delete trip"
          >
            <Ionicons name="trash-outline" size={18} color="#fff" />
          </TouchableOpacity>
        </View>

        <View style={styles.bottom}>
          <Text style={styles.name} numberOfLines={2}>
            {trip.name}
          </Text>
          <Text style={styles.meta}>
            {trip.dateRange}
            {trip.days ? `  ·  ${trip.days} days` : ""}
          </Text>
          <View style={styles.footerRow}>
            {trip.traveler ? (
              <Text style={styles.traveler}>
                {trip.travelerIcon} {trip.traveler}
              </Text>
            ) : (
              <View />
            )}
            <View style={styles.cta}>
              <Text style={styles.ctaText}>View plan</Text>
              <Ionicons name="arrow-forward" size={14} color={Colors.PRIMARY} />
            </View>
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    backgroundColor: "#222",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  image: {
    height: 300,
    justifyContent: "space-between",
    padding: 16,
    overflow: "hidden",
    borderRadius: 24,
  },
  imageRadius: { borderRadius: 24 },
  placeholderEmoji: {
    position: "absolute",
    alignSelf: "center",
    top: 90,
    fontSize: 64,
  },
  // Darkens the photo so the white text stays readable on bright images.
  shade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.32)",
  },
  // Absolute top/bottom blocks: more predictable than space-between inside ImageBackground.
  topRow: {
    position: "absolute",
    top: 16,
    left: 16,
    right: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 14 },
  chipText: { fontFamily: "outfit-Bold", fontSize: 13 },
  iconButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottom: { position: "absolute", bottom: 16, left: 16, right: 16, gap: 4 },
  name: { fontFamily: "outfit-Bold", fontSize: 28, color: "#fff" },
  meta: { fontFamily: "outfit-Medium", fontSize: 15, color: "rgba(255,255,255,0.92)" },
  footerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  traveler: { fontFamily: "outfit-Medium", fontSize: 14, color: "#fff" },
  cta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
  },
  ctaText: { fontFamily: "outfit-Bold", fontSize: 13, color: Colors.PRIMARY },
});
