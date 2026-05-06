import { StatusBar } from 'expo-status-bar'
import React from 'react'

import RootNavigator from './src/navigation/RootNavigator'
import { AppStoreProvider } from './src/store/AppStore'

export default function App() {
  return (
    <AppStoreProvider>
      <StatusBar style="auto" />
      <RootNavigator />
    </AppStoreProvider>
  )
}
