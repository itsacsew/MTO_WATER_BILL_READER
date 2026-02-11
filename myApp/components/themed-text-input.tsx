import React from 'react';
import {
  TextInput,
  type TextInputProps,
  TouchableOpacity,
  Text,
  View,
  StyleSheet,
  type TextStyle,
  type ViewStyle
} from 'react-native';
import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedTextInputProps = TextInputProps & {
  lightColor?: string;
  darkColor?: string;
  type?: 'text' | 'radio' | 'checkbox' | 'button';
  checked?: boolean;
  onPress?: () => void;
  onChange?: (value: any) => void;
  onChangeText?: (text: string) => void;
  title?: string;
  disabled?: boolean;
  value?: any;
};

export function ThemedTextInput({
  style,
  lightColor,
  darkColor,
  type = 'text',
  checked,
  onPress,
  onChange,
  onChangeText,
  title,
  disabled,
  value,
  ...rest
}: ThemedTextInputProps) {
  const color = useThemeColor({ light: lightColor, dark: darkColor }, 'text');
  const backgroundColor = useThemeColor({ light: lightColor, dark: darkColor }, 'background');

  if (type === 'button') {
    return (
      <TouchableOpacity
        style={[
          styles.button,
          {
            backgroundColor: disabled ? '#ccc' : '#007AFF',
          },
          style as ViewStyle,
        ]}
        onPress={onPress}
        disabled={disabled}
      >
        <Text style={styles.buttonText}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  }

  if (type === 'radio' || type === 'checkbox') {
    return (
      <TouchableOpacity
        style={[
          type === 'radio' ? styles.radio : styles.checkbox,
          {
            borderColor: checked ? '#007AFF' : '#ccc',
            backgroundColor: checked ? '#007AFF' : 'transparent',
          },
          style as ViewStyle,
        ]}
        onPress={onPress}
      >
        {type === 'checkbox' && checked && (
          <Text style={styles.checkmark}>✓</Text>
        )}
        {type === 'radio' && checked && (
          <View style={styles.radioDot} />
        )}
      </TouchableOpacity>
    );
  }

  return (
    <TextInput
      style={[
        styles.textInput,
        {
          color,
          backgroundColor,
          borderColor: '#ccc',
        },
        style as TextStyle,
      ]}
      placeholderTextColor={color + '80'}
      value={value}
      onChangeText={onChangeText}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  textInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  button: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontWeight: '600',
  },
  radio: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'white',
  },
  checkmark: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});