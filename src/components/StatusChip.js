import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { STATUS_META } from "../constants";

export function StatusChip({ status }) {
  const meta = STATUS_META[status] || STATUS_META.Processing;

  return (
    <View style={[styles.chip, { backgroundColor: meta.background }]}>
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.text, { color: meta.color }]}>{meta.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    alignItems: "center",
    alignSelf: "flex-start",
    borderRadius: 999,
    flexDirection: "row",
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 6
  },
  dot: {
    borderRadius: 4,
    height: 8,
    width: 8
  },
  text: {
    fontSize: 12,
    fontWeight: "800"
  }
});
