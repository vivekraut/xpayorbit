import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  ScrollView,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useWallet } from "@/contexts/wallet-context";

const DESTINATIONS = [
  { id: "checking", label: "Checking Account", icon: "bank-outline", detail: "•••• 4832" },
  { id: "savings", label: "Savings Account", icon: "piggy-bank-outline", detail: "•••• 1047" },
];

export default function RedeemScreen() {
  const insets = useSafeAreaInsets();
  const { balance, redeemFunds } = useWallet();
  const [amount, setAmount] = useState("");
  const [selectedDest, setSelectedDest] = useState("checking");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const parsedAmount = parseFloat(amount) || 0;
  const isValid = parsedAmount >= 1 && parsedAmount <= balance;
  const tooMuch = parsedAmount > balance && parsedAmount > 0;

  const handleRedeem = async () => {
    if (!isValid) return;
    Alert.alert(
      "Confirm Redemption",
      `Redeem ¤${parsedAmount.toFixed(2)} to your ${DESTINATIONS.find(d => d.id === selectedDest)?.label}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Redeem",
          style: "destructive",
          onPress: async () => {
            setLoading(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            try {
              const dest = DESTINATIONS.find(d => d.id === selectedDest);
              await new Promise(r => setTimeout(r, 1000));
              await redeemFunds(parsedAmount, dest?.label || "Bank");
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert("Success", `¤${parsedAmount.toFixed(2)} redeemed successfully.`, [
                { text: "Done", onPress: () => router.back() },
              ]);
            } catch (e: any) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert("Failed", e.message || "Something went wrong");
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.dragHandle} />

      <View style={styles.headerRow}>
        <View style={[styles.iconWrap, { backgroundColor: Colors.goldGlow }]}>
          <MaterialCommunityIcons name="bank-transfer-out" size={22} color={Colors.gold} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Redeem Funds</Text>
          <Text style={styles.subtitle}>Convert CBDC to real currency</Text>
        </View>
        <Pressable onPress={() => router.back()} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={Colors.muted} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPad + 100 }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.balanceBadge}>
          <Ionicons name="wallet-outline" size={14} color={Colors.electric} />
          <Text style={styles.balanceBadgeText}>Available: ¤{balance.toFixed(2)}</Text>
          <Pressable onPress={() => setAmount(balance.toFixed(2))}>
            <Text style={styles.maxText}>MAX</Text>
          </Pressable>
        </View>

        <Text style={styles.label}>Amount</Text>
        <View style={[styles.amountInputWrap, tooMuch && styles.amountInputError]}>
          <Text style={[styles.currencySymbol, tooMuch && { color: Colors.red }]}>¤</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            placeholderTextColor={Colors.muted}
            keyboardType="decimal-pad"
            keyboardAppearance="dark"
            maxLength={10}
          />
        </View>
        {tooMuch && (
          <Text style={styles.errorText}>Amount exceeds your balance</Text>
        )}

        <Text style={styles.label}>Destination</Text>
        <View style={styles.destList}>
          {DESTINATIONS.map(dest => (
            <Pressable
              key={dest.id}
              style={[styles.destRow, selectedDest === dest.id && styles.destRowActive]}
              onPress={() => { setSelectedDest(dest.id); Haptics.selectionAsync(); }}
            >
              <View style={[styles.destIcon, { backgroundColor: selectedDest === dest.id ? Colors.goldGlow : Colors.card }]}>
                <MaterialCommunityIcons name={dest.icon as any} size={20} color={selectedDest === dest.id ? Colors.gold : Colors.muted} />
              </View>
              <View style={styles.destInfo}>
                <Text style={[styles.destLabel, selectedDest === dest.id && styles.destLabelActive]}>
                  {dest.label}
                </Text>
                <Text style={styles.destDetail}>{dest.detail}</Text>
              </View>
              <View style={[styles.radioOuter, selectedDest === dest.id && styles.radioOuterActive]}>
                {selectedDest === dest.id && <View style={styles.radioInner} />}
              </View>
            </Pressable>
          ))}
        </View>

        {isValid && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Redeem amount</Text>
              <Text style={styles.summaryVal}>¤{parsedAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Processing time</Text>
              <Text style={styles.summaryVal}>1-2 business days</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryKey, { color: Colors.white }]}>Remaining balance</Text>
              <Text style={[styles.summaryVal, { color: Colors.electric, fontFamily: "DMSans_700Bold" }]}>
                ¤{(balance - parsedAmount).toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <Pressable
          style={[styles.ctaBtn, !isValid && styles.ctaBtnDisabled]}
          onPress={handleRedeem}
          disabled={!isValid || loading}
        >
          <LinearGradient
            colors={isValid ? ["#F5C842", "#E5B030"] : [Colors.navyLight, Colors.navyLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            {loading ? (
              <ActivityIndicator color={Colors.navy} />
            ) : (
              <>
                <MaterialCommunityIcons name="bank-transfer-out" size={20} color={isValid ? Colors.navy : Colors.muted} />
                <Text style={[styles.ctaText, { color: isValid ? Colors.navy : Colors.muted }]}>
                  Redeem {isValid ? `¤${parsedAmount.toFixed(2)}` : "Funds"}
                </Text>
              </>
            )}
          </LinearGradient>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.navyMid },
  dragHandle: {
    width: 36, height: 4, borderRadius: 2,
    backgroundColor: Colors.border, alignSelf: "center",
    marginTop: 8, marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row", alignItems: "center",
    paddingHorizontal: 20, marginBottom: 20, gap: 12,
  },
  iconWrap: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: "center", justifyContent: "center",
  },
  headerText: { flex: 1 },
  title: { fontSize: 18, fontFamily: "DMSans_700Bold", color: Colors.white },
  subtitle: { fontSize: 12, fontFamily: "DMSans_400Regular", color: Colors.muted },
  closeBtn: {
    width: 34, height: 34, alignItems: "center",
    justifyContent: "center", backgroundColor: Colors.card, borderRadius: 10,
  },
  scrollContent: { paddingHorizontal: 20 },
  balanceBadge: {
    flexDirection: "row", alignItems: "center", gap: 6,
    backgroundColor: Colors.electricGlow, paddingHorizontal: 14,
    paddingVertical: 9, borderRadius: 12, borderWidth: 1,
    borderColor: Colors.electric, marginBottom: 20,
  },
  balanceBadgeText: {
    flex: 1, fontSize: 13, fontFamily: "DMSans_500Medium", color: Colors.offWhite,
  },
  maxText: {
    fontSize: 11, fontFamily: "DMSans_700Bold",
    color: Colors.electric, letterSpacing: 0.5,
  },
  label: {
    fontSize: 13, fontFamily: "DMSans_600SemiBold", color: Colors.muted,
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10,
  },
  amountInputWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.card, borderRadius: 18,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 18, paddingVertical: 6, marginBottom: 6,
  },
  amountInputError: { borderColor: Colors.red },
  currencySymbol: {
    fontSize: 28, fontFamily: "DMSans_700Bold",
    color: Colors.gold, marginRight: 8,
  },
  amountInput: {
    flex: 1, fontSize: 36, fontFamily: "DMSans_700Bold",
    color: Colors.white, paddingVertical: 12,
  },
  errorText: {
    fontSize: 12, fontFamily: "DMSans_400Regular",
    color: Colors.red, marginBottom: 16,
  },
  destList: { gap: 10, marginBottom: 20 },
  destRow: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.card, borderRadius: 16,
    padding: 14, borderWidth: 1, borderColor: Colors.border, gap: 12,
  },
  destRowActive: { borderColor: Colors.gold, backgroundColor: "rgba(245,200,66,0.07)" },
  destIcon: {
    width: 40, height: 40, borderRadius: 12,
    alignItems: "center", justifyContent: "center",
  },
  destInfo: { flex: 1 },
  destLabel: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: Colors.muted },
  destLabelActive: { color: Colors.white },
  destDetail: { fontSize: 12, fontFamily: "DMSans_400Regular", color: Colors.muted },
  radioOuter: {
    width: 20, height: 20, borderRadius: 10,
    borderWidth: 2, borderColor: Colors.muted,
    alignItems: "center", justifyContent: "center",
  },
  radioOuterActive: { borderColor: Colors.gold },
  radioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.gold },
  summaryCard: {
    backgroundColor: Colors.card, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.border, padding: 16, marginTop: 8,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8 },
  summaryDivider: { height: 1, backgroundColor: Colors.border },
  summaryKey: { fontSize: 14, fontFamily: "DMSans_400Regular", color: Colors.muted },
  summaryVal: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: Colors.white },
  footer: {
    paddingHorizontal: 20, paddingTop: 12,
    backgroundColor: Colors.navyMid, borderTopWidth: 1, borderTopColor: Colors.border,
  },
  ctaBtn: { borderRadius: 16, overflow: "hidden" },
  ctaBtnDisabled: { opacity: 0.4 },
  ctaGradient: {
    flexDirection: "row", alignItems: "center",
    justifyContent: "center", gap: 10, paddingVertical: 18,
  },
  ctaText: { fontSize: 16, fontFamily: "DMSans_700Bold", color: Colors.white },
});
