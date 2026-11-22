import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import React from "react";
import { useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";

/** Empty state shown when the user has no trips yet. */
export default function StartNewTripCard() {
  const router = useRouter();
  return (
    <View style={styles.card}>
      <Text style={styles.emoji}>🧳</Text>
      <Text style={styles.title}>No trips yet</Text>
      <Text style={styles.body}>
        Tell us where you want to go and our AI will plan your hotels, flights and a
        day-by-day itinerary in under a minute.
      </Text>
      <TouchableOpacity
        onPress={() => router.push("/create-trip/search-place")}
        style={styles.button}
      >
        <Text style={styles.buttonText}>Plan my first trip</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 30,
    padding: 28,
    alignItems: "center",
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 24,
  },
  emoji: { fontSize: 52 },
  title: {
    fontFamily: "outfit-Bold",
    fontSize: 24,
    color: Colors.PRIMARY,
    marginTop: 12,
  },
  body: {
    fontFamily: "outfit",
    fontSize: 16,
    textAlign: "center",
    color: Colors.GRAY,
    marginTop: 10,
    lineHeight: 22,
  },
  button: {
    marginTop: 22,
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 14,
    paddingHorizontal: 30,
    borderRadius: 16,
  },
  buttonText: { color: Colors.WHITE, fontFamily: "outfit-Bold", fontSize: 16 },
});
