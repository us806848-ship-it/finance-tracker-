import { useNavigation } from '@react-navigation/native'
import React, { useMemo } from 'react'
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native'

import RadialFab from '../components/RadialFab'
import TransactionListItem from '../components/TransactionListItem'
import { computeAccountBalanceMinor, computeThisMonthTotalsByCurrency, selectTransactionsDescending, useAppStore } from '../store/AppStore'
import type { Transaction } from '../types'

export default function HomeScreen() {
  const navigation = useNavigation<any>()
  const { state } = useAppStore()

  const totals = useMemo(() => computeThisMonthTotalsByCurrency(state, Date.now()), [state])

  const accounts = useMemo(() => {
    return Object.values(state.accounts)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => ({ account: a, balanceMinor: computeAccountBalanceMinor(state, a.id) }))
  }, [state])

  const recent = useMemo(() => selectTransactionsDescending(state.transactions).slice(0, 10), [state.transactions])

  const actions = useMemo(() => {
    return [
      { key: 'expense', label: 'Expense', onPress: () => navigation.navigate('AddExpense') },
      { key: 'income', label: 'Income', onPress: () => navigation.navigate('AddIncome') },
      { key: 'transfer', label: 'Transfer', onPress: () => navigation.navigate('AddTransfer') },
      {
        key: 'scan',
        label: 'Receipt',
        onPress: () => navigation.navigate('AddExpense', { autoOpenAttachments: true }),
      },
    ]
  }, [navigation])

  return (
    <SafeAreaView style={styles.root}>
      <FlatList
        data={recent}
        keyExtractor={(t) => t.id}
        ListHeaderComponent={
          <View>
            <View style={styles.header}>
              <Text style={styles.title}>Home</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>This month</Text>
              {totals.length === 0 ? (
                <Text style={styles.muted}>No transactions yet.</Text>
              ) : (
                totals.map((t) => (
                  <View key={t.currency} style={styles.row}>
                    <Text style={styles.rowTitle}>{t.currency}</Text>
                    <Text style={styles.rowValue}>
                      +{(t.incomeMinor / 100).toFixed(2)} / -{(t.expenseMinor / 100).toFixed(2)}
                    </Text>
                  </View>
                ))
              )}
            </View>

            <View style={styles.card}>
              <Text style={styles.cardTitle}>Accounts</Text>
              {accounts.map(({ account, balanceMinor }) => (
                <View key={account.id} style={styles.row}>
                  <Text style={styles.rowTitle}>{account.name}</Text>
                  <Text style={styles.rowValue}>
                    {(balanceMinor / 100).toFixed(2)} {account.currency}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent</Text>
            </View>
          </View>
        }
        renderItem={({ item }) => {
          const category = item.categoryId ? state.categories[item.categoryId] : undefined
          return <TransactionListItem tx={item as Transaction} category={category} />
        }}
        ListEmptyComponent={<Text style={styles.empty}>No transactions yet.</Text>}
        contentContainerStyle={styles.content}
      />

      <RadialFab actions={actions} />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    paddingBottom: 120,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
  },
  card: {
    backgroundColor: '#ffffff',
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 14,
    padding: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
  },
  cardTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  muted: {
    color: '#6b7280',
    fontSize: 13,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
  },
  rowTitle: {
    flex: 1,
    color: '#111827',
    fontSize: 14,
    fontWeight: '600',
  },
  rowValue: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '700',
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#111827',
  },
  empty: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    color: '#6b7280',
  },
})

