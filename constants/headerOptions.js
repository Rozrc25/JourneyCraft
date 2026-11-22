import { Colors } from "./Colors";

// Opaque white header for the create-trip flow. Because the header is not
// transparent, screen content starts below it on every device (notch included),
// so screens don't need hard-coded top margins.
export const lightHeader = (title = "") => ({
  headerShown: true,
  headerTransparent: false,
  headerTitle: title,
  headerShadowVisible: false,
  headerStyle: { backgroundColor: Colors.WHITE },
  headerTintColor: Colors.PRIMARY,
  headerBackButtonDisplayMode: "minimal",
  headerTitleStyle: { fontFamily: "outfit-Medium" },
});
