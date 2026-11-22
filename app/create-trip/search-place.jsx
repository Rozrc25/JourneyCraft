import { StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import React, { useContext, useEffect } from "react";
import { useNavigation, useRouter } from "expo-router";
import { Colors } from "../../constants/Colors";
import { lightHeader } from "../../constants/headerOptions";
import { GooglePlacesAutocomplete } from "react-native-google-places-autocomplete";
import { CreateTripContext } from "./../../context/CreateTripContext";

export default function SearchPlace() {
  const navigation = useNavigation();
  const { setTripData } = useContext(CreateTripContext);
  const router = useRouter();

  useEffect(() => {
    navigation.setOptions(lightHeader("Search Place"));
  }, []);

  return (
    <SafeAreaView style={styles.container} edges={["bottom", "left", "right"]}>
      <GooglePlacesAutocomplete
        placeholder="Search Your Destination"
        fetchDetails={true}
        onFail={(error) => console.error("Places API error:", error)}
        onTimeout={() => console.warn("Places request timed out")}
        onPress={(data, details = null) => {
          setTripData({
            locationInfo: {
              name: data.description,
              coordinates: details?.geometry?.location,
              photoRef: details?.photos?.[0]?.photo_reference,
              url: details?.url,
            },
          });
          router.push("/create-trip/select-Traveler");
        }}
        query={{
          key: process.env.EXPO_PUBLIC_GOOGLE_MAP_KEY,
          language: "en",
        }}
        textInputProps={{
          placeholderTextColor: Colors.GRAY,
          autoCorrect: false,
        }}
        styles={{
          container: { flex: 1 },
          textInputContainer: {
            marginTop: 10,
            backgroundColor: Colors.WHITE,
          },
          textInput: {
            height: 50,
            paddingHorizontal: 15,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: Colors.GRAY,
            backgroundColor: Colors.WHITE,
            color: Colors.PRIMARY,
            fontFamily: "outfit",
            fontSize: 16,
          },
          listView: { backgroundColor: Colors.WHITE },
          row: { backgroundColor: Colors.WHITE, paddingVertical: 14 },
          description: { color: Colors.PRIMARY, fontFamily: "outfit" },
          separator: { backgroundColor: Colors.LIGHT_GRAY },
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.WHITE,
    paddingHorizontal: 20,
    paddingTop: 5,
  },
});
