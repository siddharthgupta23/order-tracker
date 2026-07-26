import React from "react";
import { Linking, Pressable, StyleSheet, Text } from "react-native";

export function CreditFooter() {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => Linking.openURL("https://digitalheroesco.com")}
      style={styles.footer}
    >
      <Text style={styles.text}>Built for Digital Heroes Training Task</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  footer: {
    alignItems: "center",
    paddingVertical: 18
  },
  text: {
    color: "#2563eb",
    fontSize: 13,
    fontWeight: "700"
  }
});
