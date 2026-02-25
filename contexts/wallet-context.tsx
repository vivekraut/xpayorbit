import React, { createContext, useContext, useState, useEffect, useMemo, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from "expo-crypto";

export type TransactionType = "load" | "redeem" | "pay" | "collect";

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  counterparty?: string;
  timestamp: number;
  status: "completed" | "pending" | "failed";
}

interface WalletContextValue {
  balance: number;
  walletId: string;
  transactions: Transaction[];
  isLoading: boolean;
  loadFunds: (amount: number, source: string) => Promise<void>;
  redeemFunds: (amount: number, destination: string) => Promise<void>;
  payFunds: (amount: number, recipientId: string, note?: string) => Promise<void>;
  collectFunds: (amount: number, fromId: string, note?: string) => Promise<void>;
}

const WalletContext = createContext<WalletContextValue | null>(null);

const STORAGE_KEY_BALANCE = "cbdc_balance";
const STORAGE_KEY_WALLET_ID = "cbdc_wallet_id";
const STORAGE_KEY_TRANSACTIONS = "cbdc_transactions";

export function WalletProvider({ children }: { children: ReactNode }) {
  const [balance, setBalance] = useState(0);
  const [walletId, setWalletId] = useState("");
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    initWallet();
  }, []);

  async function initWallet() {
    try {
      const [storedBalance, storedWalletId, storedTxns] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEY_BALANCE),
        AsyncStorage.getItem(STORAGE_KEY_WALLET_ID),
        AsyncStorage.getItem(STORAGE_KEY_TRANSACTIONS),
      ]);

      if (storedBalance !== null) {
        setBalance(parseFloat(storedBalance));
      } else {
        await AsyncStorage.setItem(STORAGE_KEY_BALANCE, "0");
      }

      if (storedWalletId) {
        setWalletId(storedWalletId);
      } else {
        const newId = "CBDC-" + (await Crypto.randomUUID()).slice(0, 8).toUpperCase();
        await AsyncStorage.setItem(STORAGE_KEY_WALLET_ID, newId);
        setWalletId(newId);
      }

      if (storedTxns) {
        setTransactions(JSON.parse(storedTxns));
      }
    } catch (e) {
      console.error("Wallet init error:", e);
    } finally {
      setIsLoading(false);
    }
  }

  async function addTransaction(txn: Omit<Transaction, "id" | "timestamp" | "status">) {
    const newTxn: Transaction = {
      ...txn,
      id: await Crypto.randomUUID(),
      timestamp: Date.now(),
      status: "completed",
    };
    const updated = [newTxn, ...transactions];
    setTransactions(updated);
    await AsyncStorage.setItem(STORAGE_KEY_TRANSACTIONS, JSON.stringify(updated));
    return newTxn;
  }

  async function updateBalance(newBalance: number) {
    setBalance(newBalance);
    await AsyncStorage.setItem(STORAGE_KEY_BALANCE, newBalance.toString());
  }

  async function loadFunds(amount: number, source: string) {
    const newBalance = balance + amount;
    await updateBalance(newBalance);
    await addTransaction({
      type: "load",
      amount,
      description: "Loaded from " + source,
      counterparty: source,
    });
  }

  async function redeemFunds(amount: number, destination: string) {
    if (amount > balance) throw new Error("Insufficient balance");
    const newBalance = balance - amount;
    await updateBalance(newBalance);
    await addTransaction({
      type: "redeem",
      amount,
      description: "Redeemed to " + destination,
      counterparty: destination,
    });
  }

  async function payFunds(amount: number, recipientId: string, note?: string) {
    if (amount > balance) throw new Error("Insufficient balance");
    const newBalance = balance - amount;
    await updateBalance(newBalance);
    await addTransaction({
      type: "pay",
      amount,
      description: note || "Payment sent",
      counterparty: recipientId,
    });
  }

  async function collectFunds(amount: number, fromId: string, note?: string) {
    const newBalance = balance + amount;
    await updateBalance(newBalance);
    await addTransaction({
      type: "collect",
      amount,
      description: note || "Payment collected",
      counterparty: fromId,
    });
  }

  const value = useMemo(
    () => ({
      balance,
      walletId,
      transactions,
      isLoading,
      loadFunds,
      redeemFunds,
      payFunds,
      collectFunds,
    }),
    [balance, walletId, transactions, isLoading]
  );

  return <WalletContext.Provider value={value}>{children}</WalletContext.Provider>;
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error("useWallet must be used within WalletProvider");
  return ctx;
}
