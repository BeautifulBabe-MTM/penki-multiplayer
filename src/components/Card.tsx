import React from "react";
import { TouchableOpacity, Text, StyleSheet } from "react-native";

interface CardProps {
  card: { rank: number; suit: string; id: string };
  onPress?: () => void;
}

export function Card({ card, onPress }: CardProps) {
  const rankMap = { 11: "J", 12: "Q", 13: "K", 14: "A" } as const;

  // приведение типа к ключам объекта
  const rank = rankMap[card.rank as keyof typeof rankMap] || card.rank;

  return (
    <TouchableOpacity onPress={onPress} style={styles.card}>
      <Text style={styles.cardText}>{rank}{card.suit}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 8,
    marginHorizontal: 4,
    minWidth: 50,
    alignItems: "center"
  },
  cardText: { fontWeight: "bold", fontSize: 16 }
});
