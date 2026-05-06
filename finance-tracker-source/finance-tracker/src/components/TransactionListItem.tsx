import React, { useMemo } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { Category, Transaction } from '../types'

export default function TransactionListItem({
  tx,
  category,
  onPress,
}: {
  tx: Transaction
  category?: Category
  onPress?: () => void
}) {
  const title = useMemo(() => {
    if (tx.type === 'transfer') return tx.transferDirection === 'out' ? 'Transfer out' : 'Transfer in'
    if (category) return category.name
    return 'Uncategorized'
  }, [category, tx.transferDirection, tx.type])

  const sign = tx.type === 'expense' || tx.transferDirection === 'out' ? '-' : '+'

  return (
    <Pressable onPress={onPress} style={styles.row}>
      <View style={styles.left}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {new Date(tx.occurredAt).toLocaleString()}
        </Text>
      </View>
      <View style={styles.right}>
        <Text style={styles.amount} numberOfLines={1}>
          {sign}
          {(tx.amountMinor / 100).toFixed(2)} {tx.currency}
        </Text>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
  },
  left: {
    flex: 1,
    paddingRight: 12,
  },
  right: {
    alignItems: 'flex-end',
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  subtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#6b7280',
  },
  amount: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
})

