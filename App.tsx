import { NavigationContainer, useNavigationContainerRef } from "@react-navigation/native"
import { useEffect } from 'react'; 
import { StatusBar } from "expo-status-bar"
import { SafeAreaProvider } from "react-native-safe-area-context"
import { AuthProvider, useAuth } from "./src/contexts/AuthContext"
import { DataProvider } from "./src/contexts/DataContext"
import AppNavigator from "./src/navigation/AppNavigator"
import { ThemeProvider } from "./src/contexts/ThemeContext"

export default function App() {
  const navigationRef = useNavigationContainerRef();
  const { user, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !user && navigationRef.isReady()) {
      navigationRef.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    }
  }, [user, isLoading, navigationRef]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <DataProvider>
            <NavigationContainer ref={navigationRef}>
              <StatusBar style="auto" />
              <AppNavigator />
            </NavigationContainer>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  )
}

