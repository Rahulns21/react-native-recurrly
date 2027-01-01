import { useSignIn, useSSO } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import * as Linking from "expo-linking";
import { usePostHog } from "posthog-react-native";

const SignIn = () => {
  const posthog = usePostHog();
  const { signIn, fetchStatus } = useSignIn();
  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignIn = async () => {
    setIsLoading(true);
    setError("");
    try {
      if (signIn.status !== "complete") {
        const { error } = await signIn.password({ emailAddress, password });
        if (error) {
          setError(error.message ?? "Sign in failed.");
          posthog?.logger.warn("sign_in_failed", {
            method: "email_password",
            stage: "password",
          });
          return;
        }
      }

      if (signIn.status === "complete") {
        try {
          const { error } = await signIn.finalize({});
          if (error) {
            setError(error.message ?? "Session activation failed.");
            posthog?.logger.warn("sign_in_failed", {
              method: "email_password",
              stage: "finalize",
            });
          } else {
            posthog?.capture("user_signed_in", { method: "email_password" });
            posthog?.logger.info("sign_in_completed", {
              method: "email_password",
            });
          }
        } catch (err: any) {
          setError(err?.message ?? "Session activation failed.");
        }
      }
    } catch (err: any) {
      setError(err?.message ?? "Sign in failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const { startSSOFlow } = useSSO();

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl: Linking.createURL("hosted-auth-callback"),
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
        posthog?.capture("user_signed_in", { method: "google" });
      }
    } catch (err: any) {
      setError(err?.message ?? "Google sign in failed.");
      posthog?.logger.error("sign_in_failed", {
        method: "google",
        stage: "sso",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View className="bg-background flex-1 items-center justify-center px-6">
      <Text className="mb-2 text-3xl font-bold">Welcome back</Text>
      <Text className="mb-8 text-center text-gray-500">
        Sign in to manage your subscriptions.
      </Text>

      <TextInput
        className="mb-3 w-full rounded-xl border border-gray-300 p-4"
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={emailAddress}
        onChangeText={setEmailAddress}
      />
      <View className="mb-3 w-full flex-row items-center rounded-xl border border-gray-300">
        <TextInput
          className="flex-1 p-4"
          placeholder="Password"
          secureTextEntry={!showPassword}
          value={password}
          onChangeText={setPassword}
        />
        <Pressable
          className="p-4"
          onPress={() => setShowPassword((isVisible) => !isVisible)}
          accessibilityRole="button"
          accessibilityLabel={showPassword ? "Hide password" : "Show password"}
        >
          <Ionicons
            name={showPassword ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="#6B7280"
          />
        </Pressable>
      </View>

      {error ? <Text className="mb-3 text-red-500">{error}</Text> : null}

      <Pressable
        className="w-full items-center rounded-xl bg-blue-500 p-4"
        onPress={handleSignIn}
        disabled={isLoading || fetchStatus === "fetching"}
      >
        {isLoading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text className="font-semibold text-white">
            {signIn.status === "complete"
              ? "Retry session activation"
              : "Sign In"}
          </Text>
        )}
      </Pressable>

      <Link href="/(auth)/sign-up" asChild>
        <Pressable className="mt-4 p-4">
          <Text className="font-semibold text-blue-500">Create an account</Text>
        </Pressable>
      </Link>

      <View className="my-6 w-full flex-row items-center">
        <View className="h-px flex-1 bg-gray-300" />
        <Text className="mx-3 text-gray-500">or</Text>
        <View className="h-px flex-1 bg-gray-300" />
      </View>

      <Pressable
        className="mt-3 w-full items-center rounded-xl border border-gray-300 p-4"
        onPress={handleGoogleSignIn}
      >
        <Text className="font-semibold">Continue with Google</Text>
      </Pressable>
    </View>
  );
};

export default SignIn;
