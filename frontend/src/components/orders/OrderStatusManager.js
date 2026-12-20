import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { spacing, typography } from '../../constants/theme';
import { useTheme } from '../../context/ThemeContext';
import { ORDER_STATUSES } from '../../constants/orderStatus';
import AppButton from '../common/AppButton';
import ConfirmDialog from '../common/ConfirmDialog';
import StatusBadge from '../common/StatusBadge';

export default function OrderStatusManager({
  currentStatus,
  onUpdate,
  loading = false,
}) {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [pendingStatus, setPendingStatus] = useState(null);

  const selectedStatus =
    ORDER_STATUSES.find((status) => status.value === pendingStatus) || null;

  function requestStatus(status) {
    if (status === currentStatus) {
      return;
    }

    if (status === 'completed' || status === 'canceled') {
      setPendingStatus(status);
      return;
    }

    onUpdate(status);
  }

  function confirmStatus() {
    if (!pendingStatus) {
      return;
    }

    onUpdate(pendingStatus);
    setPendingStatus(null);
  }

  return (
    <View>
      <Text style={styles.label}>Current status</Text>
      <StatusBadge status={currentStatus} style={styles.currentBadge} />

      <Text style={styles.sectionTitle}>Change status</Text>
      <View style={styles.statusGrid}>
        {ORDER_STATUSES.map((status) => {
          const isCurrent = status.value === currentStatus;

          return (
            <AppButton
              disabled={loading || isCurrent}
              key={status.value}
              onPress={() => requestStatus(status.value)}
              style={styles.statusButton}
              title={status.label}
              variant={isCurrent ? 'primary' : 'outline'}
            />
          );
        })}
      </View>

      <Text style={styles.help}>
        Only statuses supported by the backend are shown.
      </Text>

      <ConfirmDialog
        cancelText="Keep current"
        confirmText={`Set ${selectedStatus?.label || 'status'}`}
        destructive={pendingStatus === 'canceled'}
        loading={loading}
        message={
          pendingStatus === 'canceled'
            ? 'Cancel this order? This changes the order status to canceled.'
            : 'Mark this order as completed?'
        }
        onCancel={() => setPendingStatus(null)}
        onConfirm={confirmStatus}
        title="Confirm status change"
        visible={Boolean(pendingStatus)}
      />
    </View>
  );
}

const createStyles = (colors) => StyleSheet.create({
  label: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  currentBadge: {
    marginTop: spacing.sm,
  },
  sectionTitle: {
    ...typography.h3,
    color: colors.text,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  statusGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statusButton: {
    flexGrow: 1,
    minHeight: 44,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  help: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
});

