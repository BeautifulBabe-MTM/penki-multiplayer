import React, { useEffect, useState } from "react";
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useSocket } from "../context/SocketContext";
import type { GameScreenProps } from "../types/navigation";
import type { Player, CardType } from "../types/game";
import { Card } from "../components/Card"
import { Opponent } from "../components/Opponent";

export default function GameScreen({ route }: GameScreenProps) {
    const { roomId, playerId } = route.params;
    const socket = useSocket();
    const insets = useSafeAreaInsets();

    const [players, setPlayers] = useState<Player[]>([]);
    const [stack, setStack] = useState<CardType[]>([]);
    const [logs, setLogs] = useState<string[]>([]);
    const [currentAttacker, setCurrentAttacker] = useState<string | null>(null);
    const [currentDefender, setCurrentDefender] = useState<string | null>(null);


    useEffect(() => {
        if (!socket) return;

        socket.emit("join_room", { roomId, playerId, name: playerId }, (res: any) => {
            if (!res?.ok) Alert.alert("Ошибка", res?.error || "Неизвестная ошибка");
        });

        socket.on("game_state", (st: { players?: Player[]; stack?: CardType[]; logs?: string[] }) => {
            const safePlayers: Player[] = Array.isArray(st.players) ? st.players : [];
            setPlayers(safePlayers.map(p => ({ ...p, hand: p.hand || [] })));
            setStack(Array.isArray(st.stack) ? st.stack : []);
            setLogs(Array.isArray(st.logs) ? st.logs : []);
        });

        socket.on("room_update", (st: { players?: Player[] }) => {
            const safePlayers = Array.isArray(st.players) ? st.players : [];
            setPlayers(safePlayers.map(p => ({ ...p, hand: p.hand || [] })));
        });

        return () => {
            socket.off("game_state");
            socket.off("room_update");
        };
    }, [socket]);

    const handleStartGame = () => {
        if (!socket) return;
        socket.emit("start_game", { roomId }, (res: any) => {
            if (res?.ok) Alert.alert("Игра начата!");
            else Alert.alert("Ошибка старта игры", res?.error || "Неизвестная ошибка");
        });
    };

    const handlePlayCard = (cardId: string) => {
        if (!socket) return;
        socket.emit("play_card", { roomId, playerId, cardId }, (res: any) => {
            if (res?.error) Alert.alert("Ошибка", res.error);
        });
    };

    const handleTakeBottom = () => {
        if (!socket) return;
        socket.emit("take_bottom", { roomId, playerId }, (res: any) => {
            if (res?.error) Alert.alert("Ошибка", res.error);
        });
    };

    if (!socket) return <Text style={{ color: "#fff" }}>⏳ Подключаемся...</Text>;

    const me = players.find(p => p.id === playerId);

    return (
        <ScrollView style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]} contentContainerStyle={{ paddingHorizontal: 16 }}>
            <View style={styles.header}>
                <Text style={styles.roomText}>Комната: {roomId}</Text>
                <Text style={styles.playerText}>Ваш ID: {playerId}</Text>
                <TouchableOpacity style={styles.startButton} onPress={handleStartGame}>
                    <Text style={styles.startButtonText}>🚀 Старт игры</Text>
                </TouchableOpacity>
            </View>


            {players.map(p => (
                <Opponent
                    key={p.id}
                    player={p}
                    isMe={p.id === playerId}
                    isAttacker={p.id === currentAttacker}
                    isDefender={p.id === currentDefender}
                />
            ))}
            <Text style={styles.sectionTitle}>Ваша рука:</Text>
            <View style={styles.handContainer}>
                {(me?.hand || []).map(c => (
                    <Card key={c.id} card={c} onPress={() => handlePlayCard(c.id)} />
                ))}
            </View>

            <View style={{ flexDirection: "row", marginVertical: 8 }}>
                <TouchableOpacity style={styles.takeButton} onPress={handleTakeBottom}>
                    <Text style={styles.takeButtonText}>🃏 Взять стопку</Text>
                </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>Стопка:</Text>
            <View style={styles.stackCard}>
                {(stack || []).map(c => (
                    <Card key={c.id} card={c} />
                ))}
            </View>

            <Text style={styles.sectionTitle}>Логи:</Text>
            <View style={styles.logsContainer}>
                {(logs || []).map((item, i) => (
                    <Text key={i} style={styles.logItem}>• {item}</Text>
                ))}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#0f172a" },
    header: { marginBottom: 20, borderBottomWidth: 1, borderBottomColor: "#334155", paddingBottom: 12 },
    roomText: { fontSize: 24, fontWeight: "bold", color: "#facc15", marginBottom: 4 },
    playerText: { fontSize: 16, color: "#cbd5e1", marginBottom: 8 },
    startButton: { backgroundColor: "#10b981", paddingVertical: 10, borderRadius: 8, alignItems: "center", marginTop: 8 },
    startButtonText: { fontSize: 16, fontWeight: "bold", color: "#fff" },
    sectionTitle: { fontSize: 20, fontWeight: "bold", color: "#38bdf8", marginTop: 16, marginBottom: 8 },
    playerCard: { backgroundColor: "#1e293b", padding: 12, borderRadius: 10, marginBottom: 8 },
    currentPlayerCard: { borderWidth: 2, borderColor: "#facc15" },
    attackerCard: { borderWidth: 2, borderColor: "#f87171" },
    defenderCard: { borderWidth: 2, borderColor: "#60a5fa" },
    playerName: { fontSize: 16, fontWeight: "600", color: "#fff" },
    handText: { marginTop: 6, fontSize: 14, color: "#38bdf8" },
    handContainer: { flexDirection: "row", flexWrap: "wrap", marginBottom: 12 },
    takeButton: { backgroundColor: "#fbbf24", padding: 10, borderRadius: 8 },
    takeButtonText: { fontWeight: "bold", color: "#000" },
    stackCard: { flexDirection: "row", flexWrap: "wrap", marginBottom: 16 },
    logsContainer: { backgroundColor: "#1e293b", borderRadius: 10, padding: 12, maxHeight: 200 },
    logItem: { fontSize: 14, color: "#94a3b8", marginBottom: 4 },
});
