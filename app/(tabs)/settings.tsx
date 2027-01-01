import { styled } from "nativewind";
import React from "react";
import { useAuth, useUser } from "@clerk/expo";
import { ActivityIndicator, Alert, Pressable, Text } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { usePostHog } from "posthog-react-native";

const SafeAreaView = styled(RNSafeAreaView);

const Settings = () => {
  const { isLoaded, signOut } = useAuth();
  const { user } = useUser();
  const posthog = usePostHog();

  return (
    <SafeAreaView className="bg-background flex-1 p-5">
      <Text className="text-2xl font-bold">Settings</Text>
      {isLoaded && user ? (
        <>
          <Text className="mt-6 text-gray-500">
            {user.primaryEmailAddress?.emailAddress ?? "Signed in"}
          </Text>
          <Pressable
            className="mt-6 items-center rounded-xl border border-red-500 p-4"
            onPress={() => {
              // Capture before sign-out so the event is attributed before identity is reset.
              posthog?.capture("user_signed_out");
              signOut().catch(() => {
                Alert.alert(
                  "Sign out failed",
                  "Check your connection and try again.",
                );
              });
            }}
          >
            <Text className="font-semibold text-red-500">Sign Out</Text>
          </Pressable>
        </>
      ) : (
        <ActivityIndicator className="mt-6" />
      )}
    </SafeAreaView>
  );
};

export default Settings;
