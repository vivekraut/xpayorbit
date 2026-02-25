import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import Colors from "@/constants/colors";
import { useWallet, Transaction, TransactionType } from "@/contexts/wallet-context";

const TYPE_CONFIGS: Record<TransactionType, { icon: string; color: string; bgColor: string; label: string; prefix: string }> = {
  load: { icon: "arrow-down-circle", color: Colors.green, bgColor: Colors.greenGlow, label: "Loaded", prefix: "+" },
  redeem: { icon: "arrow-up-circle", color: Colors.gold, bgColor: Colors.goldGlow, label: "Redeemed", prefix: "-" },
  pay: { icon: "send", color: Colors.red, bgColor: Colors.redGlow, label: "Paid", prefix: "-" },
  collect: { icon: "arrow-down-circle", color: Colors.teal, bgColor: Colors.tealGlow, label: "Collected", prefix: "+" },
};

const FILTERS: { label: string; value: TransactionType | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Load", value: "load" },
  { label: "Redeem", value: "redeem" },
  { label: "Pay", value: "pay" },
  { label: "Collect", value: "collect" },
];

function TxnCard({ txn }: { txn: Transaction }) {
  const config = TYPE_CONFIGS[txn.type];
  const isPositive = txn.type === "load" || txn.type === "collect";
  const date = new Date(txn.timestamp);
  const dateStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timeStr = date.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });

  return (
    <View style={styles.txnCard}>
      <View style={[styles.txnIcon, { backgroundColor: config.bgColor }]}>
        <Ionicons name={config.icon as any} size={22} color={config.color} />
      </View>
      <View style={styles.txnBody}>
        <View style={styles.txnTop}>
          <Text style={styles.txnDesc} numberOfLines={1}>{txn.description}</Text>
          <Text style={[styles.txnAmount, { color: isPositive ? Colors.green : Colors.red }]}>
            {config.prefix}¤{txn.amount.toFixed(2)}
          </Text>
        </View>
        <View style={styles.txnBottom}>
          <View style={[styles.typePill, { backgroundColor: config.bgColor }]}>
            <Text style={[styles.typePillText, { color: config.color }]}>{config.label}</Text>
          </View>
          {txn.counterparty && (
            <Text style={styles.counterparty} numberOfLines={1}>{txn.counterparty}</Text>
          )}
          <Text style={styles.txnDate}>{dateStr} · {timeStr}</Text>
        </View>
      </View>
    </View>
  );
}

export default function TransactionsScreen() {
  const insets = useSafeAreaInsets();
  const { transactions } = useWallet();
  const [activeFilter, setActiveFilter] = useState<TransactionType | "all">("all");

  const filtered = activeFilter === "all" ? transactions : transactions.filter(t => t.type === activeFilter);
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.header}>
        <Text style={styles.title}>Transaction History</Text>
        <Text style={styles.subtitle}>{transactions.length} transactions</Text>
      </View>

      <View style={styles.filterRow}>
        <FlatList
          horizontal
          data={FILTERS}
          keyExtractor={(item) => item.value}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}
          renderItem={({ item }) => (
            <Pressable
              style={[styles.filterPill, activeFilter === item.value && styles.filterPillActive]}
              onPress={() => setActiveFilter(item.value)}
            >
              <Text style={[styles.filterText, activeFilter === item.value && styles.filterTextActive]}>
                {item.label}
              </Text>
            </Pressable>
          )}
        />
      </View>

      {filtered.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialCommunityIcons name="receipt-text-outline" size={56} color={Colors.muted} />
          <Text style={styles.emptyTitle}>No transactions</Text>
          <Text style={styles.emptyText}>
            {activeFilter === "all" ? "Your transaction history will appear here" : `No ${activeFilter} transactions yet`}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.list, { paddingBottom: Platform.OS === "web" ? 100 : 100 }]}
          ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
          renderItem={({ item }) => <TxnCard txn={item} />}
          scrollEnabled={!!filtered.length}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  title: {
    fontSize: 24,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    marginTop: 2,
  },
  filterRow: {
    marginBottom: 16,
  },
  filterPill: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterPillActive: {
    backgroundColor: Colors.electricGlow,
    borderColor: Colors.electric,
  },
  filterText: {
    fontSize: 13,
    fontFamily: "DMSans_500Medium",
    color: Colors.muted,
  },
  filterTextActive: {
    color: Colors.electric,
    fontFamily: "DMSans_600SemiBold",
  },
  list: {
    paddingHorizontal: 20,
  },
  txnCard: {
    flexDirection: "row",
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  txnIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  txnBody: {
    flex: 1,
    gap: 6,
  },
  txnTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  txnDesc: {
    flex: 1,
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.white,
  },
  txnAmount: {
    fontSize: 15,
    fontFamily: "DMSans_700Bold",
  },
  txnBottom: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  typePill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  typePillText: {
    fontSize: 10,
    fontFamily: "DMSans_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  counterparty: {
    fontSize: 11,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    flex: 1,
  },
  txnDate: {
    fontSize: 11,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.muted,
  },
  emptyText: {
    fontSize: 14,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    textAlign: "center",
  },
});
