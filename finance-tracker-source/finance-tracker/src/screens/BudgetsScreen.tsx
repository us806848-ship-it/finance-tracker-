import React from 'react'
import { SafeAreaView, StyleSheet, Text, View } from 'react-native'

export default function BudgetsScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>Budgets</Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.body}>
          Budgets v1: monthly category budgets with optional per-budget cycle overrides (we’ll implement next).
        </Text>
      </View>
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
  body: {
    color: '#374151',
    fontSize: 14,
    lineHeight: 20,
  },
})

