import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { initDatabase } from '../database/db';

// On garde le splash visible pendant la préparation
SplashScreen.preventAutoHideAsync();

// Petit fondu propre
SplashScreen.setOptions({
  duration: 800,
  fade: true,
});

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function prepareApp() {
      try {
        // 1) Initialisation base de données
        initDatabase();

        // 2) Petit délai pour laisser le splash apparaître correctement
        await new Promise((resolve) => setTimeout(resolve, 900));
      } catch (error) {
        console.log('Erreur init app:', error);
      } finally {
        setIsReady(true);
      }
    }

    prepareApp();
  }, []);

  useEffect(() => {
    async function hideSplash() {
      if (isReady) {
        await SplashScreen.hideAsync();
      }
    }

    hideSplash();
  }, [isReady]);

  if (!isReady) {
    return null;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}