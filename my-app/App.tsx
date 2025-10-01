'use client';

import { StyleSheet, Text, View } from 'react-native'; 
import Navigation from './app/Navigation/index'; 
import './global.css'; 
import { SafeAreaProvider } from 'react-native-safe-area-context';

export default function App() { 
  return ( 
    <SafeAreaProvider> 
    <View style={{ flex: 1 }}> 
      <Navigation />
    </View> 
    </SafeAreaProvider> 
  ); 
} 