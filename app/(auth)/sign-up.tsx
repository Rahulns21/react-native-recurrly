import { useSignUp, useSSO } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Link } from "expo-router";
import * as Linking from "expo-linking";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";

const SignUp = () => {
  const { signUp, fetchStatus } = useSignUp();
  const { startSSOFlow } = useSSO();

  const [emailAddress, setEmailAddress] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [code, setCode] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async () => {
    setIsLoading(true);
    setError("");
    try {
      const { error } = await signUp.password({ emailAddress, password });
      if (error) {
        setError(error.message ?? "Sign up failed.");
        return;
      }
      await signUp.verifications.sendEmailCode();
      setPendingVerification(true);
    } catch (err: any) {
      setError(err?.message ?? "Sign up failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerify = async () => {
    setIsLoading(true);
    setError("");
    try {
      const { error } = await signUp.verifications.verifyEmailCode({ code });
      if (error) {
        setError(error.message ?? "Invalid code.");
        return;
      }
      await signUp.finalize({});
    } catch (err: any) {
      setError(err?.message ?? "Verification failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    const redirectUrl = Linking.createURL("hosted-auth-callback");
    try {
      const { createdSessionId, setActive } = await startSSOFlow({
        strategy: "oauth_google",
        redirectUrl,
      });
      if (createdSessionId && setActive) {
        await setActive({ session: createdSessionId });
      }
    } catch (err: any) {
      setError(err?.message ?? "Google sign up failed.");
    }
  };

  return (
    <View className="bg-background flex-1 items-center justify-center px-6">
      <Text className="mb-2 text-3xl font-bold">Create your account</Text>
      <Text className="mb-8 text-center text-gray-500">
        Start tracking recurring subscriptions.
      </Text>

      {!pendingVerification ? (
        <>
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
              accessibilityLabel={
                showPassword ? "Hide password" : "Show password"
              }
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color="#6B7280"
              />
            </Pressable>
          </View>
        </>
      ) : (
        <TextInput
          className="mb-3 w-full rounded-xl border border-gray-300 p-4"
          placeholder="Enter the code we emailed you"
          keyboardType="number-pad"
          value={code}
          onChangeText={setCode}
        />
      )}

      {error ? <Text className="mb-3 text-red-500">{error}</Text> : null}

      {pendingVerification ? (
        <Pressable
          className="w-full items-center rounded-xl bg-blue-500 p-4"
          onPress={handleVerify}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-semibold text-white">Verify email</Text>
          )}
        </Pressable>
      ) : (
        <Pressable
          className="w-full items-center rounded-xl bg-blue-500 p-4"
          onPress={handleSignUp}
          disabled={isLoading || fetchStatus === "fetching"}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="font-semibold text-white">Sign Up</Text>
          )}
        </Pressable>
      )}

      <Link href="/(auth)/sign-in" asChild>
        <Pressable className="mt-4 p-4">
          <Text className="font-semibold text-blue-500">
            Already have an account
          </Text>
        </Pressable>
      </Link>

      <View className="my-6 w-full flex-row items-center">
        <View className="h-px flex-1 bg-gray-300" />
        <Text className="mx-3 text-gray-500">or</Text>
        <View className="h-px flex-1 bg-gray-300" />
      </View>

      <Pressable
        className="w-full items-center rounded-xl border border-gray-300 p-4"
        onPress={handleGoogleSignUp}
      >
        <Text className="font-semibold">Continue with Google</Text>
      </Pressable>
    </View>
  );
};

export default SignUp;
