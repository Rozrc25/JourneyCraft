import { ActivityIndicator, View } from "react-native";
import { useEffect, useState } from "react";
import Login from "../components/Login";
import { useFonts } from "expo-font";
import { onAuthStateChanged, User } from "firebase/auth";
import { auth } from "./../configs/FirebaseConfig";
import { Redirect } from "expo-router";

export default function Index() {
  useFonts({
    outfit: require("./../assets/fonts/Outfit-Regular.ttf"),
    "outfit-Bold": require("./../assets/fonts/Outfit-Bold.ttf"),
    "outfit-Medium": require("./../assets/fonts/Outfit-Medium.ttf"),
  });

  // undefined = Firebase is still restoring the saved session from storage.
  // Reading auth.currentUser synchronously returns null on a cold start,
  // which is what sent signed-in users back to the Login screen.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, setUser);
    return unsubscribe;
  }, []);

  if (user === undefined) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {user ? <Redirect href={"/mytrip"} /> : <Login />}
    </View>
  );
}
