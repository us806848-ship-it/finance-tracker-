import * as DocumentPicker from 'expo-document-picker'
import * as ImagePicker from 'expo-image-picker'
import React, { useEffect, useMemo, useState } from 'react'
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native'

import type { Attachment } from '../types'
import { makeId } from '../utils/id'

function formatBytes(bytes?: number) {
  if (!bytes || bytes <= 0) return ''
  const mb = bytes / (1024 * 1024)
  if (mb >= 1) return `${mb.toFixed(1)} MB`
  const kb = bytes / 1024
  return `${kb.toFixed(0)} KB`
}

export default function AttachmentPicker({
  attachments,
  onChange,
  autoOpen,
}: {
  attachments: Attachment[]
  onChange: (next: Attachment[]) => void
  autoOpen?: boolean
}) {
  const [didAutoOpen, setDidAutoOpen] = useState(false)

  const exceeded = useMemo(() => attachments.some((a) => (a.size ?? 0) > 10 * 1024 * 1024), [attachments])

  const addFiles = async () => {
    const res = await DocumentPicker.getDocumentAsync({
      multiple: true,
      copyToCacheDirectory: true,
    })

    if (res.canceled) return

    const next = [...attachments]
    for (const f of res.assets) {
      if (f.size && f.size > 10 * 1024 * 1024) continue
      next.push({
        id: makeId('att'),
        name: f.name ?? 'Attachment',
        uri: f.uri,
        mimeType: f.mimeType,
        size: f.size,
        createdAt: Date.now(),
      })
    }
    onChange(next)
  }

  const addPhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Camera permission required')
      return
    }

    const res = await ImagePicker.launchCameraAsync({ quality: 0.8 })
    if (res.canceled) return

    const asset = res.assets[0]
    const next = [
      ...attachments,
      { id: makeId('att'), name: 'Photo', uri: asset.uri, mimeType: asset.mimeType, createdAt: Date.now() },
    ]
    onChange(next)
  }

  const remove = (id: string) => {
    onChange(attachments.filter((a) => a.id !== id))
  }

  useEffect(() => {
    if (!autoOpen || didAutoOpen) return
    setDidAutoOpen(true)
    void addFiles()
  }, [autoOpen, didAutoOpen])

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Attachments</Text>
        <Text style={styles.hint}>Max 10MB each</Text>
      </View>

      <View style={styles.actions}>
        <Pressable style={styles.btn} onPress={addFiles}>
          <Text style={styles.btnText}>Files</Text>
        </Pressable>
        <Pressable style={styles.btn} onPress={addPhoto}>
          <Text style={styles.btnText}>Camera</Text>
        </Pressable>
      </View>

      {exceeded ? <Text style={styles.warn}>Some files exceed 10MB and will be skipped.</Text> : null}

      {attachments.length === 0 ? (
        <Text style={styles.empty}>No attachments</Text>
      ) : (
        <View style={styles.list}>
          {attachments.map((a) => (
            <View key={a.id} style={styles.item}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName} numberOfLines={1}>
                  {a.name}
                </Text>
                <Text style={styles.itemMeta} numberOfLines={1}>
                  {a.mimeType ?? 'file'} {formatBytes(a.size)}
                </Text>
              </View>
              <Pressable style={styles.removeBtn} onPress={() => remove(a.id)}>
                <Text style={styles.removeText}>Remove</Text>
              </Pressable>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    marginTop: 12,
    backgroundColor: '#ffffff',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#e5e7eb',
    padding: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  title: {
    flex: 1,
    fontSize: 13,
    fontWeight: '900',
    color: '#111827',
  },
  hint: {
    fontSize: 12,
    color: '#6b7280',
  },
  actions: {
    flexDirection: 'row',
    marginTop: 10,
  },
  btn: {
    marginRight: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#111827',
  },
  btnText: { color: '#ffffff', fontWeight: '800', fontSize: 12 },
  warn: {
    marginTop: 10,
    color: '#b45309',
    fontSize: 12,
    fontWeight: '700',
  },
  empty: {
    marginTop: 10,
    color: '#6b7280',
    fontSize: 12,
  },
  list: { marginTop: 10 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#e5e7eb',
  },
  itemLeft: { flex: 1, paddingRight: 10 },
  itemName: { fontSize: 13, fontWeight: '700', color: '#111827' },
  itemMeta: { marginTop: 2, fontSize: 12, color: '#6b7280' },
  removeBtn: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#f3f4f6',
  },
  removeText: { fontSize: 12, fontWeight: '800', color: '#111827' },
})
