import { Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useContext, useEffect, useState } from "react";
import { useNavigation, useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { lightHeader } from "../../constants/headerOptions";
import { SelectTravelerList } from "../../constants/Options";
import OptionCard from "../../components/CreateTrip/OptionCard";
import { CreateTripContext } from "../../context/CreateTripContext";
import { showToast } from "../../utils/toast";

export default function SelectTraveler() {
  const navigation = useNavigation();
  const router = useRouter();
  const [selectedTraveler, setSelectedTraveler] = useState();
  const { tripData, setTripData } = useContext(CreateTripContext);

  useEffect(() => {
    navigation.setOptions(lightHeader());
  }, []);

  useEffect(() => {
    setTripData({ ...tripData, travelerCount: selectedTraveler });
  }, [selectedTraveler]);

  const onContinue = () => {
    if (!selectedTraveler) {
      showToast("Select who is traveling");
      return;
    }
    router.push("/create-trip/select-dates");
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <Text style={styles.title}>Who's Traveling</Text>
      <Text style={styles.subtitle}>Choose Your Traveler</Text>

      <FlatList
        style={styles.list}
        data={SelectTravelerList}
        keyExtractor={(item) => String(item.id)}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => setSelectedTraveler(item)}
            style={styles.option}
          >
            <OptionCard option={item} selectedOption={selectedTraveler} />
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity onPress={onContinue} style={styles.button}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 25,
    paddingTop: 5,
    paddingBottom: 15,
  },
  title: { fontSize: 30, fontFamily: "outfit-Bold", color: Colors.PRIMARY },
  subtitle: {
    fontSize: 22,
    fontFamily: "outfit-Bold",
    color: Colors.PRIMARY,
    marginTop: 15,
  },
  list: { flex: 1, marginTop: 5 },
  option: { marginVertical: 8 },
  button: {
    padding: 15,
    backgroundColor: Colors.PRIMARY,
    borderRadius: 15,
    marginTop: 10,
  },
  buttonText: {
    textAlign: "center",
    color: Colors.WHITE,
    fontFamily: "outfit-Medium",
    fontSize: 18,
  },
});
