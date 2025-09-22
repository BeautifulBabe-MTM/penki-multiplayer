import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList } from "react-native";
import type { MenuScreenProps } from "../types/navigation";
import { useSocket } from "../context/SocketContext";

export default function MenuScreen({ navigation }: MenuScreenProps) {
  const socket = useSocket();
  const [rooms, setRooms] = useState<{ roomId: string; players: number }[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  useEffect(() => {
    if (!socket) return;

    // Запросить список комнат при загрузке
    socket.emit("get_rooms", (res: { roomId: string; players: number }[]) => {
      setRooms(res);
    });

    // Подписка на обновления комнат
    socket.on("room_list_update", (res: { roomId: string; players: number }[]) => {
      setRooms(res);
    });

    return () => {
      socket.off("room_list_update");
    };
  }, [socket]);

  if (!socket) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>⏳ Подключаемся к серверу...</Text>
      </View>
    );
  }

  const handleCreateRoom = () => {
    socket.emit(
      "create_room",
      { name: "Host" },
      (res: { ok?: boolean; roomId?: string; playerId?: string }) => {
        if (res?.ok && res.roomId && res.playerId) {
          navigation.navigate("Game", { roomId: res.roomId, playerId: res.playerId });
        } else {
          Alert.alert("Ошибка создания комнаты");
        }
      }
    );
  };

  const handleJoinRoom = () => {
    if (!selectedRoomId) {
      Alert.alert("Выберите комнату для присоединения");
      return;
    }

    socket.emit(
      "join_room",
      { roomId: selectedRoomId, name: "Guest" },
      (res: { ok?: boolean; playerId?: string; error?: string }) => {
        if (res?.ok && res.playerId) {
          navigation.navigate("Game", { roomId: selectedRoomId, playerId: res.playerId });
        } else {
          Alert.alert("Ошибка присоединения", res?.error || "Неизвестная ошибка");
        }
      }
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🃏 Пенёк онлайн</Text>

      <TouchableOpacity style={styles.button} onPress={handleCreateRoom}>
        <Text style={styles.buttonText}>Создать игру</Text>
      </TouchableOpacity>

      <Text style={{ color: "#fff", marginTop: 20, marginBottom: 10 }}>Существующие комнаты:</Text>
      <FlatList
        style={{ maxHeight: 200 }}
        data={rooms}
        keyExtractor={(item) => item.roomId}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[
              styles.roomButton,
              item.roomId === selectedRoomId && { backgroundColor: "#f59e0b" },
            ]}
            onPress={() => setSelectedRoomId(item.roomId)}
          >
            <Text style={styles.roomText}>{item.roomId} ({item.players} игроков)</Text>
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity style={styles.button} onPress={handleJoinRoom}>
        <Text style={styles.buttonText}>Присоединиться</Text>
      </TouchableOpacity>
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
    marginVertical: 10,
    width: 220,
    alignItems: "center",
  },
  buttonText: { fontSize: 18, color: "#fff", fontWeight: "600" },
  roomButton: {
    backgroundColor: "#1e40af",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginVertical: 4,
    width: 220,
    alignItems: "center",
  },
  roomText: { color: "#fff", fontSize: 16 },
});
