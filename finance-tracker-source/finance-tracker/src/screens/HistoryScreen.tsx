import React, { useMemo, useState } from 'react'
import { FlatList, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native'

import TransactionListItem from '../components/TransactionListItem'
import { selectTransactionsDescending, useAppStore } from '../store/AppStore'

export default function HistoryScreen() {
  const { state } = useAppStore()
  const [query, setQuery] = useState('')

  const items = useMemo(() => {
    const all = selectTransactionsDescending(state.transactions)
    const q = query.trim().toLowerCase()
    if (!q) return all

    return all.filter((t) => {
      const cat = t.categoryId ? state.categories[t.categoryId]?.name : ''
      const note = t.note ?? ''
      const acct = state.accounts[t.accountId]?.name ?? ''
      return `${cat} ${note} ${acct} ${t.currency}`.toLowerCase().includes(q)
    })
  }, [query, state.accounts, state.categories, state.transactions])

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>History</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search"
          placeholderTextColor="#9ca3af"
          style={styles.search}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <FlatList
        data={items}
        keyExtractor={(t) => t.id}
        renderItem={({ item }) => {
          const category = item.categoryId ? state.categories[item.categoryId] : undefined
          return <TransactionListItem tx={item} category={category} />
        }}
        ListEmptyComponent={<Text style={styles.empty}>No transactions.</Text>}
        contentContainerStyle={styles.content}
      />
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  search: {
    height: 42,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    color: '#111827',
  },
  content: {
    paddingBottom: 24,
  },
  empty: {
    paddingHorizontal: 16,
    paddingVertical: 24,
    color: '#6b7280',
  },
})

