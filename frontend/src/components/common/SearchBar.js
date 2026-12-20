import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { radius, spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function SearchBar({
  value,
  onChangeText,
  placeholder = 'Search...',
  onClear,
  editable = true,
  style,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const showClear = Boolean(value) && editable;

  return (
    <View style={[styles.container, style]}>
      <Text accessibilityElementsHidden style={styles.searchIcon}>
        ⌕
      </Text>
      <TextInput
        accessibilityLabel={placeholder}
        editable={editable}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.disabled}
        returnKeyType="search"
        style={styles.input}
        value={value}
      />
      {showClear ? (
        <Pressable
          accessibilityLabel="Clear search"
          accessibilityRole="button"
          onPress={onClear}
          style={styles.clearButton}
        >
          <Text style={styles.clearText}>×</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  container: {
    minHeight: 48,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  searchIcon: {
    color: colors.primary,
    fontSize: 24,
    lineHeight: 28,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 46,
    color: colors.text,
    ...typography.body,
    paddingVertical: 0,
  },
  clearButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearText: {
    color: colors.primaryDark,
    fontSize: 22,
    lineHeight: 24,
  },
});

