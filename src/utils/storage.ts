import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS_PREFIX = 'playernation_api_key_';

export async function saveApiKeys(keys: string[]): Promise<void> {
  try {
    for (let i = 0; i < 4; i++) {
      const val = keys[i] || '';
      await AsyncStorage.setItem(`${KEYS_PREFIX}${i}`, val);
    }
  } catch (e) {
    console.error('Failed to save API keys:', e);
  }
}

export async function loadApiKeys(): Promise<string[]> {
  try {
    const keys: string[] = [];
    for (let i = 0; i < 4; i++) {
      const val = await AsyncStorage.getItem(`${KEYS_PREFIX}${i}`);
      keys.push(val || '');
    }
    return keys;
  } catch (e) {
    console.error('Failed to load API keys:', e);
    return ['', '', '', ''];
  }
}
