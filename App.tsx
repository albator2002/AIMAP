import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View, ActivityIndicator, BackHandler, Platform, ScrollView, RefreshControl, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Location from 'expo-location';

export default function App() {
  const webViewRef = useRef<WebView>(null);
  const isPullToRefresh = useRef(false);
  const [canGoBack, setCanGoBack] = useState(false);
  const [visible, setVisible] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [isAtTop, setIsAtTop] = useState(true);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          "Localisation requise",
          "Cette application nécessite l'accès à la localisation pour afficher les stations-service à proximité sur la carte.",
          [{ text: "OK" }]
        );
      }
    })();
  }, []);

  useEffect(() => {
    // Only register back button handler on Android
    if (Platform.OS !== 'android') return;

    const onBackPress = () => {
      if (canGoBack && webViewRef.current) {
        webViewRef.current.goBack();
        return true; // Prevents default behavior (exiting the app)
      }
      return false; // Exits the app
    };

    const subscription = BackHandler.addEventListener('hardwareBackPress', onBackPress);

    return () => {
      subscription.remove();
    };
  }, [canGoBack]);

  const handlePullToRefresh = () => {
    setRefreshing(true);
    isPullToRefresh.current = true;
    if (webViewRef.current) {
      webViewRef.current.reload();
    }
  };

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
        <StatusBar style="auto" />
        <View style={styles.webviewContainer}>
          <ScrollView
            contentContainerStyle={styles.scrollViewContent}
            scrollEnabled={isAtTop}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handlePullToRefresh}
                enabled={isAtTop}
              />
            }
          >
            <WebView
              ref={webViewRef}
              source={{ uri: 'https://regieessencequebec.ca/?app=true' }}
              style={styles.webview}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              geolocationEnabled={true}
              onNavigationStateChange={(navState) => {
                setCanGoBack(navState.canGoBack);
              }}
              onScroll={(event) => {
                const y = event.nativeEvent.contentOffset.y;
                setIsAtTop(y <= 0);
              }}
              onLoadStart={() => {
                if (!isPullToRefresh.current) {
                  setVisible(true);
                }
              }}
              onLoadEnd={() => {
                setVisible(false);
                setRefreshing(false);
                isPullToRefresh.current = false;
              }}
            />
          </ScrollView>
          {visible && (
            <ActivityIndicator
              size="large"
              color="#0066cc"
              style={styles.loadingIndicator}
            />
          )}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  webviewContainer: {
    flex: 1,
    position: 'relative',
  },
  scrollViewContent: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  loadingIndicator: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
});
// 
