import { useNavigation } from '@react-navigation/native'
import React, { useMemo, useState } from 'react'
import { Alert, KeyboardAvoidingView, Platform, Pressable, SafeAreaView, StyleSheet, Text, TextInput, View } from 'react-native'

import SelectModal from '../../components/SelectModal'
import { useAppStore } from '../../store/AppStore'
import type { Transaction } from '../../types'
import { makeId } from '../../utils/id'

function parseAmountMinor(input: string) {
  const normalized = input.replace(/,/g, '.').replace(/[^\d.]/g, '')
  if (!normalized) return 0
  const [a, b = ''] = normalized.split('.')
  const cents = (b + '00').slice(0, 2)
  return parseInt(a || '0', 10) * 100 + parseInt(cents || '0', 10)
}

export default function AddTransferScreen() {
  const navigation = useNavigation<any>()
  const { state, actions } = useAppStore()

  const accountOptions = useMemo(() => {
    return Object.values(state.accounts)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((a) => ({ key: a.id, title: a.name, subtitle: a.currency }))
  }, [state.accounts])

  const defaultFromId = accountOptions[0]?.key
  const defaultToId = accountOptions[1]?.key ?? accountOptions[0]?.key

  const [fromAccountId, setFromAccountId] = useState<string>(defaultFromId)
  const [toAccountId, setToAccountId] = useState<string>(defaultToId)
  const [amountText, setAmountText] = useState('')
  const [note, setNote] = useState('')

  const [fromModal, setFromModal] = useState(false)
  const [toModal, setToModal] = useState(false)

  const fromAccount = state.accounts[fromAccountId]
  const toAccount = state.accounts[toAccountId]

  const currency = fromAccount?.currency ?? 'USD'

  const save = () => {
    const amountMinor = parseAmountMinor(amountText)
    if (!fromAccountId || !toAccountId) {
      Alert.alert('Select accounts')
      return
    }
    if (fromAccountId === toAccountId) {
      Alert.alert('Choose different accounts')
      return
    }
    if (!fromAccount || !toAccount) {
      Alert.alert('Select accounts')
      return
    }
    if (fromAccount.currency !== toAccount.currency) {
      Alert.alert('Transfers are same-currency only in v1')
      return
    }
    if (amountMinor <= 0) {
      Alert.alert('Enter an amount')
      return
    }

    const now = Date.now()
    const transferId = makeId('tr')

    const outTx: Transaction = {
      id: makeId('tx'),
      type: 'transfer',
      amountMinor,
      currency,
      accountId: fromAccountId,
      note: note.trim() || undefined,
      occurredAt: now,
      createdAt: now,
      updatedAt: now,
      transferId,
      transferPeerAccountId: toAccountId,
      transferDirection: 'out',
    }

    const inTx: Transaction = {
      id: makeId('tx'),
      type: 'transfer',
      amountMinor,
      currency,
      accountId: toAccountId,
      note: note.trim() || undefined,
      occurredAt: now,
      createdAt: now,
      updatedAt: now,
      transferId,
      transferPeerAccountId: fromAccountId,
      transferDirection: 'in',
    }

    actions.upsertTransaction(outTx)
    actions.upsertTransaction(inTx)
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
            autoFocus
          />

          <View style={styles.row}>
            <View style={styles.col}>
              <Text style={styles.label}>From</Text>
              <Pressable style={styles.select} onPress={() => setFromModal(true)}>
                <Text style={styles.selectText} numberOfLines={1}>
                  {fromAccount?.name ?? 'Select'}
                </Text>
              </Pressable>
            </View>
            <View style={styles.col}>
              <Text style={styles.label}>To</Text>
              <Pressable style={styles.select} onPress={() => setToModal(true)}>
                <Text style={styles.selectText} numberOfLines={1}>
                  {toAccount?.name ?? 'Select'}
                </Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.label}>Currency</Text>
          <View style={styles.readonly}>
            <Text style={styles.readonlyText}>{currency}</Text>
          </View>

          <Text style={styles.label}>Note</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            placeholder="Optional"
            placeholderTextColor="#9ca3af"
            style={[styles.input, styles.multiline]}
            multiline
          />

          <Pressable style={styles.saveBtn} onPress={save}>
            <Text style={styles.saveText}>Save</Text>
          </Pressable>
        </View>

        <SelectModal
          visible={fromModal}
          title="From account"
          options={accountOptions}
          selectedKey={fromAccountId}
          onSelect={setFromAccountId}
          onClose={() => setFromModal(false)}
        />
        <SelectModal
          visible={toModal}
          title="To account"
          options={accountOptions}
          selectedKey={toAccountId}
          onSelect={setToAccountId}
          onClose={() => setToModal(false)}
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
  readonly: {
    height: 44,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    justifyContent: 'center',
  },
  readonlyText: { color: '#111827', fontWeight: '800', fontSize: 13 },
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

