import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import io, { Socket } from 'socket.io-client';
import type { MenuScreenProps } from '../types/navigation';

const SERVER = "http://192.168.0.103:3000"; // твой сервер

export default function MenuScreen({ navigation }: MenuScreenProps) {
    const joinOrCreateRoom = (roomId: string, playerId: string, name: string) => {
        const s: Socket = io(SERVER, { transports: ["websocket"] });

        s.on("connect", () => {
            console.log("connected", s.id);
            s.emit("join_room", { roomId, playerId, name }, (res: any) => {
                if (res?.ok) {
                    navigation.navigate("Game", { roomId, playerId, socket: s });
                } else {
                    alert("Ошибка подключения: " + res?.error);
                }
            });
        });

        s.on("connect_error", () => {
            alert("Не удалось подключиться к серверу");
        });
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>🃏 Пенёк онлайн</Text>

            <TouchableOpacity
                style={styles.button}
                onPress={() => joinOrCreateRoom('room1', 'me', 'Me')}
            >
                <Text style={styles.buttonText}>Создать игру</Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={styles.button}
                onPress={() => joinOrCreateRoom('room1', 'guest', 'Guest')}
            >
                <Text style={styles.buttonText}>Присоединиться</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f172a' },
    title: { fontSize: 28, fontWeight: 'bold', marginBottom: 40, color: '#facc15' },
    button: {
        backgroundColor: '#1d4ed8',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 12,
        marginVertical: 10,
        width: 220,
        alignItems: 'center',
    },
    buttonText: { fontSize: 18, color: '#fff', fontWeight: '600' },
});
