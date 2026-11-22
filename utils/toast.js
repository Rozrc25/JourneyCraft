import { Alert, Platform, ToastAndroid } from "react-native";

// ToastAndroid only exists on Android; show a native alert on iOS instead.
export function showToast(message) {
  if (Platform.OS === "android") {
    ToastAndroid.show(String(message), ToastAndroid.LONG);
  } else {
    Alert.alert(String(message));
  }
}
