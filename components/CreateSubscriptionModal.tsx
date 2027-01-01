import { icons } from "@/constants/icons";
import { clsx } from "clsx";
import dayjs from "dayjs";
import { useState } from "react";
import { usePostHog } from "posthog-react-native";
import {
  findSubscriptionBrandIconSlug,
  findSubscriptionLocalIcon,
} from "@/lib/subscription-icons";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";

const CATEGORIES = [
  "Entertainment",
  "AI Tools",
  "Developer Tools",
  "Design",
  "Productivity",
  "Cloud",
  "Music",
  "Other",
] as const;

type SubscriptionCategory = (typeof CATEGORIES)[number];
type BillingFrequency = "Monthly" | "Yearly";

const PRICE_DECIMAL_SEPARATOR = new Intl.NumberFormat()
  .formatToParts(1.1)
  .find((part) => part.type === "decimal")?.value;

const parsePrice = (value: string): number => {
  const parts = value.trim().split(PRICE_DECIMAL_SEPARATOR ?? ".");

  if (parts.length > 2 || parts.some((part) => !/^\d+$/.test(part))) {
    return Number.NaN;
  }

  return Number(parts.join("."));
};

const CATEGORY_COLORS: Record<SubscriptionCategory, string> = {
  Entertainment: "#f5c542",
  "AI Tools": "#b8d4e3",
  "Developer Tools": "#e8def8",
  Design: "#b8e8d0",
  Productivity: "#8fd1bd",
  Cloud: "#f6eecf",
  Music: "#f5c542",
  Other: "#fff8e7",
};

interface CreateSubscriptionModalProps {
  visible: boolean;
  onClose: () => void;
  onCreate: (subscription: Subscription) => void;
}

const CreateSubscriptionModal = ({
  visible,
  onClose,
  onCreate,
}: CreateSubscriptionModalProps) => {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [frequency, setFrequency] = useState<BillingFrequency>("Monthly");
  const [category, setCategory] = useState<SubscriptionCategory>("Other");
  const posthog = usePostHog();

  const parsedPrice = parsePrice(price);
  const isValid =
    name.trim().length > 0 && Number.isFinite(parsedPrice) && parsedPrice > 0;

  const resetForm = () => {
    setName("");
    setPrice("");
    setFrequency("Monthly");
    setCategory("Other");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = () => {
    if (!isValid) {
      return;
    }

    const startDate = dayjs();
    const renewalDate = startDate.add(
      1,
      frequency === "Monthly" ? "month" : "year",
    );

    const subscription: Subscription = {
      id: `subscription-${startDate.valueOf()}-${Math.random()
        .toString(36)
        .slice(2, 8)}`,
      name: name.trim(),
      brandIconSlug: findSubscriptionBrandIconSlug(name),
      isUserAdded: true,
      price: parsedPrice,
      currency: "USD",
      category,
      frequency,
      status: "active",
      startDate: startDate.toISOString(),
      renewalDate: renewalDate.toISOString(),
      icon: findSubscriptionLocalIcon(name) ?? icons.wallet,
      billing: frequency,
      color: CATEGORY_COLORS[category],
    };

    onCreate(subscription);
    posthog?.capture("subscription_created", {
      subscription_id: subscription.id,
      subscription_name: subscription.name,
      category: subscription.category ?? null,
      billing: subscription.billing,
      price: subscription.price,
      currency: subscription.currency ?? null,
      status: subscription.status ?? null,
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView
        className="modal-overlay justify-end"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable
          className="absolute inset-0"
          onPress={handleClose}
          accessibilityRole="button"
          accessibilityLabel="Close new subscription form"
        />
        <View className="modal-container">
          <View
            className="modal-header"
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text className="modal-title">New Subscription</Text>
            <Pressable
              onPress={handleClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={8}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#F3EDD0",
              }}
            >
              <Text
                style={{
                  fontSize: 24,
                  lineHeight: 26,
                  textAlign: "center",
                  includeFontPadding: false,
                  color: "#081126",
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerClassName="modal-body"
          >
            <View className="auth-field">
              <Text className="auth-label">Name</Text>
              <TextInput
                className="auth-input"
                placeholder="Subscription name"
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
                accessibilityLabel="Subscription name"
              />
            </View>

            <View className="auth-field">
              <Text className="auth-label">Price</Text>
              <TextInput
                className="auth-input"
                placeholder="0.00"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                accessibilityLabel="Subscription price"
              />
            </View>

            <View className="auth-field">
              <Text className="auth-label">Frequency</Text>
              <View className="picker-row">
                {(["Monthly", "Yearly"] as const).map((option) => (
                  <Pressable
                    key={option}
                    className={clsx(
                      "picker-option",
                      frequency === option && "picker-option-active",
                    )}
                    onPress={() => setFrequency(option)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: frequency === option }}
                  >
                    <Text
                      className={clsx(
                        "picker-option-text",
                        frequency === option && "picker-option-text-active",
                      )}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <View className="auth-field">
              <Text className="auth-label">Category</Text>
              <View className="category-scroll">
                {CATEGORIES.map((option) => (
                  <Pressable
                    key={option}
                    className={clsx(
                      "category-chip",
                      category === option && "category-chip-active",
                    )}
                    onPress={() => setCategory(option)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: category === option }}
                  >
                    <Text
                      className={clsx(
                        "category-chip-text",
                        category === option && "category-chip-text-active",
                      )}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>

            <Pressable
              className={clsx(
                "auth-button",
                !isValid && "auth-button-disabled",
              )}
              onPress={handleSubmit}
              disabled={!isValid}
              accessibilityRole="button"
              accessibilityState={{ disabled: !isValid }}
            >
              <Text className="auth-button-text">Add Subscription</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default CreateSubscriptionModal;
