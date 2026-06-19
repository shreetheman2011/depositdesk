import AsyncStorage from '@react-native-async-storage/async-storage';
import { Bank, Deposit } from '../types/deposit';

const KEYS = {
  BANKS: '@banks',
  DEPOSITS: '@deposits',
  LANGUAGE: '@selected_language',
  CURRENCY: '@selected_currency',
};

export const StorageService = {
  async getBanks(): Promise<Bank[]> {
    const data = await AsyncStorage.getItem(KEYS.BANKS);
    return data ? JSON.parse(data) : [];
  },

  async saveBanks(banks: Bank[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.BANKS, JSON.stringify(banks));
  },

  async getDeposits(): Promise<Deposit[]> {
    const data = await AsyncStorage.getItem(KEYS.DEPOSITS);
    return data ? JSON.parse(data) : [];
  },

  async saveDeposits(deposits: Deposit[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.DEPOSITS, JSON.stringify(deposits));
  },

  async getLanguage(): Promise<string> {
    return (await AsyncStorage.getItem(KEYS.LANGUAGE)) || 'en';
  },

  async saveLanguage(lang: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.LANGUAGE, lang);
  },

  async getCurrency(): Promise<'INR' | 'USD'> {
    const curr = await AsyncStorage.getItem(KEYS.CURRENCY);
    return (curr as 'INR' | 'USD') || 'INR';
  },

  async saveCurrency(curr: 'INR' | 'USD'): Promise<void> {
    await AsyncStorage.setItem(KEYS.CURRENCY, curr);
  },
};