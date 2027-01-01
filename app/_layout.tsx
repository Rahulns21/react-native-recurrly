import { ClerkProvider, useAuth, useUser } from "@clerk/expo";
import { tokenCache } from "@clerk/expo/token-cache";
import "@/global.css";
import {
  router,
  SplashScreen,
  Stack,
  useGlobalSearchParams,
  usePathname,
  useRootNavigationState,
  useSegments,
} from "expo-router";
import { useFonts } from "expo-font";
import { useEffect, useRef } from "react";
import { PostHogProvider } from "posthog-react-native";
import { posthog } from "@/lib/posthog";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

if (!publishableKey) {
  throw new Error(
    "Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY. Add your key to .env.local.\nRun: 1) clerk auth login  2) clerk link  3) clerk env pull — then restart the dev server.",
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    "sans-regular": require("../assets/fonts/PlusJakartaSans-Regular.ttf"),
    "sans-light": require("../assets/fonts/PlusJakartaSans-Light.ttf"),
    "sans-medium": require("../assets/fonts/PlusJakartaSans-Medium.ttf"),
    "sans-bold": require("../assets/fonts/PlusJakartaSans-Bold.ttf"),
    "sans-semibold": require("../assets/fonts/PlusJakartaSans-SemiBold.ttf"),
    "sans-extrabold": require("../assets/fonts/PlusJakartaSans-ExtraBold.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) return null;

  const appTree = (
    <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
      <AuthGate />
    </ClerkProvider>
  );

  return posthog ? (
    <PostHogProvider client={posthog}>{appTree}</PostHogProvider>
  ) : (
    appTree
  );
}

function AuthGate() {
  const { isLoaded, isSignedIn } = useAuth();
  const segments = useSegments();
  const navigationState = useRootNavigationState();
  const { user } = useUser();
  const identifiedUserId = useRef<string | null>(null);
  const pathname = usePathname();
  const params = useGlobalSearchParams();

  // Expo Router does not autocapture navigation, so record each screen view manually.
  const paramsKey = JSON.stringify(params);
  useEffect(() => {
    if (!navigationState?.key) return;
    posthog?.screen(pathname, params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, paramsKey, navigationState?.key]);

  // Identify with the stable Clerk user id once the user is known; reset on sign-out.
  useEffect(() => {
    if (!isLoaded) return;

    if (isSignedIn && user?.id) {
      if (identifiedUserId.current === user.id) return;
      identifiedUserId.current = user.id;
      const email = user.primaryEmailAddress?.emailAddress;
      const name = user.fullName ?? user.username;
      posthog?.identify(user.id, {
        ...(email ? { email } : {}),
        ...(name ? { name } : {}),
      });
      posthog?.logger.info("auth_session_identified", {
        auth_provider: "clerk",
      });
    } else if (!isSignedIn && identifiedUserId.current) {
      identifiedUserId.current = null;
      posthog?.logger.info("auth_session_cleared", { auth_provider: "clerk" });
      posthog?.reset();
    }
  }, [isLoaded, isSignedIn, user]);

  useEffect(() => {
    if (!isLoaded || !navigationState?.key) return;

    const inAuthGroup = segments[0] === "(auth)";
    const inOnboarding = segments[0] === "onboarding";

    if (!isSignedIn && !inAuthGroup && !inOnboarding) {
      router.replace("/(auth)/sign-in");
    } else if (isSignedIn && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isLoaded, isSignedIn, segments, navigationState?.key]);

  if (!isLoaded) return null;

  return <Stack screenOptions={{ headerShown: false }} />;
}

export const unstable_settings = {
  initialRouteName: "(tabs)",
};
