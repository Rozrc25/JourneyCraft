import { View, Text, Image, StyleSheet } from "react-native";
import React, { useState } from "react";
import { Colors } from "../../constants/Colors";
import { usePlacePhoto } from "../../utils/places";

/** Photo for a place, found via Google Places; falls back to an emoji tile. */
export default function PlaceThumb({ query, style, emoji = "📍" }) {
  const uri = usePlacePhoto(query);
  const [failed, setFailed] = useState(false);

  if (uri && !failed) {
    return <Image source={{ uri }} style={style} onError={() => setFailed(true)} />;
  }
  return (
    <View style={[styles.placeholder, style]}>
      <Text style={styles.emoji}>{emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: Colors.LIGHT_GRAY,
    alignItems: "center",
    justifyContent: "center",
  },
  emoji: { fontSize: 24 },
});
