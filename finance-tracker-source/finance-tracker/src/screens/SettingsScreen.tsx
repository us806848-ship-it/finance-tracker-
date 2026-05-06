import React, { useMemo, useState } from 'react'
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native'

import { computeAccountBalanceMinor, useAppStore } from '../store/AppStore'

type Row = { key: string; title: string; subtitle?: string }

export default function SettingsScreen() {
  const { state, actions } = useAppStore()

  const [newAccountName, setNewAccountName] = useState('')
  const [newCategoryName, setNewCategoryName] = useState('')

  const accountRows = useMemo(() => {
    return Object.values(state.accounts)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => {
        const balanceMinor = computeAccountBalanceMinor(state, a.id)
        return { key: a.id, title: a.name, subtitle: `${(balanceMinor / 100).toFixed(2)} ${a.currency}` }
      })
  }, [state])

  const categoryRows = useMemo(() => {
    return Object.values(state.categories)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ key: c.id, title: c.name, subtitle: c.type }))
  }, [state.categories])

  const rows: Row[] = useMemo(() => {
    return [
      { key: 'section_accounts', title: 'Accounts' },
      ...accountRows,
      { key: 'section_categories', title: 'Categories' },
      ...categoryRows,
    ]
  }, [accountRows, categoryRows])

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add account</Text>
        <View style={styles.formRow}>
          <TextInput
            value={newAccountName}
            onChangeText={setNewAccountName}
            placeholder="Account name"
            placeholderTextColor="#9ca3af"
            style={styles.input}
          />
          <Pressable
            style={styles.btn}
            onPress={() => {
              const name = newAccountName.trim()
              if (!name) return
              actions.addAccount({ name, type: 'other', currency: 'USD' })
              setNewAccountName('')
            }}
          >
            <Text style={styles.btnText}>Add</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Add category</Text>
        <View style={styles.formRow}>
          <TextInput
            value={newCategoryName}
            onChangeText={setNewCategoryName}
            placeholder="Category name"
            placeholderTextColor="#9ca3af"
            style={styles.input}
          />
          <Pressable
            style={styles.btn}
            onPress={() => {
              const name = newCategoryName.trim()
              if (!name) return
              actions.addCategory({ name, type: 'expense' })
              setNewCategoryName('')
            }}
          >
            <Text style={styles.btnText}>Add</Text>
          </Pressable>
        </View>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.key}
        renderItem={({ item }) => {
          const isSection = item.key.startsWith('section_')
          if (isSection) {
            return (
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>{item.title}</Text>
              </View>
            )
          }
          return (
            <View style={styles.row}>
              <Text style={styles.rowTitle}>{item.title}</Text>
              {item.subtitle ? <Text style={styles.rowSubtitle}>{item.subtitle}</Text> : null}
            </View>
          )
        }}
        contentContainerStyle={styles.listContent}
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
    fontWeight: '800',
    color: '#111827',
    marginBottom: 10,
  },
  formRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    color: '#111827',
    backgroundColor: '#ffffff',
  },
  btn: {
    marginLeft: 10,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '800',
    fontSize: 13,
  },
  listContent: {
    paddingBottom: 30,
  },
  sectionHeader: {
    paddingHorizontal: 16,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '900',
    color: '#111827',
  },
  row: {
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111827',
  },
  rowSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: '#6b7280',
  },
})

