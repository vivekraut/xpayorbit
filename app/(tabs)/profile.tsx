import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useWallet } from "@/contexts/wallet-context";

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

function SettingRow({ icon, label, onPress, danger }: { icon: string; label: string; onPress?: () => void; danger?: boolean }) {
  return (
    <Pressable style={({ pressed }) => [styles.settingRow, pressed && styles.settingRowPressed]} onPress={onPress}>
      <View style={[styles.settingIcon, { backgroundColor: danger ? Colors.redGlow : Colors.card }]}>
        <Ionicons name={icon as any} size={18} color={danger ? Colors.red : Colors.muted} />
      </View>
      <Text style={[styles.settingLabel, danger && { color: Colors.red }]}>{label}</Text>
      {!danger && <Ionicons name="chevron-forward" size={16} color={Colors.muted} />}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { walletId, balance, transactions } = useWallet();
  const topPad = Platform.OS === "web" ? 67 : insets.top;

  const totalLoaded = transactions.filter(t => t.type === "load").reduce((sum, t) => sum + t.amount, 0);
  const totalPaid = transactions.filter(t => t.type === "pay").reduce((sum, t) => sum + t.amount, 0);
  const totalCollected = transactions.filter(t => t.type === "collect").reduce((sum, t) => sum + t.amount, 0);

  const copyWalletId = async () => {
    await Clipboard.setStringAsync(walletId);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert("Copied", "Wallet ID copied to clipboard");
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Platform.OS === "web" ? 100 : 100 },
        ]}
      >
        <Text style={styles.title}>Profile</Text>

        <View style={styles.walletCard}>
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <MaterialCommunityIcons name="shield-check" size={32} color={Colors.electric} />
            </View>
          </View>
          <Text style={styles.walletCardTitle}>My CBDC Wallet</Text>
          <Text style={styles.walletCardSubtitle}>Central Bank Digital Currency</Text>

          <Pressable style={styles.walletIdRow} onPress={copyWalletId}>
            <Text style={styles.walletIdText}>{walletId}</Text>
            <Ionicons name="copy-outline" size={16} color={Colors.electric} />
          </Pressable>
        </View>

        <Text style={styles.sectionTitle}>Overview</Text>
        <View style={styles.statsRow}>
          <StatCard
            label="Balance"
            value={`¤${balance.toFixed(2)}`}
            color={Colors.electric}
          />
          <StatCard
            label="Loaded"
            value={`¤${totalLoaded.toFixed(2)}`}
            color={Colors.teal}
          />
          <StatCard
            label="Paid Out"
            value={`¤${totalPaid.toFixed(2)}`}
            color={Colors.red}
          />
        </View>

        <Text style={styles.sectionTitle}>Currency Info</Text>
        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Currency Type</Text>
            <Text style={styles.infoVal}>CBDC (Retail)</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Issuer</Text>
            <Text style={styles.infoVal}>Central Bank</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Unit Symbol</Text>
            <Text style={styles.infoVal}>¤ (DCU)</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Peg</Text>
            <Text style={styles.infoVal}>1 DCU = 1 USD</Text>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <Text style={styles.infoKey}>Network</Text>
            <Text style={[styles.infoVal, { color: Colors.green }]}>Active</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Settings</Text>
        <View style={styles.settingsCard}>
          <SettingRow icon="notifications-outline" label="Notifications" />
          <View style={styles.settingsDivider} />
          <SettingRow icon="lock-closed-outline" label="Security & PIN" />
          <View style={styles.settingsDivider} />
          <SettingRow icon="document-text-outline" label="Terms & Privacy" />
          <View style={styles.settingsDivider} />
          <SettingRow icon="help-circle-outline" label="Help & Support" />
        </View>

        <View style={styles.versionRow}>
          <Text style={styles.versionText}>CBDC Wallet v1.0.0</Text>
        </View>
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
  title: {
    fontSize: 24,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    letterSpacing: -0.5,
    marginBottom: 20,
    marginTop: 8,
  },
  walletCard: {
    backgroundColor: Colors.navyMid,
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 28,
  },
  avatarRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: Colors.electric,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    backgroundColor: Colors.electricGlow,
  },
  avatar: {
    alignItems: "center",
    justifyContent: "center",
  },
  walletCardTitle: {
    fontSize: 18,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    marginBottom: 4,
  },
  walletCardSubtitle: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    marginBottom: 16,
  },
  walletIdRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: Colors.electricGlow,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.electric,
  },
  walletIdText: {
    fontSize: 13,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.electric,
  },
  sectionTitle: {
    fontSize: 15,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  statCard: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    marginBottom: 3,
  },
  statLabel: {
    fontSize: 11,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
    textAlign: "center",
  },
  infoCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 28,
    overflow: "hidden",
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 14,
  },
  infoDivider: {
    height: 1,
    backgroundColor: Colors.border,
  },
  infoKey: {
    fontSize: 14,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
  infoVal: {
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.white,
  },
  settingsCard: {
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 28,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 14,
  },
  settingRowPressed: {
    backgroundColor: Colors.cardBright,
  },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  settingLabel: {
    flex: 1,
    fontSize: 14,
    fontFamily: "DMSans_500Medium",
    color: Colors.white,
  },
  settingsDivider: {
    height: 1,
    backgroundColor: Colors.border,
    marginLeft: 60,
  },
  versionRow: {
    alignItems: "center",
    paddingVertical: 8,
  },
  versionText: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
});
