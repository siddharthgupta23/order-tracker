import { StatusBar } from "expo-status-bar";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { fetchOrders, loadCachedOrders } from "./src/api/orders";
import { CreditFooter } from "./src/components/CreditFooter";
import { OfflineBanner } from "./src/components/OfflineBanner";
import { StatusChip } from "./src/components/StatusChip";
import { MOCK_API_URL, STATUS_META, STATUS_STEPS } from "./src/constants";
import { formatCurrency, formatDate } from "./src/utils/formatters";

function AppHeader({ title, subtitle, action }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.eyebrow}>Order Tracker</Text>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
      {action}
    </View>
  );
}

function OrderCard({ order, index, onPress }) {
  const translateY = useRef(new Animated.Value(14)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: 340,
      delay: index * 70,
      useNativeDriver: true
    }).start();
    Animated.spring(translateY, {
      toValue: 0,
      delay: index * 70,
      friction: 8,
      tension: 70,
      useNativeDriver: true
    }).start();
  }, [index, opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => onPress(order)}
        style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      >
        <View style={styles.cardTopRow}>
          <View style={styles.cardTitleGroup}>
            <Text style={styles.orderId}>{order.id}</Text>
            <Text style={styles.customer}>{order.customer}</Text>
          </View>
          <StatusChip status={order.status} />
        </View>
        <Text numberOfLines={1} style={styles.items}>
          {order.items.join(" + ")}
        </Text>
        <View style={styles.cardBottomRow}>
          <Text style={styles.amount}>{formatCurrency(order.amount)}</Text>
          <Text style={styles.date}>{formatDate(order.placed_at)}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

function EmptyState({ onRefresh }) {
  return (
    <View style={styles.statePanel}>
      <Text style={styles.stateTitle}>No orders yet</Text>
      <Text style={styles.stateText}>Pull to refresh or try again when your mock API has seeded data.</Text>
      <Pressable onPress={onRefresh} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>Refresh</Text>
      </Pressable>
    </View>
  );
}

function ErrorState({ message, hasCache, onRetry }) {
  return (
    <View style={styles.statePanel}>
      <Text style={styles.stateTitle}>{hasCache ? "Showing cached orders" : "Could not load orders"}</Text>
      <Text style={styles.stateText}>{message}</Text>
      <Pressable onPress={onRetry} style={styles.primaryButton}>
        <Text style={styles.primaryButtonText}>Try again</Text>
      </Pressable>
    </View>
  );
}

function OrdersListScreen({ onSelectOrder }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [offlineMessage, setOfflineMessage] = useState("");
  const [simulateError, setSimulateError] = useState(false);

  const sortedOrders = useMemo(
    () => [...orders].sort((first, second) => new Date(second.placed_at) - new Date(first.placed_at)),
    [orders]
  );

  const loadOrders = useCallback(
    async ({ refresh = false, demoError = simulateError } = {}) => {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const nextOrders = await fetchOrders({ simulateError: demoError });
        setOrders(nextOrders);
        setError("");
        setOfflineMessage("");
      } catch (requestError) {
        const cachedOrders = await loadCachedOrders();
        if (cachedOrders.length) {
          setOrders(cachedOrders);
          setOfflineMessage("Network unavailable. Cached orders stay visible and refresh automatically when service returns.");
          setError(requestError.message);
        } else {
          setOrders([]);
          setOfflineMessage("");
          setError(requestError.message);
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [simulateError]
  );

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  useEffect(() => {
    if (!offlineMessage || simulateError) {
      return undefined;
    }

    const retry = setInterval(() => loadOrders({ refresh: true, demoError: false }), 9000);
    return () => clearInterval(retry);
  }, [loadOrders, offlineMessage, simulateError]);

  const triggerDemoError = () => {
    setSimulateError(true);
    loadOrders({ demoError: true });
  };

  const clearDemoError = () => {
    setSimulateError(false);
    loadOrders({ refresh: true, demoError: false });
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.screen}>
        <StatusBar style="dark" />
        <AppHeader title="Orders" subtitle="Fetching latest customer shipments" />
        <View style={styles.loadingWrap}>
          <ActivityIndicator color="#2563eb" size="large" />
          <Text style={styles.loadingText}>Loading orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <FlatList
        data={sortedOrders}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <AppHeader
              title="Orders"
              subtitle={`${sortedOrders.length} active records`}
              action={
                <Pressable
                  accessibilityRole="button"
                  onPress={simulateError ? clearDemoError : triggerDemoError}
                  style={[styles.demoButton, simulateError && styles.demoButtonActive]}
                >
                  <Text style={[styles.demoButtonText, simulateError && styles.demoButtonTextActive]}>
                    {simulateError ? "Restore API" : "Demo Error"}
                  </Text>
                </Pressable>
              }
            />
            <OfflineBanner visible={!!offlineMessage} message={offlineMessage} />
            {!!error && !offlineMessage && (
              <ErrorState message={error} hasCache={sortedOrders.length > 0} onRetry={() => loadOrders({ refresh: true })} />
            )}
            <View style={styles.apiPanel}>
              <Text style={styles.apiLabel}>Mock API</Text>
              <Text numberOfLines={1} style={styles.apiUrl}>
                {MOCK_API_URL}
              </Text>
            </View>
          </>
        }
        ListEmptyComponent={!error ? <EmptyState onRefresh={() => loadOrders({ refresh: true })} /> : null}
        ListFooterComponent={<CreditFooter />}
        contentContainerStyle={styles.listContent}
        renderItem={({ item, index }) => <OrderCard index={index} onPress={onSelectOrder} order={item} />}
        refreshControl={
          <RefreshControl
            onRefresh={() => loadOrders({ refresh: true })}
            refreshing={refreshing}
            tintColor="#2563eb"
          />
        }
      />
    </SafeAreaView>
  );
}

