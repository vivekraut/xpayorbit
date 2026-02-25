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

const RECENT_CONTACTS = [
  { id: "CBDC-A4B7F2C1", name: "Alice M." },
  { id: "CBDC-D92E8A31", name: "Bob K." },
  { id: "CBDC-F10C3E87", name: "Charlie R." },
];

export default function CollectScreen() {
  const insets = useSafeAreaInsets();
  const { walletId, collectFunds } = useWallet();
  const [amount, setAmount] = useState("");
  const [fromId, setFromId] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const parsedAmount = parseFloat(amount) || 0;
  const isValid = parsedAmount >= 0.01 && fromId.trim().length >= 8;

  const handleCollect = async () => {
    if (!isValid) return;
    Alert.alert(
      "Collect Payment",
      `Request ¤${parsedAmount.toFixed(2)} from ${fromId}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Collect",
          onPress: async () => {
            setLoading(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            try {
              await new Promise(r => setTimeout(r, 1000));
              await collectFunds(parsedAmount, fromId.trim(), note.trim() || undefined);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert("Collected", `¤${parsedAmount.toFixed(2)} collected from ${fromId}.`, [
                { text: "Done", onPress: () => router.back() },
              ]);
            } catch (e: any) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert("Failed", e.message || "Collection failed");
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
        <View style={[styles.iconWrap, { backgroundColor: Colors.electricGlow }]}>
          <MaterialCommunityIcons name="qrcode-scan" size={22} color={Colors.electric} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Collect</Text>
          <Text style={styles.subtitle}>Request CBDC from another wallet</Text>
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
        <View style={styles.myIdCard}>
          <Text style={styles.myIdLabel}>Your Wallet ID (share this)</Text>
          <Text style={styles.myIdValue}>{walletId}</Text>
        </View>

        <Text style={styles.label}>Amount to Collect</Text>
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

        <Text style={styles.label}>Collect From (Wallet ID)</Text>
        <View style={styles.inputWrap}>
          <MaterialCommunityIcons name="wallet-outline" size={18} color={Colors.muted} />
          <TextInput
            style={styles.textInput}
            value={fromId}
            onChangeText={setFromId}
            placeholder="CBDC-XXXXXXXX"
            placeholderTextColor={Colors.muted}
            autoCapitalize="characters"
            keyboardAppearance="dark"
          />
        </View>

        {RECENT_CONTACTS.length > 0 && (
          <>
            <Text style={styles.recentLabel}>Recent</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.contactsScroll}>
              <View style={styles.contactsRow}>
                {RECENT_CONTACTS.map(contact => (
                  <Pressable
                    key={contact.id}
                    style={[styles.contactChip, fromId === contact.id && styles.contactChipActive]}
                    onPress={() => { setFromId(contact.id); Haptics.selectionAsync(); }}
                  >
                    <View style={styles.contactAvatar}>
                      <Text style={styles.contactInitial}>{contact.name[0]}</Text>
                    </View>
                    <Text style={styles.contactName}>{contact.name}</Text>
                  </Pressable>
                ))}
              </View>
            </ScrollView>
          </>
        )}

        <Text style={styles.label}>Note (optional)</Text>
        <View style={[styles.inputWrap, { marginBottom: 0 }]}>
          <Ionicons name="chatbubble-outline" size={18} color={Colors.muted} />
          <TextInput
            style={styles.textInput}
            value={note}
            onChangeText={setNote}
            placeholder="What is this for?"
            placeholderTextColor={Colors.muted}
            keyboardAppearance="dark"
            maxLength={100}
          />
        </View>

        {isValid && (
          <View style={[styles.summaryCard, { marginTop: 20 }]}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Collecting from</Text>
              <Text style={styles.summaryVal} numberOfLines={1}>{fromId}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Amount</Text>
              <Text style={[styles.summaryVal, { color: Colors.electric }]}>+¤{parsedAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Processing</Text>
              <Text style={styles.summaryVal}>Instant</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: bottomPad + 16 }]}>
        <Pressable
          style={[styles.ctaBtn, !isValid && styles.ctaBtnDisabled]}
          onPress={handleCollect}
          disabled={!isValid || loading}
        >
          <LinearGradient
            colors={isValid ? ["#3D7BFF", "#1E5FD0"] : [Colors.navyLight, Colors.navyLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <MaterialCommunityIcons name="qrcode-scan" size={20} color={Colors.white} />
                <Text style={styles.ctaText}>
                  Collect {isValid ? `¤${parsedAmount.toFixed(2)}` : "Payment"}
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
  myIdCard: {
    backgroundColor: Colors.electricGlow, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.electric,
    padding: 14, marginBottom: 20, alignItems: "center",
  },
  myIdLabel: {
    fontSize: 11, fontFamily: "DMSans_500Medium", color: Colors.muted,
    marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5,
  },
  myIdValue: { fontSize: 15, fontFamily: "DMSans_700Bold", color: Colors.electric },
  label: {
    fontSize: 13, fontFamily: "DMSans_600SemiBold", color: Colors.muted,
    textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10,
  },
  amountInputWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.card, borderRadius: 18,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 18, paddingVertical: 6, marginBottom: 20,
  },
  currencySymbol: {
    fontSize: 28, fontFamily: "DMSans_700Bold", color: Colors.electric, marginRight: 8,
  },
  amountInput: {
    flex: 1, fontSize: 36, fontFamily: "DMSans_700Bold", color: Colors.white, paddingVertical: 12,
  },
  inputWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 20, gap: 10,
  },
  textInput: { flex: 1, fontSize: 15, fontFamily: "DMSans_500Medium", color: Colors.white },
  recentLabel: {
    fontSize: 12, fontFamily: "DMSans_600SemiBold", color: Colors.muted,
    textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10,
  },
  contactsScroll: { marginBottom: 20 },
  contactsRow: { flexDirection: "row", gap: 10 },
  contactChip: {
    alignItems: "center", gap: 6, padding: 12,
    backgroundColor: Colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.border, minWidth: 72,
  },
  contactChipActive: { borderColor: Colors.electric, backgroundColor: Colors.electricGlow },
  contactAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.electricGlow, alignItems: "center", justifyContent: "center",
  },
  contactInitial: { fontSize: 16, fontFamily: "DMSans_700Bold", color: Colors.electric },
  contactName: { fontSize: 11, fontFamily: "DMSans_500Medium", color: Colors.muted, textAlign: "center" },
  summaryCard: {
    backgroundColor: Colors.card, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.border, padding: 16,
  },
  summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 8, gap: 8 },
  summaryDivider: { height: 1, backgroundColor: Colors.border },
  summaryKey: { fontSize: 14, fontFamily: "DMSans_400Regular", color: Colors.muted },
  summaryVal: { fontSize: 14, fontFamily: "DMSans_600SemiBold", color: Colors.white, flex: 1, textAlign: "right" },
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
