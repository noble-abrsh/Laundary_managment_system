import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { radius, shadows, spacing } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';

export default function AppCard({
  children,
  onPress,
  style,
  contentStyle,
  accessibilityLabel,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const Container = onPress ? Pressable : View;
  const cardStyle = [
    styles.card,
    style,
  ];

  return (
    <Container
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={
        onPress
          ? ({ pressed }) => [
              ...cardStyle,
              pressed && styles.pressed,
            ]
          : cardStyle
      }
    >
      <View style={[styles.content, contentStyle]}>{children}</View>
    </Container>
  );
}

const createStyles = (colors) => StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  pressed: {
    opacity: 0.92,
  },
  content: {
    padding: spacing.lg,
  },
});