function TimelineItem({ label, description, active, complete, isLast, index }) {
  const progress = useRef(new Animated.Value(0)).current;
  const meta = STATUS_META[label] || STATUS_META.Processing;

  useEffect(() => {
    Animated.timing(progress, {
      toValue: complete || active ? 1 : 0,
      duration: 420,
      delay: index * 120,
      useNativeDriver: false
    }).start();
  }, [active, complete, index, progress]);

  const lineColor = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["#d8dee8", meta.color]
  });

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineRail}>
        <Animated.View
          style={[
            styles.timelineDot,
            {
              backgroundColor: complete || active ? meta.color : "#eef2f7",
              borderColor: complete || active ? meta.color : "#cbd5e1"
            }
          ]}
        />
        {!isLast && <Animated.View style={[styles.timelineLine, { backgroundColor: lineColor }]} />}
      </View>
      <View style={styles.timelineCopy}>
        <Text style={[styles.timelineTitle, (complete || active) && { color: "#172033" }]}>{label}</Text>
        <Text style={styles.timelineDescription}>{description}</Text>
      </View>
    </View>
  );
}

function OrderDetailScreen({ order, onBack }) {
  const steps =
    order.status === "Cancelled"
      ? ["Processing", "Cancelled"]
      : STATUS_STEPS;
  const activeIndex = steps.indexOf(order.status);

  return (
    <SafeAreaView style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.detailContent}>
        <AppHeader
          title={order.id}
          subtitle={order.customer}
          action={
            <Pressable accessibilityRole="button" onPress={onBack} style={styles.backButton}>
              <Text style={styles.backButtonText}>Back</Text>
            </Pressable>
          }
        />
        <View style={styles.detailHero}>
          <StatusChip status={order.status} />
          <Text style={styles.detailAmount}>{formatCurrency(order.amount)}</Text>
          <Text style={styles.detailDate}>Placed {formatDate(order.placed_at)}</Text>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items</Text>
          {order.items.map((item) => (
            <View key={item} style={styles.itemRow}>
              <Text style={styles.itemBullet}>+</Text>
              <Text style={styles.itemText}>{item}</Text>
            </View>
          ))}
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Status timeline</Text>
          {steps.map((step, index) => {
            const isCancelled = step === "Cancelled";
            return (
              <TimelineItem
                key={step}
                active={index === activeIndex}
                complete={isCancelled ? order.status === "Cancelled" : index <= activeIndex}
                description={
                  isCancelled
                    ? "Order stopped before fulfillment"
                    : STATUS_META[step].description
                }
                index={index}
                isLast={index === steps.length - 1}
                label={step}
              />
            );
          })}
        </View>
        <CreditFooter />
      </ScrollView>
    </SafeAreaView>
  );
}

export default function App() {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const detailOffset = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(detailOffset, {
      toValue: selectedOrder ? 1 : 0,
      duration: 260,
      useNativeDriver: true
    }).start();
  }, [detailOffset, selectedOrder]);

  if (selectedOrder) {
    return (
      <Animated.View
        style={[
          styles.appRoot,
          {
            opacity: detailOffset,
            transform: [
              {
                translateX: detailOffset.interpolate({
                  inputRange: [0, 1],
                  outputRange: [28, 0]
                })
              }
            ]
          }
        ]}
      >
        <OrderDetailScreen order={selectedOrder} onBack={() => setSelectedOrder(null)} />
      </Animated.View>
    );
  }

  return (
    <View style={styles.appRoot}>
      <OrdersListScreen onSelectOrder={setSelectedOrder} />
    </View>
  );
}

