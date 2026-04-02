import React, { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, View } from "react-native";
import * as ScreenOrientation from "expo-screen-orientation";
import GameScreen from "./src/screens/GameScreen";

export default function App() {
  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.LANDSCAPE
    ).catch(() => {
      // Orientation lock may not be supported on web
    });
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar style="light" hidden />
      <GameScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0d1117",
  },
});
