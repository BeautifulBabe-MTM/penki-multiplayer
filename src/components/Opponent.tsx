import React from "react";
import { View, Text, StyleSheet } from "react-native";
import type { Player, CardType } from "../types/game";
import { Card } from "./Card";

interface OpponentProps {
  player: Player;
  isAttacker?: boolean;
  isDefender?: boolean;
  isMe?: boolean;
}

export function Opponent({ player, isAttacker, isDefender, isMe }: OpponentProps) {
  return (
    <View
      style={[
        styles.container,
        isMe && styles.me,
        isAttacker && styles.attacker,
        isDefender && styles.defender,
      ]}
    >
      <Text style={styles.name}>
        {player.name} {isMe ? "(Вы)" : ""} {player.out ? "❌" : ""}
      </Text>

      <View style={styles.hand}>
        {player.hand.length > 0 ? (
          <Text style={styles.cardCount}>Карт: {player.hand.length}</Text>
        ) : (
          <Text style={styles.empty}>нет карт</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#1e293b",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  name: { fontSize: 16, fontWeight: "600", color: "#fff", marginBottom: 4 },
  hand: { flexDirection: "row", flexWrap: "wrap" },
  empty: { color: "#94a3b8", fontStyle: "italic" },
  me: { borderWidth: 2, borderColor: "#facc15" },
  attacker: { borderWidth: 2, borderColor: "#f87171" },
  defender: { borderWidth: 2, borderColor: "#60a5fa" },
  cardCount: { color: "#38bdf8", fontWeight: "bold" },
});
