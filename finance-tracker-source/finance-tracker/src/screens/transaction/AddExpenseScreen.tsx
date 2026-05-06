import { useNavigation, useRoute } from '@react-navigation/native'
import React, { useMemo, useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native'

import AttachmentPicker from '../../components/AttachmentPicker'
import SelectModal from '../../components/SelectModal'
import { useAppStore } from '../../store/AppStore'
import type { RootStackParamList } from '../../navigation/types'
import type { Attachment, Transaction } from '../../types'
import { makeId } from '../../utils/id'

function parseAmountMinor(input: string) {
  const normalized = input.replace(/,/g, '.').replace(/[^\d.]/g, '')
  if (!normalized) return 0
  const [a, b = ''] = normalized.split('.')
  const cents = (b + '00').slice(0, 2)
  return parseInt(a || '0', 10) * 100 + parseInt(cents || '0', 10)
}

export default function AddExpenseScreen() {
  const navigation = useNavigation<any>()
  const route = useRoute<any>() as { params?: RootStackParamList['AddExpense'] }
  const autoOpenAttachments = route.params?.autoOpenAttachments

  const { state, actions } = useAppStore()

  const accountOptions = useMemo(() => {
    return Object.values(state.accounts)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => ({ key: a.id, title: a.name, subtitle: a.currency }))
  }, [state.accounts])

  const categoryOptions = useMemo(() => {
    return Object.values(state.categories)
      .filter((c) => c.type === 'expense')
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((c) => ({ key: c.id, title: c.name }))
  }, [state.categories])

  const defaultAccountId = accountOptions[0]?.key
  const [accountId, setAccountId] = useState<string>(defaultAccountId)
  const [currency, setCurrency] = useState<string>(() => state.accounts[defaultAccountId]?.currency ?? 'USD')
  const [categoryId, setCategoryId] = useState<string | undefined>(undefined)
  const [amountText, setAmountText] = useState('')
  const [note, setNote] = useState('')
  const [attachments, setAttachments] = useState<Attachment[]>([])

  const [accountModal, setAccountModal] = useState(false)
  const [categoryModal, setCategoryModal] = useState(false)

  const selectedAccountName = state.accounts[accountId]?.name ?? 'Select account'
  const selectedCategoryName = categoryId ? state.categories[categoryId]?.name : 'Uncategorized'

  const save = () => {
    const amountMinor = parseAmountMinor(amountText)
    if (!accountId) {
      Alert.alert('Select an account')
      return
    }
    if (amountMinor <= 0) {
      Alert.alert('Enter an amount')
      return
    }

    const now = Date.now()
    const tx: Transaction = {
      id: makeId('tx'),
      type: 'expense',
      amountMinor,
      currency: currency.trim().toUpperCase() || 'USD',
      accountId,
      categoryId,
      note: note.trim() || undefined,
      occurredAt: now,
      createdAt: now,
      updatedAt: now,
      attachments: attachments.length ? attachments : undefined,
    }

    actions.upsertTransaction(tx)
    navigation.goBack()
  }

  return (
    <SafeAreaView style={styles.root}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <View style={styles.content}>
          <Text style={styles.label}>Amount</Text>
          <TextInput
            value={amountText}
            onChangeText={setAmountText}
            placeholder="0.00"
            placeholderTextColor="#9ca3af"
            keyboardType="decimal-pad"
            style={styles.input}
            autoFocus={!autoOpenAttachments}
          />

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>Account</Text>
              <Pressable
                style={styles.select}
                onPress={() => {
                  setAccountModal(true)
                }}
              >
                <Text style={styles.selectText} numberOfLines={1}>
                  {selectedAccountName}
                </Text>
              </Pressable>
            </View>

            <View style={styles.col}>
              <Text style={styles.label}>Currency</Text>
              <TextInput
                value={currency}
                onChangeText={setCurrency}
                placeholder="USD"
                placeholderTextColor="#9ca3af"
                style={styles.input}
                autoCapitalize="characters"
                maxLength={6}
              />
            </View>
          </View>

          <Text style={styles.label}>Category</Text>
          <Pressable style={styles.select} onPress={() => setCategoryModal(true)}>
            <Text style={styles.selectText} numberOfLines={1}>
              {selectedCategoryName}
            </Text>
          </Pressable>

          <Text style={styles.label}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Optional"
            placeholderTextColor="#9ca3af"
            style={[styles.input, styles.multiline]}
            multiline
          />

          <AttachmentPicker attachments={attachments} onChange={setAttachments} autoOpen={autoOpenAttachments} />

          <Pressable style={styles.saveBtn} onPress={save}>
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>

        <SelectModal
          visible={accountModal}
          title="Select account"
          options={accountOptions}
          selectedKey={accountId}
          onSelect={(id) => {
            setAccountId(id)
            const acct = state.accounts[id]
            if (acct) setCurrency(acct.currency)
          }}
          onClose={() => setAccountModal(false)}
        />

        <SelectModal
          visible={categoryModal}
          title="Select category"
          options={[{ key: 'none', title: 'Uncategorized' }, ...categoryOptions]}
          selectedKey={categoryId ?? 'none'}
          onSelect={(id) => {
            setCategoryId(id === 'none' ? undefined : id)
          }}
          onClose={() => setCategoryModal(false)}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#f3f4f6' },
  flex: { flex: 1 },
  content: { padding: 16 },
  label: { fontSize: 12, fontWeight: '900', color: '#111827', marginTop: 12, marginBottom: 6 },
  input: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    color: '#111827',
  },
  multiline: {
    height: 88,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  row: { flexDirection: 'row', gap: 12 },
  col: { flex: 1 },
  select: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
  },
  selectText: { color: '#111827', fontWeight: '700', fontSize: 13 },
  saveBtn: {
    marginTop: 16,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: { color: '#ffffff', fontSize: 14, fontWeight: '900' },
})

