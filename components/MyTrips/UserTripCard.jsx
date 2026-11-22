import { View, Text, Image, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";

const TONES = {
  upcoming: { bg: "#e8f0fe", text: "#1a56c4" },
  live: { bg: "#e6f4ea", text: "#1e8e3e" },
  past: { bg: "#f1f1f1", text: "#777" },
};

/** Compact row card for a trip in the "All trips" list. */
export default function UserTripCard({ trip, onPress, onDelete }) {
  const tone = TONES[trip.status.kind];

  return (
    <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={styles.card}>
      {trip.photoUri ? (
        <Image source={{ uri: trip.photoUri }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.noImage]}>
          <Text style={styles.noImageEmoji}>🌍</Text>
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {trip.name}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {trip.dateRange}
        </Text>
        <View style={styles.tagRow}>
          {trip.status.label && tone ? (
            <View style={[styles.tag, { backgroundColor: tone.bg }]}>
              <Text style={[styles.tagText, { color: tone.text }]}>{trip.status.label}</Text>
            </View>
          ) : null}
          {trip.traveler ? (
            <Text style={styles.traveler} numberOfLines={1}>
              {trip.travelerIcon} {trip.traveler}
            </Text>
          ) : null}
        </View>
      </View>

      <TouchableOpacity
        onPress={onDelete}
        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        accessibilityLabel="Delete trip"
        style={styles.delete}
      >
        <Ionicons name="trash-outline" size={20} color={Colors.GRAY} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    backgroundColor: Colors.WHITE,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#eee",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  image: { width: 82, height: 82, borderRadius: 14, marginRight: 14 },
  noImage: { backgroundColor: Colors.LIGHT_GRAY, alignItems: "center", justifyContent: "center" },
  noImageEmoji: { fontSize: 30 },
  info: { flex: 1, gap: 3 },
  name: { fontFamily: "outfit-Bold", fontSize: 17, color: Colors.PRIMARY },
  meta: { fontFamily: "outfit", fontSize: 13, color: Colors.GRAY },
  tagRow: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 2 },
  tag: { paddingHorizontal: 9, paddingVertical: 3, borderRadius: 10 },
  tagText: { fontFamily: "outfit-Bold", fontSize: 11 },
  traveler: { flexShrink: 1, fontFamily: "outfit", fontSize: 12, color: Colors.GRAY },
  delete: { paddingLeft: 10, paddingVertical: 6 },
});
