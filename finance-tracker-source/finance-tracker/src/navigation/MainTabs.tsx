import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import React from 'react'

import BudgetsScreen from '../screens/BudgetsScreen'
import HistoryScreen from '../screens/HistoryScreen'
import HomeScreen from '../screens/HomeScreen'
import SettingsScreen from '../screens/SettingsScreen'

export type TabsParamList = {
  Home: undefined
  History: undefined
  Budgets: undefined
  Settings: undefined
}

const Tab = createBottomTabNavigator<TabsParamList>()

export function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
      <Tab.Screen name="Budgets" component={BudgetsScreen} />
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  )
}
