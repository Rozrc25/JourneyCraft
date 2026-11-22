import { View, Text, StyleSheet } from "react-native";
import React from "react";
import { Colors } from "../../constants/Colors";

export default function OptionCard({ option, selectedOption }) {
  const selected = selectedOption?.id === option.id;

  return (
    <View style={[styles.card, selected && styles.cardSelected]}>
      {/* flex: 1 lets long descriptions wrap instead of pushing the icon off the card */}
      <View style={styles.textBox}>
        <Text style={styles.title}>{option?.title}</Text>
        <Text style={styles.desc}>{option?.desc}</Text>
      </View>
      <Text style={styles.icon}>{option?.icon}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.LIGHT_GRAY,
    borderRadius: 15,
    // Reserve the border space always so selecting a card doesn't resize it.
    borderWidth: 3,
    borderColor: "transparent",
  },
  cardSelected: { borderColor: Colors.PRIMARY },
  textBox: { flex: 1, marginRight: 12 },
  title: { fontSize: 20, fontFamily: "outfit-Bold", color: Colors.PRIMARY },
  desc: { fontSize: 15, fontFamily: "outfit", color: Colors.GRAY },
  icon: { fontSize: 26, width: 40, textAlign: "center" },
});
