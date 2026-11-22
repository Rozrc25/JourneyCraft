import { Text, FlatList, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { showToast } from "../../utils/toast";
import React, { useContext, useEffect, useState } from "react";
import { useNavigation, useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { lightHeader } from "../../constants/headerOptions";
import { SelectBudgetOptions } from "../../constants/Options";
import OptionCard from "../../components/CreateTrip/OptionCard";
import { CreateTripContext } from "../../context/CreateTripContext";

export default function SelectBudget() {
  const navigation = useNavigation();
  const [selectedOption, setSelectedOption] = useState();
  const { tripData, setTripData } = useContext(CreateTripContext);
  const router = useRouter();

  useEffect(() => {
    navigation.setOptions(lightHeader());
  }, []);

  useEffect(() => {
    setTripData({
      ...tripData,
      budget: selectedOption?.title,
    });
  }, [selectedOption]);

  const onClickContinue = () => {
    if (!selectedOption) {
      showToast("Select Your Budget");
      return;
    }
    router.push("/create-trip/review-trip");
  };

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <Text style={styles.title}>Budget</Text>
      <Text style={styles.subtitle}>Choose spending habits for your trip</Text>

      <FlatList
        style={styles.list}
        data={SelectBudgetOptions}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.option}
            onPress={() => setSelectedOption(item)}
          >
            <OptionCard option={item} selectedOption={selectedOption} />
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity onPress={onClickContinue} style={styles.button}>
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
  title: { fontFamily: "outfit-Bold", fontSize: 30, color: Colors.PRIMARY },
  subtitle: {
    fontFamily: "outfit-Medium",
    fontSize: 20,
    color: Colors.PRIMARY,
    marginTop: 8,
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
