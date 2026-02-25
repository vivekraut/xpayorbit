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

export default function PayScreen() {
  const insets = useSafeAreaInsets();
  const { balance, payFunds } = useWallet();
  const [amount, setAmount] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const topPad = Platform.OS === "web" ? 67 : insets.top;
  const bottomPad = Platform.OS === "web" ? 34 : insets.bottom;

  const parsedAmount = parseFloat(amount) || 0;
  const tooMuch = parsedAmount > balance && parsedAmount > 0;
  const isValid = parsedAmount >= 0.01 && parsedAmount <= balance && recipientId.trim().length >= 8;

  const handlePay = async () => {
    if (!isValid) return;
    Alert.alert(
      "Confirm Payment",
      `Send ¤${parsedAmount.toFixed(2)} to ${recipientId}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Send",
          onPress: async () => {
            setLoading(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            try {
              await new Promise(r => setTimeout(r, 1000));
              await payFunds(parsedAmount, recipientId.trim(), note.trim() || undefined);
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              Alert.alert("Payment Sent", `¤${parsedAmount.toFixed(2)} sent to ${recipientId}.`, [
                { text: "Done", onPress: () => router.back() },
              ]);
            } catch (e: any) {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
              Alert.alert("Failed", e.message || "Payment failed");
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
        <View style={[styles.iconWrap, { backgroundColor: Colors.redGlow }]}>
          <MaterialCommunityIcons name="send-circle" size={22} color={Colors.red} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>Pay</Text>
          <Text style={styles.subtitle}>Send CBDC to another wallet</Text>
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
          <Text style={styles.balanceBadgeText}>Balance: ¤{balance.toFixed(2)}</Text>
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
        {tooMuch && <Text style={styles.errorText}>Exceeds available balance</Text>}

        <Text style={styles.label}>Recipient Wallet ID</Text>
        <View style={styles.inputWrap}>
          <MaterialCommunityIcons name="wallet-outline" size={18} color={Colors.muted} />
          <TextInput
            style={styles.textInput}
            value={recipientId}
            onChangeText={setRecipientId}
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
                    style={[styles.contactChip, recipientId === contact.id && styles.contactChipActive]}
                    onPress={() => { setRecipientId(contact.id); Haptics.selectionAsync(); }}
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
        <View style={styles.inputWrap}>
          <Ionicons name="chatbubble-outline" size={18} color={Colors.muted} />
          <TextInput
            style={styles.textInput}
            value={note}
            onChangeText={setNote}
            placeholder="Add a note..."
            placeholderTextColor={Colors.muted}
            keyboardAppearance="dark"
            maxLength={100}
          />
        </View>

        {isValid && (
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Sending to</Text>
              <Text style={styles.summaryVal} numberOfLines={1}>{recipientId}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={styles.summaryKey}>Amount</Text>
              <Text style={[styles.summaryVal, { color: Colors.red }]}>-¤{parsedAmount.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryDivider} />
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryKey, { color: Colors.white }]}>Remaining</Text>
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
          onPress={handlePay}
          disabled={!isValid || loading}
        >
          <LinearGradient
            colors={isValid ? ["#FF4D6A", "#E03558"] : [Colors.navyLight, Colors.navyLight]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.ctaGradient}
          >
            {loading ? (
              <ActivityIndicator color={Colors.white} />
            ) : (
              <>
                <MaterialCommunityIcons name="send" size={20} color={Colors.white} />
                <Text style={styles.ctaText}>
                  Send {isValid ? `¤${parsedAmount.toFixed(2)}` : "Payment"}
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
  balanceBadgeText: { flex: 1, fontSize: 13, fontFamily: "DMSans_500Medium", color: Colors.offWhite },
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
    fontSize: 28, fontFamily: "DMSans_700Bold", color: Colors.red, marginRight: 8,
  },
  amountInput: {
    flex: 1, fontSize: 36, fontFamily: "DMSans_700Bold", color: Colors.white, paddingVertical: 12,
  },
  errorText: { fontSize: 12, fontFamily: "DMSans_400Regular", color: Colors.red, marginBottom: 16 },
  inputWrap: {
    flexDirection: "row", alignItems: "center",
    backgroundColor: Colors.card, borderRadius: 14,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 14, paddingVertical: 12,
    marginBottom: 20, gap: 10,
  },
  textInput: {
    flex: 1, fontSize: 15, fontFamily: "DMSans_500Medium", color: Colors.white,
  },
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
  contactChipActive: { borderColor: Colors.red, backgroundColor: Colors.redGlow },
  contactAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: Colors.electricGlow, alignItems: "center", justifyContent: "center",
  },
  contactInitial: { fontSize: 16, fontFamily: "DMSans_700Bold", color: Colors.electric },
  contactName: { fontSize: 11, fontFamily: "DMSans_500Medium", color: Colors.muted, textAlign: "center" },
  summaryCard: {
    backgroundColor: Colors.card, borderRadius: 16,
    borderWidth: 1, borderColor: Colors.border, padding: 16, marginTop: 8,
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
