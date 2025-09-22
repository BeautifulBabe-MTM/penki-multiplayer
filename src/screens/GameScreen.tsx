import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    ScrollView,
} from "react-native";
import type { GameScreenProps } from "../types/navigation";
import io, { Socket } from "socket.io-client";

type Player = {
    id: string;
    name: string;
    hand: string[];
    out: boolean;
};

type GameState = {
    players: Player[];
    stack: string[];
    logs: string[];
};

const SERVER = "http://192.168.0.103:3000"; // твой локальный сервер

export default function GameScreen({ route, navigation }: GameScreenProps) {
    const { roomId, playerId } = route.params;
    const [socket, setSocket] = useState<Socket | null>(null);
    const [state, setState] = useState<GameState | null>(null);

    const me = state?.players.find((p) => p.id === playerId);

    useEffect(() => {
        const s = io(SERVER, { transports: ["websocket"] });
        setSocket(s);

        s.on("connect", () => {
            console.log("connected", s.id);
            s.emit("join_room", { roomId, playerId, name: playerId });
        });

        s.on("game_state", (st: GameState) => setState(st));

        s.on("disconnect", () => console.log("disconnected"));

        return () => {
            s.disconnect();
        };
    }, []);

    useEffect(() => {
        if (!socket) return;

        const handleRoomUpdate = (data: { players: { id: string; name: string }[] }) => {
            setState((prev) => prev ? {
                ...prev, players: prev.players.map(p => {
                    const updated = data.players.find(u => u.id === p.id);
                    return updated ? { ...p, name: updated.name } : p;
                })
            } : prev);
        };

        socket.on("room_update", handleRoomUpdate);
        return () => { socket.off("room_update", handleRoomUpdate); };
    }, [socket]);

    const playCard = (card: string) => {
        if (!socket) return;
        socket.emit("play_card", { roomId, playerId, card });
    };

    const drawCard = () => {
        if (!socket) return;
        socket.emit("draw_card", { roomId, playerId });
    };

    if (!socket || !me) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
                <Text style={{ color: "#fff", fontSize: 18, textAlign: "center" }}>
                    Нет подключения к серверу. Пожалуйста, вернитесь в меню и попробуйте снова.
                </Text>
                <TouchableOpacity
                    style={{ marginTop: 20, padding: 12, backgroundColor: "#ef4444", borderRadius: 8 }}
                    onPress={() => navigation.navigate("Menu")}
                >
                    <Text style={{ color: "#fff", fontWeight: "600" }}>Назад в меню</Text>
                </TouchableOpacity>
            </View>
        );
    }


    return (
        <View style={styles.container}>
            <Text style={styles.title}>Игра: {roomId}</Text>

            {/* Игроки */}
            <FlatList
                data={state?.players || []}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                    <Text style={styles.player}>
                        {item.name} ({item.hand.length} карт){item.out ? " ❌" : ""}
                    </Text>
                )}
            />

            {/* Стопка */}
            <Text style={styles.subtitle}>Стопка:</Text>
            <Text style={styles.stack}>{state?.stack.join(", ") || "—"}</Text>

            {/* Карты игрока */}
            <Text style={styles.subtitle}>Твои карты:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {me?.hand.map((card, i) => (
                    <TouchableOpacity
                        key={i}
                        style={styles.card}
                        onPress={() => playCard(card)}
                    >
                        <Text style={styles.cardText}>{card}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            <TouchableOpacity style={styles.drawButton} onPress={drawCard}>
                <Text style={styles.exitText}>Взять карту</Text>
            </TouchableOpacity>

            {/* Логи */}
            <Text style={styles.subtitle}>Логи:</Text>
            <View style={{ height: 150, marginTop: 5 }}>
                <FlatList
                    data={state?.logs || []}
                    keyExtractor={(_, i) => i.toString()}
                    renderItem={({ item }) => <Text style={styles.log}>{item}</Text>}
                />
            </View>



            {socket && me && (
                <TouchableOpacity
                    style={[
                        styles.drawButton,
                        { backgroundColor: me.hand.length === 0 ? "#10b981" : "#6b7280", marginTop: 10 }
                    ]}
                    disabled={me.hand.length > 0}
                    onPress={() => {
                        socket.emit("start_game", { roomId }, (res: { ok?: true; error?: string }) => {
                            if (res?.error) console.log("Ошибка старта:", res.error);
                        });
                    }}
                >
                    <Text style={styles.exitText}>Начать игру</Text>
                </TouchableOpacity>
            )}



            <TouchableOpacity
                style={styles.exitButton}
                onPress={() => navigation.navigate("Menu")}
            >
                <Text style={styles.exitText}>Выйти</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#111827", padding: 20 },
    title: { fontSize: 22, fontWeight: "bold", color: "#facc15", marginBottom: 10 },
    subtitle: { fontSize: 18, color: "#93c5fd", marginTop: 15 },
    player: { fontSize: 16, color: "#fff", marginVertical: 4 },
    stack: { fontSize: 16, color: "#fbbf24" },
    log: { fontSize: 14, color: "#9ca3af" },
    card: {
        backgroundColor: "#1f2937",
        padding: 12,
        marginRight: 8,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: "#facc15",
    },
    cardText: { color: "#fff", fontSize: 16 },
    drawButton: {
        marginTop: 15,
        backgroundColor: "#3b82f6",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
    },
    exitButton: {
        marginTop: 20,
        backgroundColor: "#ef4444",
        padding: 12,
        borderRadius: 8,
        alignItems: "center",
    },
    exitText: { color: "#fff", fontWeight: "600" },
});
