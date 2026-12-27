import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Credentials (session tokens) belong in the OS keychain/keystore, not plain
// AsyncStorage. Web has no secure store, so it keeps using AsyncStorage.
const useSecure = Platform.OS !== "web";

// SecureStore only accepts keys made of letters, digits, ".", "-" and "_"
// (it throws on iOS otherwise). Our key names start with "@" (an AsyncStorage
// convention), so the keychain entry uses a sanitised name while AsyncStorage
// (web, and the one-time legacy migration below) keeps the original key.
function secureKey(key: string): string {
  return key.replace(/[^A-Za-z0-9._-]/g, "_");
}

export async function getSecureItem(key: string): Promise<string | null> {
  if (!useSecure) return AsyncStorage.getItem(key);
  const sk = secureKey(key);
  const value = await SecureStore.getItemAsync(sk);
  if (value !== null) return value;
  // One-time migration of values written by older builds into AsyncStorage.
  const legacy = await AsyncStorage.getItem(key);
  if (legacy !== null) {
    await SecureStore.setItemAsync(sk, legacy);
    await AsyncStorage.removeItem(key);
  }
  return legacy;
}

export async function setSecureItem(key: string, value: string): Promise<void> {
  if (!useSecure) return AsyncStorage.setItem(key, value);
  await SecureStore.setItemAsync(secureKey(key), value);
  await AsyncStorage.removeItem(key);
}

export async function removeSecureItem(key: string): Promise<void> {
  if (useSecure) await SecureStore.deleteItemAsync(secureKey(key));
  await AsyncStorage.removeItem(key);
}
