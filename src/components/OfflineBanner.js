import React from "react";
import { StyleSheet, Text, View } from "react-native";

export function OfflineBanner({ visible, message }) {
  if (!visible) {
    return null;
  }

  return (
    <View style={styles.banner}>
      <Text style={styles.title}>Offline mode</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: "#fff7ed",
    borderColor: "#fed7aa",
    borderRadius: 8,
    borderWidth: 1,
    marginHorizontal: 18,
    marginTop: 12,
    padding: 12
  },
  title: {
    color: "#9a3412",
    fontSize: 13,
    fontWeight: "800"
  },
  message: {
    color: "#9a3412",
    fontSize: 13,
    lineHeight: 18,
    marginTop: 3
  }
});