const styles = StyleSheet.create({
  appRoot: {
    backgroundColor: "#f6f8fb",
    flex: 1
  },
  screen: {
    backgroundColor: "#f6f8fb",
    flex: 1
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingTop: 16
  },
  eyebrow: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0,
    textTransform: "uppercase"
  },
  title: {
    color: "#172033",
    fontSize: 30,
    fontWeight: "900",
    marginTop: 4
  },
  subtitle: {
    color: "#64748b",
    fontSize: 14,
    marginTop: 4
  },
  listContent: {
    paddingBottom: 8
  },
  loadingWrap: {
    alignItems: "center",
    flex: 1,
    justifyContent: "center"
  },
  loadingText: {
    color: "#475569",
    fontSize: 15,
    fontWeight: "700",
    marginTop: 14
  },
  card: {
    backgroundColor: "#ffffff",
    borderColor: "#e3e8ef",
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 12,
    padding: 16,
    shadowColor: "#0f172a",
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.07,
    shadowRadius: 18
  },
  cardPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }]
  },
  cardTopRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    gap: 12,
    justifyContent: "space-between"
  },
  cardTitleGroup: {
    flex: 1
  },
  orderId: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "800"
  },
  customer: {
    color: "#172033",
    fontSize: 18,
    fontWeight: "900",
    marginTop: 3
  },
  items: {
    color: "#475569",
    fontSize: 14,
    marginTop: 12
  },
  cardBottomRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16
  },
  amount: {
    color: "#0f172a",
    fontSize: 17,
    fontWeight: "900"
  },
  date: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "700"
  },
  demoButton: {
    backgroundColor: "#e8eef8",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9
  },
  demoButtonActive: {
    backgroundColor: "#fee2e2"
  },
  demoButtonText: {
    color: "#2563eb",
    fontSize: 12,
    fontWeight: "900"
  },
  demoButtonTextActive: {
    color: "#dc2626"
  },
  apiPanel: {
    backgroundColor: "#e8eef8",
    borderRadius: 8,
    marginHorizontal: 18,
    marginTop: 12,
    padding: 12
  },
  apiLabel: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "900",
    textTransform: "uppercase"
  },
  apiUrl: {
    color: "#172033",
    fontSize: 12,
    marginTop: 4
  },
  statePanel: {
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderColor: "#e3e8ef",
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 24,
    padding: 22
  },
  stateTitle: {
    color: "#172033",
    fontSize: 20,
    fontWeight: "900",
    textAlign: "center"
  },
  stateText: {
    color: "#64748b",
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
    textAlign: "center"
  },
  primaryButton: {
    backgroundColor: "#2563eb",
    borderRadius: 8,
    marginTop: 16,
    paddingHorizontal: 18,
    paddingVertical: 11
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "900"
  },
  detailContent: {
    paddingBottom: 8
  },
  backButton: {
    backgroundColor: "#e8eef8",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 9
  },
  backButtonText: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "900"
  },
  detailHero: {
    backgroundColor: "#ffffff",
    borderColor: "#e3e8ef",
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 18,
    padding: 18
  },
  detailAmount: {
    color: "#172033",
    fontSize: 34,
    fontWeight: "900",
    marginTop: 18
  },
  detailDate: {
    color: "#64748b",
    fontSize: 14,
    marginTop: 6
  },
  section: {
    backgroundColor: "#ffffff",
    borderColor: "#e3e8ef",
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 14,
    padding: 18
  },
  sectionTitle: {
    color: "#172033",
    fontSize: 17,
    fontWeight: "900",
    marginBottom: 12
  },
  itemRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: 10,
    paddingVertical: 6
  },
  itemBullet: {
    color: "#2563eb",
    fontSize: 17,
    fontWeight: "900"
  },
  itemText: {
    color: "#475569",
    flex: 1,
    fontSize: 15
  },
  timelineRow: {
    flexDirection: "row",
    minHeight: 78
  },
  timelineRail: {
    alignItems: "center",
    width: 30
  },
  timelineDot: {
    borderRadius: 9,
    borderWidth: 2,
    height: 18,
    width: 18
  },
  timelineLine: {
    flex: 1,
    marginVertical: 4,
    width: 3
  },
  timelineCopy: {
    flex: 1,
    paddingBottom: 18,
    paddingLeft: 8
  },
  timelineTitle: {
    color: "#94a3b8",
    fontSize: 15,
    fontWeight: "900"
  },
  timelineDescription: {
    color: "#64748b",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4
  }
});
