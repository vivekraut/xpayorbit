import React, { useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useWallet } from "@/contexts/wallet-context";

interface ActionButtonProps {
  label: string;
  icon: string;
  color: string;
  glow: string;
  onPress: () => void;
}

function ActionButton({ label, icon, color, glow, onPress }: ActionButtonProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.92, { damping: 10, stiffness: 300 }, () => {
      scale.value = withSpring(1, { damping: 10, stiffness: 300 });
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onPress();
  };

  return (
    <Pressable onPress={handlePress} style={styles.actionWrapper}>
      <Animated.View style={animatedStyle}>
        <View style={[styles.actionIconWrap, { backgroundColor: glow }]}>
          <MaterialCommunityIcons name={icon as any} size={26} color={color} />
        </View>
        <Text style={styles.actionLabel}>{label}</Text>
      </Animated.View>
    </Pressable>
  );
}

function RecentTxnItem({ txn }: { txn: any }) {
  const isPositive = txn.type === "load" || txn.type === "collect";
  const typeConfig: Record<string, { icon: string; color: string; label: string }> = {
    load: { icon: "arrow-down-circle", color: Colors.green, label: "Loaded" },
    redeem: { icon: "arrow-up-circle", color: Colors.gold, label: "Redeemed" },
    pay: { icon: "arrow-up-circle", color: Colors.red, label: "Paid" },
    collect: { icon: "arrow-down-circle", color: Colors.teal, label: "Collected" },
  };
  const config = typeConfig[txn.type];
  const date = new Date(txn.timestamp);
  const timeStr = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  return (
    <View style={styles.txnItem}>
      <View style={[styles.txnIcon, { backgroundColor: isPositive ? Colors.greenGlow : Colors.redGlow }]}>
        <Ionicons name={config.icon as any} size={20} color={config.color} />
      </View>
      <View style={styles.txnInfo}>
        <Text style={styles.txnDesc} numberOfLines={1}>{txn.description}</Text>
        <Text style={styles.txnDate}>{timeStr} · {config.label}</Text>
      </View>
      <Text style={[styles.txnAmount, { color: isPositive ? Colors.green : Colors.red }]}>
        {isPositive ? "+" : "-"}¤{txn.amount.toFixed(2)}
      </Text>
    </View>
  );
}

export default function WalletScreen() {
  const insets = useSafeAreaInsets();
  const { balance, walletId, transactions } = useWallet();
  const recentTxns = transactions.slice(0, 5);

  const topPad = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 100 : 100 },
        ]}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.headerLabel}>CBDC Wallet</Text>
            <Text style={styles.walletId} numberOfLines={1}>{walletId}</Text>
          </View>
          <View style={styles.networkBadge}>
            <View style={styles.networkDot} />
            <Text style={styles.networkText}>Live</Text>
          </View>
        </View>

        <LinearGradient
          colors={["#1A2E6E", "#0D1840", "#080E24"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.balanceCard}
        >
          <View style={styles.cardGlowTop} />
          <Text style={styles.balanceLabel}>Available Balance</Text>
          <Text style={styles.balanceAmount}>
            ¤{balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </Text>
          <Text style={styles.balanceCurrency}>Digital Currency Units</Text>
          <View style={styles.cardFooter}>
            <View style={styles.cardChip}>
              <MaterialCommunityIcons name="chip" size={18} color={Colors.electric} />
              <Text style={styles.cardChipText}>CBDC</Text>
            </View>
            <View style={styles.secureTag}>
              <Ionicons name="shield-checkmark" size={12} color={Colors.teal} />
              <Text style={styles.secureText}>Secured</Text>
            </View>
          </View>
        </LinearGradient>

        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <ActionButton
            label="Load"
            icon="bank-transfer-in"
            color={Colors.teal}
            glow={Colors.tealGlow}
            onPress={() => router.push("/(modals)/load")}
          />
          <ActionButton
            label="Redeem"
            icon="bank-transfer-out"
            color={Colors.gold}
            glow={Colors.goldGlow}
            onPress={() => router.push("/(modals)/redeem")}
          />
          <ActionButton
            label="Pay"
            icon="send-circle"
            color={Colors.red}
            glow={Colors.redGlow}
            onPress={() => router.push("/(modals)/pay")}
          />
          <ActionButton
            label="Collect"
            icon="qrcode-scan"
            color={Colors.electric}
            glow={Colors.electricGlow}
            onPress={() => router.push("/(modals)/collect")}
          />
        </View>

        {recentTxns.length > 0 && (
          <>
            <View style={styles.sectionRow}>
              <Text style={styles.sectionTitle}>Recent Activity</Text>
              <Pressable onPress={() => router.push("/(tabs)/transactions")}>
                <Text style={styles.sectionLink}>See all</Text>
              </Pressable>
            </View>
            <View style={styles.txnCard}>
              {recentTxns.map((txn, i) => (
                <React.Fragment key={txn.id}>
                  <RecentTxnItem txn={txn} />
                  {i < recentTxns.length - 1 && <View style={styles.divider} />}
                </React.Fragment>
              ))}
            </View>
          </>
        )}

        {recentTxns.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={48} color={Colors.muted} />
            <Text style={styles.emptyTitle}>No transactions yet</Text>
            <Text style={styles.emptyText}>Load funds to get started</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.navy,
  },
  scrollContent: {
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    marginTop: 8,
  },
  headerLabel: {
    fontSize: 22,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    letterSpacing: -0.5,
  },
  walletId: {
    fontSize: 11,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    marginTop: 2,
    maxWidth: 200,
  },
  networkBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "rgba(0,214,143,0.12)",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "rgba(0,214,143,0.25)",
  },
  networkDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.green,
  },
  networkText: {
    fontSize: 11,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.green,
  },
  balanceCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardGlowTop: {
    position: "absolute",
    top: -40,
    right: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.electricGlow,
  },
  balanceLabel: {
    fontSize: 12,
    fontFamily: "DMSans_500Medium",
    color: Colors.muted,
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  balanceAmount: {
    fontSize: 44,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    letterSpacing: -1.5,
    marginBottom: 4,
  },
  balanceCurrency: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    marginBottom: 24,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  cardChipText: {
    fontSize: 13,
    fontFamily: "DMSans_700Bold",
    color: Colors.electric,
    letterSpacing: 2,
  },
  secureTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  secureText: {
    fontSize: 11,
    fontFamily: "DMSans_500Medium",
    color: Colors.teal,
  },
  sectionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    marginBottom: 14,
  },
  sectionLink: {
    fontSize: 13,
    fontFamily: "DMSans_500Medium",
    color: Colors.electric,
    marginBottom: 12,
  },
  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 32,
  },
  actionWrapper: {
    alignItems: "center",
    flex: 1,
  },
  actionIconWrap: {
    width: 60,
    height: 60,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionLabel: {
    fontSize: 12,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.offWhite,
    textAlign: "center",
  },
  txnCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
  },
  txnItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    gap: 12,
  },
  txnIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  txnInfo: {
    flex: 1,
  },
  txnDesc: {
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.white,
    marginBottom: 2,
  },
  txnDate: {
    fontSize: 11,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
  txnAmount: {
    fontSize: 15,
    fontFamily: "DMSans_700Bold",
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginHorizontal: 14,
  },
  emptyState: {
    alignItems: "center",
    paddingVertical: 48,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.muted,
  },
  emptyText: {
    fontSize: 13,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
});
