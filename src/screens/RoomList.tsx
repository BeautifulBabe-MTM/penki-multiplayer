import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList } from "react-native";
import { useSocket } from "../context/SocketContext";

export default function RoomsList({ navigation }: any) {
    const socket = useSocket();
    const [rooms, setRooms] = useState<{ roomId: string; players: number }[]>([]);

    // Получаем список комнат с сервера
    useEffect(() => {
        if (!socket) return;
        socket.emit("get_rooms", (res: { roomId: string; players: number }[]) => {
            setRooms(res);
        });

        // Можно подписаться на обновления комнат
        socket.on("room_list_update", (res: { roomId: string; players: number }[]) => {
            setRooms(res);
        });

        return () => {
            socket.off("room_list_update");
        };
    }, [socket]);

    const handleJoinRoom = (roomId: string) => {
        if (!socket) {
            Alert.alert("Нет подключения к серверу");
            return;
        }

        socket.emit("join_room", { roomId, name: "Guest" }, (res: { ok?: boolean; playerId?: string; error?: string }) => {
            if (res?.ok && res.playerId) {
                navigation.navigate("Game", { roomId, playerId: res.playerId });
            } else {
                Alert.alert("Ошибка присоединения", res?.error || "Неизвестная ошибка");
            }
        });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Список комнат</Text>
            <FlatList
                data={rooms}
                keyExtractor={(item) => item.roomId}
                renderItem={({ item }) => (
                    <TouchableOpacity style={styles.button} onPress={() => handleJoinRoom(item.roomId)}>
                        <Text style={styles.buttonText}>{item.roomId} ({item.players} игроков)</Text>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0f172a" },
    title: { fontSize: 28, fontWeight: "bold", marginBottom: 20, color: "#facc15" },
    button: {
        backgroundColor: "#1d4ed8",
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 12,
        marginVertical: 5,
        width: 250,
        alignItems: "center",
    },
    buttonText: { fontSize: 18, color: "#fff", fontWeight: "600" },
});
