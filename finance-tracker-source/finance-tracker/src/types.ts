export type CurrencyCode = string

export type TransactionType = 'expense' | 'income' | 'transfer'

export type AccountType = 'cash' | 'bank' | 'credit' | 'other'

export type Account = {
  id: string
  name: string
  type: AccountType
  currency: CurrencyCode
  openingBalanceMinor: number
  openingBalanceAt: number
  createdAt: number
  updatedAt: number
}

export type Category = {
  id: string
  name: string
  type: 'expense' | 'income'
  createdAt: number
  updatedAt: number
}

export type Attachment = {
  id: string
  name: string
  uri: string
  mimeType?: string
  size?: number
  createdAt: number
}

export type Transaction = {
  id: string
  type: TransactionType
  amountMinor: number
  currency: CurrencyCode
  accountId: string
  categoryId?: string
  note?: string
  occurredAt: number
  createdAt: number
  updatedAt: number
  transferId?: string
  transferPeerAccountId?: string
  transferDirection?: 'out' | 'in'
  attachments?: Attachment[]
}

export type RecurrenceRule = {
  id: string
  frequency: 'daily' | 'weekly' | 'monthly'
  interval: number
  startAt: number
  endAt?: number
}

