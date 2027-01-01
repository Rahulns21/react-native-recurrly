import { styled } from "nativewind";
import { useMemo, useState } from "react";
import { Pressable, FlatList, Text, TextInput, View } from "react-native";
import { SafeAreaView as RNSafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import SubscriptionCard from "@/components/SubscriptionCard";
import { useSubscriptions } from "@/contexts/SubscriptionsContext";

const SafeAreaView = styled(RNSafeAreaView);
const StyledIonicons = styled(Ionicons);

const Subscriptions = () => {
  const { subscriptions, deleteSubscription } = useSubscriptions();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedSubscriptionId, setExpandedSubscriptionId] = useState<
    string | null
  >(null);

  const filteredSubscriptions = useMemo(() => {
    const query = searchQuery.trim().toLocaleLowerCase();
    if (!query) {
      return subscriptions;
    }

    return subscriptions.filter((subscription) =>
      [
        subscription.name,
        subscription.plan,
        subscription.category,
        subscription.paymentMethod,
        subscription.status,
        subscription.billing,
      ].some((value) => value?.toLocaleLowerCase().includes(query)),
    );
  }, [searchQuery, subscriptions]);

  return (
    <SafeAreaView className="bg-background flex-1 p-5">
      <View className="mb-8">
        <Text className="font-sans-bold text-primary text-3xl">
          Subscriptions
        </Text>
        <Text className="font-sans-medium text-muted-foreground mt-2">
          {filteredSubscriptions.length}{" "}
          {filteredSubscriptions.length === 1
            ? "subscription"
            : "subscriptions"}
        </Text>
      </View>

      <View className="border-border bg-card mb-8 flex-row items-center rounded-2xl border px-4">
        <StyledIonicons name="search" size={20} className="text-search-muted" />
        <TextInput
          accessibilityLabel="Search subscriptions"
          className="font-sans-medium text-primary placeholder:text-search-muted h-14 flex-1 px-3"
          placeholder="Search subscriptions"
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Clear search"
            className="p-2"
            onPress={() => setSearchQuery("")}
            hitSlop={8}
          >
            <StyledIonicons
              name="close-circle"
              size={20}
              className="text-search-muted"
            />
          </Pressable>
        )}
      </View>

      <FlatList
        className="flex-1"
        data={filteredSubscriptions}
        renderItem={({ item }) => (
          <SubscriptionCard
            {...item}
            expanded={expandedSubscriptionId === item.id}
            onPress={() =>
              setExpandedSubscriptionId((currentId) =>
                currentId === item.id ? null : item.id,
              )
            }
            onDeletePress={
              item.isUserAdded ? () => deleteSubscription(item.id) : undefined
            }
          />
        )}
        keyExtractor={(item) => item.id}
        extraData={expandedSubscriptionId}
        ItemSeparatorComponent={() => <View className="h-4" />}
        showsVerticalScrollIndicator={false}
        contentContainerClassName="pb-32"
        ListEmptyComponent={
          <Text className="home-empty-state">
            {searchQuery.trim()
              ? "No subscriptions match your search"
              : "No subscriptions"}
          </Text>
        }
      />
    </SafeAreaView>
  );
};

export default Subscriptions;
