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
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors from "@/constants/colors";
import { useWallet } from "@/contexts/wallet-context";

const QUICK_AMOUNTS = [100, 500, 1000, 5000];
const SOURCES = [
  { id: "bank", label: "Bank Transfer", icon: "bank-outline", detail: "•••• 4832" },
  { id: "card", label: "Debit Card", icon: "credit-card-outline", detail: "•••• 7291" },
];

export default function LoadScreen() {
  const insets = useSafeAreaInsets();
  const { loadFunds } = useWallet();
  const [amount, setAmount] = useState("");
  const [selectedSource, setSelectedSource] = useState("bank");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const parsedAmount = parseFloat(amount) || 0;
  const isValid = parsedAmount >= 1;

  const handleLoad = async () => {
    if (!isValid) return;
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    try {
      const source = SOURCES.find(s => s.id === selectedSource);
      await new Promise(r => setTimeout(r, 1000));
      await loadFunds(parsedAmount, source?.label || "Bank");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert("Success", `¤${parsedAmount.toFixed(2)} has been loaded to your wallet.`, [
        { text: "Done", onPress: () => router.back() },
      ]);
    } catch (e: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert("Failed", e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: topPad }]}>
      <View style={styles.dragHandle} />

      <View style={styles.headerRow}>
        <View style={[styles.iconWrap, { backgroundColor: Colors.tealGlow }]}>
          <MaterialCommunityIcons name="bank-transfer-in" size={22} color={Colors.teal} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Load Funds</Text>
          <Text style={styles.subtitle}>Add CBDC to your wallet</Text>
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
        <Text style={styles.label}>Amount</Text>
        <View style={styles.amountInputWrap}>
          <Text style={styles.currencySymbol}>¤</Text>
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

        <View style={styles.quickAmounts}>
          {QUICK_AMOUNTS.map(qa => (
            <Pressable
              key={qa}
              style={[styles.quickChip, amount === String(qa) && styles.quickChipActive]}
              onPress={() => { setAmount(String(qa)); Haptics.selectionAsync(); }}
            >
              <Text style={[styles.quickChipText, amount === String(qa) && styles.quickChipTextActive]}>
                ¤{qa.toLocaleString()}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.label}>Source</Text>
        <View style={styles.sourceList}>
          {SOURCES.map(source => (
            <Pressable
              key={source.id}
              style={[styles.sourceRow, selectedSource === source.id && styles.sourceRowActive]}
              onPress={() => { setSelectedSource(source.id); Haptics.selectionAsync(); }}
            >
              <View style={[styles.sourceIcon, { backgroundColor: selectedSource === source.id ? Colors.tealGlow : Colors.card }]}>
                <MaterialCommunityIcons name={source.icon as any} size={20} color={selectedSource === source.id ? Colors.teal : Colors.muted} />
              </View>
              <View style={styles.sourceInfo}>
                <Text style={[styles.sourceLabel, selectedSource === source.id && styles.sourceLabelActive]}>
                  {source.label}
                </Text>
                <Text style={styles.sourceDetail}>{source.detail}</Text>
              </View>
              <View style={[styles.radioOuter, selectedSource === source.id && styles.radioOuterActive]}>
                {selectedSource === source.id && <View style={styles.radioInner} />}
              </View>
            </Pressable>
          ))}
        </View>

        {isValid && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Amount</Text>
              <Text style={styles.summaryVal}>¤{parsedAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Processing fee</Text>
              <Text style={[styles.summaryVal, { color: Colors.green }]}>Free</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryKey, { color: Colors.white }]}>You receive</Text>
              <Text style={[styles.summaryVal, { color: Colors.teal, fontFamily: "DMSans_700Bold" }]}>
                ¤{parsedAmount.toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <Pressable
          style={[styles.ctaBtn, !isValid && styles.ctaBtnDisabled]}
          onPress={handleLoad}
          disabled={!isValid || loading}
        >
          <LinearGradient
            colors={isValid ? ["#00C9B1", "#00B09E"] : [Colors.navyLight, Colors.navyLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <MaterialCommunityIcons name="bank-transfer-in" size={20} color={Colors.white} />
                <Text style={styles.ctaText}>
                  Load {isValid ? `¤${parsedAmount.toFixed(2)}` : "Funds"}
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
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: "center",
    marginTop: 8,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: { flex: 1 },
  title: {
    fontSize: 18,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
  },
  subtitle: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: Colors.card,
    borderRadius: 10,
  },
  scrollContent: { paddingHorizontal: 20 },
  label: {
    fontSize: 13,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.muted,
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  amountInputWrap: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 18,
    paddingVertical: 6,
    marginBottom: 14,
  },
  currencySymbol: {
    fontSize: 28,
    fontFamily: "DMSans_700Bold",
    color: Colors.teal,
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 36,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
    paddingVertical: 12,
  },
  quickAmounts: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 28,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 12,
    alignItems: "center",
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickChipActive: {
    backgroundColor: Colors.tealGlow,
    borderColor: Colors.teal,
  },
  quickChipText: {
    fontSize: 13,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.muted,
  },
  quickChipTextActive: { color: Colors.teal },
  sourceList: { gap: 10, marginBottom: 20 },
  sourceRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  sourceRowActive: {
    borderColor: Colors.teal,
    backgroundColor: "rgba(0,201,177,0.07)",
  },
  sourceIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  sourceInfo: { flex: 1 },
  sourceLabel: {
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.muted,
  },
  sourceLabelActive: { color: Colors.white },
  sourceDetail: {
    fontSize: 12,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
  radioOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: Colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioOuterActive: { borderColor: Colors.teal },
  radioInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.teal,
  },
  summaryCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: 16,
    marginTop: 8,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 8,
  },
  summaryDivider: { height: 1, backgroundColor: Colors.border },
  summaryKey: {
    fontSize: 14,
    fontFamily: "DMSans_400Regular",
    color: Colors.muted,
  },
  summaryVal: {
    fontSize: 14,
    fontFamily: "DMSans_600SemiBold",
    color: Colors.white,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    backgroundColor: Colors.navyMid,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  ctaBtn: { borderRadius: 16, overflow: "hidden" },
  ctaBtnDisabled: { opacity: 0.4 },
  ctaGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    paddingVertical: 18,
  },
  ctaText: {
    fontSize: 16,
    fontFamily: "DMSans_700Bold",
    color: Colors.white,
  },
});
