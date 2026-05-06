import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react'

import { loadPersistedState, savePersistedState } from '../storage/storage'
import type { Account, Category, Transaction } from '../types'
import { makeId } from '../utils/id'

type State = {
  accounts: Record<string, Account>
  categories: Record<string, Category>
  transactions: Record<string, Transaction>
  hydrated: boolean
}

type Action =
  | { type: 'HYDRATE'; payload: Omit<State, 'hydrated'> }
  | { type: 'ADD_ACCOUNT'; payload: Account }
  | { type: 'UPDATE_ACCOUNT'; payload: Account }
  | { type: 'ADD_CATEGORY'; payload: Category }
  | { type: 'UPDATE_CATEGORY'; payload: Category }
  | { type: 'UPSERT_TRANSACTION'; payload: Transaction }
  | { type: 'DELETE_TRANSACTION'; payload: { id: string } }

const AppStoreContext = createContext<{
  state: State
  actions: {
    addAccount: (partial: Pick<Account, 'name' | 'type' | 'currency'> & Partial<Pick<Account, 'openingBalanceMinor' | 'openingBalanceAt'>>) => void
    addCategory: (partial: Pick<Category, 'name' | 'type'>) => void
    upsertTransaction: (tx: Transaction) => void
    deleteTransaction: (id: string) => void
  }
} | null>(null)

function seedState(now: number): Omit<State, 'hydrated'> {
  const accountId = makeId('acct')
  const categoryFood = makeId('cat')
  const categorySalary = makeId('cat')

  const accounts: Record<string, Account> = {
    [accountId]: {
      id: accountId,
      name: 'Cash',
      type: 'cash',
      currency: 'USD',
      openingBalanceMinor: 0,
      openingBalanceAt: now,
      createdAt: now,
      updatedAt: now,
    },
  }

  const categories: Record<string, Category> = {
    [categoryFood]: { id: categoryFood, name: 'Food', type: 'expense', createdAt: now, updatedAt: now },
    [categorySalary]: { id: categorySalary, name: 'Salary', type: 'income', createdAt: now, updatedAt: now },
  }

  return { accounts, categories, transactions: {} }
}

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'HYDRATE':
      return { ...action.payload, hydrated: true }
    case 'ADD_ACCOUNT':
    case 'UPDATE_ACCOUNT':
      return { ...state, accounts: { ...state.accounts, [action.payload.id]: action.payload } }
    case 'ADD_CATEGORY':
    case 'UPDATE_CATEGORY':
      return { ...state, categories: { ...state.categories, [action.payload.id]: action.payload } }
    case 'UPSERT_TRANSACTION':
      return { ...state, transactions: { ...state.transactions, [action.payload.id]: action.payload } }
    case 'DELETE_TRANSACTION': {
      const next = { ...state.transactions }
      delete next[action.payload.id]
      return { ...state, transactions: next }
    }
    default:
      return state
  }
}

type Persisted = Omit<State, 'hydrated'>

export function AppStoreProvider({ children }: { children: React.ReactNode }) {
  const now = Date.now()
  const [state, dispatch] = useReducer(reducer, { ...seedState(now), hydrated: false })

  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      const persisted = await loadPersistedState<Persisted>()
      if (cancelled) return

      if (persisted) {
        dispatch({ type: 'HYDRATE', payload: persisted })
      } else {
        dispatch({ type: 'HYDRATE', payload: seedState(Date.now()) })
      }
    })()

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!state.hydrated) return

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    saveTimerRef.current = setTimeout(() => {
      const toPersist: Persisted = {
        accounts: state.accounts,
        categories: state.categories,
        transactions: state.transactions,
      }
      savePersistedState(toPersist).catch(() => {})
    }, 300)

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current)
    }
  }, [state.accounts, state.categories, state.transactions, state.hydrated])

  const actions = useMemo(() => {
    return {
      addAccount: (
        partial: Pick<Account, 'name' | 'type' | 'currency'> & Partial<Pick<Account, 'openingBalanceMinor' | 'openingBalanceAt'>>,
      ) => {
        const now = Date.now()
        const id = makeId('acct')
        const openingBalanceMinor = partial.openingBalanceMinor ?? 0
        const openingBalanceAt = partial.openingBalanceAt ?? now

        const account: Account = {
          id,
          name: partial.name,
          type: partial.type,
          currency: partial.currency,
          openingBalanceMinor,
          openingBalanceAt,
          createdAt: now,
          updatedAt: now,
        }
        dispatch({ type: 'ADD_ACCOUNT', payload: account })
      },
      addCategory: (partial: Pick<Category, 'name' | 'type'>) => {
        const now = Date.now()
        const id = makeId('cat')
        const category: Category = { id, name: partial.name, type: partial.type, createdAt: now, updatedAt: now }
        dispatch({ type: 'ADD_CATEGORY', payload: category })
      },
      upsertTransaction: (tx: Transaction) => {
        dispatch({ type: 'UPSERT_TRANSACTION', payload: tx })
      },
      deleteTransaction: (id: string) => {
        dispatch({ type: 'DELETE_TRANSACTION', payload: { id } })
      },
    }
  }, [])

  const value = useMemo(() => ({ state, actions }), [actions, state])

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore() {
  const ctx = useContext(AppStoreContext)
  if (!ctx) throw new Error('AppStoreProvider missing')
  return ctx
}

export function selectTransactionsDescending(transactions: Record<string, Transaction>) {
  return Object.values(transactions).sort((a, b) => b.occurredAt - a.occurredAt)
}

export function computeAccountBalanceMinor(state: State, accountId: string) {
  const account = state.accounts[accountId]
  if (!account) return 0

  const sum = Object.values(state.transactions).reduce((acc, tx) => {
    if (tx.accountId !== accountId) return acc
    if (tx.currency !== account.currency) return acc
    if (tx.type === 'expense') return acc - tx.amountMinor
    return acc + tx.amountMinor
  }, 0)

  return account.openingBalanceMinor + sum
}

export function computeThisMonthTotalsByCurrency(state: State, now: number) {
  const d = new Date(now)
  const start = new Date(d.getFullYear(), d.getMonth(), 1).getTime()

  const byCurrency = new Map<string, { incomeMinor: number; expenseMinor: number }>()

  for (const tx of Object.values(state.transactions)) {
    if (tx.type === 'transfer') continue
    if (tx.occurredAt < start || tx.occurredAt > now) continue

    const cur = byCurrency.get(tx.currency) ?? { incomeMinor: 0, expenseMinor: 0 }
    if (tx.type === 'income') cur.incomeMinor += tx.amountMinor
    if (tx.type === 'expense') cur.expenseMinor += tx.amountMinor
    byCurrency.set(tx.currency, cur)
  }

  return Array.from(byCurrency.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([currency, totals]) => ({ currency, ...totals }))
}

