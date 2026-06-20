import React, { useState, useEffect } from 'react';
import {
  Modal,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';

import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';
import { loadApiKeys, saveApiKeys } from '@/utils/storage';
import { Spacing, Colors } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onSave?: () => void;
}

export default function SettingsModal({ visible, onClose, onSave }: SettingsModalProps) {
  const theme = useTheme();
  const [keys, setKeys] = useState<string[]>(['', '', '', '']);

  useEffect(() => {
    if (visible) {
      loadKeys();
    }
  }, [visible]);

  const loadKeys = async () => {
    const loaded = await loadApiKeys();
    setKeys(loaded);
  };

  const handleSave = async () => {
    await saveApiKeys(keys);
    if (Platform.OS === 'web') {
      alert('API keys saved successfully.');
    } else {
      Alert.alert('Success', 'API keys saved successfully.');
    }
    if (onSave) onSave();
    onClose();
  };

  const handleKeyChange = (text: string, index: number) => {
    const updated = [...keys];
    updated[index] = text;
    setKeys(updated);
  };

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <ThemedView style={styles.overlay}>
          <TouchableWithoutFeedback>
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={styles.keyboardView}
            >
              <ThemedView type="backgroundElement" style={[styles.modalContent, { borderTopColor: theme.textSecondary }]}>
                <ThemedView style={styles.header}>
                  <ThemedText type="subtitle">Gemini API Configuration</ThemedText>
                  <TouchableOpacity onPress={onClose}>
                    <ThemedText style={{ color: theme.textSecondary }}>Close</ThemedText>
                  </TouchableOpacity>
                </ThemedView>

                <ThemedText type="small" style={[styles.subText, { color: theme.textSecondary }]}>
                  Configure up to 4 Gemini API keys. The app will try each key in sequence (fallback loop) before defaulting to the local SLM offline report generator.
                </ThemedText>

                {[0, 1, 2, 3].map((index) => (
                  <ThemedView key={index} style={styles.inputContainer}>
                    <ThemedText type="smallBold" style={styles.inputLabel}>
                      Key {index + 1} {index === 0 ? '(Primary)' : `(Fallback #${index})`}
                    </ThemedText>
                    <TextInput
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.background,
                          color: theme.text,
                          borderColor: theme.backgroundSelected,
                        }
                      ]}
                      placeholder="AIzaSy..."
                      placeholderTextColor={theme.textSecondary + '77'}
                      value={keys[index]}
                      onChangeText={(text) => handleKeyChange(text, index)}
                      secureTextEntry={true}
                      autoCapitalize="none"
                      autoComplete="off"
                    />
                  </ThemedView>
                ))}

                <TouchableOpacity style={[styles.saveButton, { backgroundColor: theme.text }]} onPress={handleSave}>
                  <ThemedText type="smallBold" style={[styles.saveButtonText, { color: theme.background }]}>
                    Save Keys
                  </ThemedText>
                </TouchableOpacity>
              </ThemedView>
            </KeyboardAvoidingView>
          </TouchableWithoutFeedback>
        </ThemedView>
      </TouchableWithoutFeedback>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  keyboardView: {
    width: '100%',
  },
  modalContent: {
    borderTopLeftRadius: Spacing.four,
    borderTopRightRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.four,
    paddingBottom: Platform.OS === 'ios' ? Spacing.five : Spacing.four,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.three,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.one,
  },
  subText: {
    marginBottom: Spacing.two,
    lineHeight: 18,
  },
  inputContainer: {
    gap: Spacing.one,
  },
  inputLabel: {
    fontSize: 12,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: Spacing.two,
    paddingHorizontal: Spacing.three,
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'normal',
    fontSize: 14,
  },
  saveButton: {
    height: 48,
    borderRadius: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.three,
  },
  saveButtonText: {
    fontSize: 16,
    textTransform: 'uppercase',
  },
});
