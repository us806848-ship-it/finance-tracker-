import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { NavigationContainer } from '@react-navigation/native'
import React from 'react'

import AddExpenseScreen from '../screens/transaction/AddExpenseScreen'
import AddIncomeScreen from '../screens/transaction/AddIncomeScreen'
import AddTransferScreen from '../screens/transaction/AddTransferScreen'
import { MainTabs } from './MainTabs'
import type { RootStackParamList } from './types'

const Stack = createNativeStackNavigator<RootStackParamList>()

export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="AddExpense" component={AddExpenseScreen} options={{ title: 'Add expense' }} />
        <Stack.Screen name="AddIncome" component={AddIncomeScreen} options={{ title: 'Add income' }} />
        <Stack.Screen name="AddTransfer" component={AddTransferScreen} options={{ title: 'Add transfer' }} />
      </Stack.Navigator>
    </NavigationContainer>
  )
}

