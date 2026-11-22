import { View, Text, TouchableOpacity, Linking, StyleSheet } from "react-native";
import React from "react";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Colors } from "../../constants/Colors";
import { mapsUrl } from "../../utils/tripPlan";
import PlaceThumb from "./PlaceThumb";

export const Disclaimer = ({ text }) => (
  <Text style={styles.disclaimer}>{text}</Text>
);

/** Hotel recommendations as full-width cards. */
export default function HotelsTab({ hotels, area }) {
  if (hotels.length === 0) {
    return <Text style={styles.empty}>No hotel recommendations for this trip.</Text>;
  }

  return (
    <View style={styles.wrap}>
      {hotels.map((h, i) => (
        <View key={i} style={styles.card}>
          <PlaceThumb
            query={[h.name, area].filter(Boolean).join(", ")}
            style={styles.image}
            emoji="🏨"
          />
          <View style={styles.body}>
            <View style={styles.titleRow}>
              <Text style={styles.name} numberOfLines={2}>
                {h.name}
              </Text>
              {h.rating ? (
                <View style={styles.rating}>
                  <Ionicons name="star" size={12} color="#b8860b" />
                  <Text style={styles.ratingText}>{h.rating}</Text>
                </View>
              ) : null}
            </View>
            {h.address ? (
              <Text style={styles.address} numberOfLines={2}>
                📍 {h.address}
              </Text>
            ) : null}
            {h.description ? (
              <Text style={styles.description} numberOfLines={3}>
                {h.description}
              </Text>
            ) : null}
            <View style={styles.footer}>
              {h.price ? <Text style={styles.price}>{h.price}</Text> : <View />}
              <TouchableOpacity
                onPress={() =>
                  Linking.openURL(mapsUrl({ name: h.name, area, geo: h.geo }))
                }
                style={styles.mapButton}
              >
                <Ionicons name="navigate" size={13} color={Colors.WHITE} />
                <Text style={styles.mapButtonText}>View on map</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      ))}
      <Disclaimer text="Hotels and prices are AI suggestions. Check availability and current rates before booking." />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 14 },
  empty: { fontFamily: "outfit", color: Colors.GRAY, textAlign: "center", marginTop: 30 },
  card: {
    borderRadius: 20,
    backgroundColor: Colors.WHITE,
    borderWidth: 1,
    borderColor: "#eee",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  image: { width: "100%", height: 170 },
  body: { padding: 14, gap: 6 },
  titleRow: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 10 },
  name: { flex: 1, fontFamily: "outfit-Bold", fontSize: 17, color: Colors.PRIMARY },
  rating: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "#fff6dd",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  ratingText: { fontFamily: "outfit-Bold", fontSize: 12, color: "#8a6508" },
  address: { fontFamily: "outfit", fontSize: 13, color: Colors.GRAY },
  description: { fontFamily: "outfit", fontSize: 13, lineHeight: 18, color: "#555" },
  footer: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 6 },
  price: { flex: 1, fontFamily: "outfit-Bold", fontSize: 15, color: Colors.PRIMARY, paddingRight: 10 },
  mapButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
  },
  mapButtonText: { fontFamily: "outfit-Bold", fontSize: 12, color: Colors.WHITE },
  disclaimer: {
    fontFamily: "outfit",
    fontSize: 12,
    color: Colors.GRAY,
    textAlign: "center",
    marginTop: 4,
  },
});
