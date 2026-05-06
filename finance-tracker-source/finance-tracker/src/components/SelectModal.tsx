import React from 'react'
import { FlatList, Modal, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native'

export type SelectOption = { key: string; title: string; subtitle?: string }

export default function SelectModal({
  visible,
  title,
  options,
  selectedKey,
  onSelect,
  onClose,
}: {
  visible: boolean
  title: string
  options: SelectOption[]
  selectedKey?: string
  onSelect: (key: string) => void
  onClose: () => void
}) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.root}>
        <View style={styles.header}>
          <Text style={styles.title}>{title}</Text>
          <Pressable style={styles.closeBtn} onPress={onClose}>
            <Text style={styles.closeText}>Close</Text>
          </Pressable>
        </View>

        <FlatList
          data={options}
          keyExtractor={(o) => o.key}
          renderItem={({ item }) => {
            const selected = item.key === selectedKey
            return (
              <Pressable
                onPress={() => {
                  onSelect(item.key)
                  onClose()
                }}
                style={[styles.row, selected ? styles.rowSelected : null]}
              >
                <View style={styles.left}>
                  <Text style={styles.rowTitle}>{item.title}</Text>
                  {item.subtitle ? <Text style={styles.rowSubtitle}>{item.subtitle}</Text> : null}
                </View>
                {selected ? <Text style={styles.check}>✓</Text> : null}
              </Pressable>
            )
          }}
        />
      </SafeAreaView>
    </Modal>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#ffffff' },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: { flex: 1, fontSize: 18, fontWeight: '900', color: '#111827' },
  closeBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#111827',
  },
  closeText: { color: '#ffffff', fontWeight: '800', fontSize: 12 },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e5e7eb',
    flexDirection: 'row',
    alignItems: 'center',
  },
  rowSelected: {
    backgroundColor: '#f3f4f6',
  },
  left: { flex: 1 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: '#111827' },
  rowSubtitle: { marginTop: 2, fontSize: 12, color: '#6b7280' },
  check: { fontSize: 16, fontWeight: '900', color: '#111827' },
})

