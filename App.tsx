// App.tsx
import { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Button,
  FlatList,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
} from 'react-native';
import { io, Socket } from 'socket.io-client';

const SERVER = 'http://192.168.0.103:3000';

type PlayerState = {
  id: string;
  name: string;
  hand: string[];
  handCount: number;
  penkiCount: number;
  openCard: string;
  out?: boolean;
};

type GameState = {
  trump: string;
  deckSize: number;
  discardSize: number;
  stack: string[];
  currentAttacker: string;
  currentDefender: string;
  players: PlayerState[];
  logs?: string[];
};

export default function App() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [roomId, setRoomId] = useState('room1');
  const [playerId] = useState('p' + Math.floor(Math.random() * 10000));
  const [name, setName] = useState('Player');
  const [state, setState] = useState<GameState | null>(null);

  useEffect(() => {
    //const s: Socket = io(SERVER, { transports: ['websocket'] });
    const s: Socket = io(SERVER);

    setSocket(s);

    s.on('connect', () => console.log('connected', s.id));
    s.on('room_update', (data: unknown) => console.log('room_update', data));
    s.on('game_state', (st: GameState) => setState(st));
    s.on('disconnect', () => console.log('disconnected'));

    return () => {
      s.disconnect();
    };
  }, []);

  const createRoom = () => {
    socket?.emit('create_room', { roomId, playerId, name }, (res: any) => {
      if (res?.error) Alert.alert('Error', res.error);
      else Alert.alert('Room created');
    });
  };

  const joinRoom = () => {
    socket?.emit('join_room', { roomId, playerId, name }, (res: any) => {
      if (res?.error) Alert.alert('Error', res.error);
      else Alert.alert('Joined');
    });
  };

  const startGame = () => {
    socket?.emit('start_game', { roomId }, (res: any) => {
      if (res?.error) Alert.alert('Error', res.error);
    });
  };

  const playCard = (cardStr: string) => {
    socket?.emit('play_card', { roomId, playerId, cardId: cardStr }, (res: any) => {
      if (res?.error) Alert.alert('Error', res.error);
    });
  };

  const defendWith = (cardStr: string) => {
    socket?.emit('defend_with', { roomId, playerId, cardId: cardStr }, (res: any) => {
      if (res?.error) Alert.alert('Error', res.error);
    });
  };

  const takeBottom = () => {
    socket?.emit('take_bottom', { roomId, playerId }, (res: any) => {
      if (res?.error) Alert.alert('Error', res.error);
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, padding: 10 }}>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TextInput value={roomId} onChangeText={setRoomId} style={styles.input} placeholder="Комната" />
        <TextInput value={name} onChangeText={setName} style={styles.input} placeholder="Имя" />
      </View>

      <View style={{ flexDirection: 'row', marginVertical: 8 }}>
        <Button title="Создать комнату" onPress={createRoom} />
        <View style={{ width: 8 }} />
        <Button title="Присоединиться" onPress={joinRoom} />
        <View style={{ width: 8 }} />
        <Button title="Начать игру" onPress={startGame} />
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: 'bold' }}>Состояние игры:</Text>
        {state ? (
          <>
            <Text>Козырь: {String(state.trump)}</Text>
            <Text>Колода: {state.deckSize}  Сброс: {state.discardSize}</Text>
            <Text>Стек (снизу → вверх): {state.stack.join(', ')}</Text>
            <Text>Атакующий: {state.currentAttacker}  Защитник: {state.currentDefender}</Text>

            <Text style={{ marginTop: 6, fontWeight: 'bold' }}>Игроки:</Text>
            <FlatList
              data={state.players}
              keyExtractor={p => p.id}
              renderItem={({ item, index }) => (
                <View style={{ padding: 6, borderBottomWidth: 1, borderColor: '#ddd' }}>
                  <Text>
                    {index}. {item.name} (карт: {item.handCount}) {item.out ? '[Вышел]' : ''}
                  </Text>
                  <Text>Карты на руках: {item.hand.join(' , ')}</Text>
                  <Text>Пенки: {item.penkiCount}  Открытая карта: {item.openCard}</Text>
                </View>
              )}
            />

            <Text style={{ marginTop: 6, fontWeight: 'bold' }}>Ваши действия (если ваш ход):</Text>

            <View style={{ marginTop: 6 }}>
              <Text>Сыграть карту (нажмите):</Text>
              <FlatList
                data={state.players.find(p => p.id === playerId)?.hand || []}
                horizontal
                keyExtractor={(i, idx) => String(idx)}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.card} onPress={() => playCard(item.replace(/\s/g, ''))}>
                    <Text>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            <View style={{ marginTop: 8 }}>
              <Text>Отразить карту (нажмите):</Text>
              <FlatList
                data={state.players.find(p => p.id === playerId)?.hand || []}
                horizontal
                keyExtractor={(i, idx) => 'd' + idx}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.card} onPress={() => defendWith(item.replace(/\s/g, ''))}>
                    <Text>{item}</Text>
                  </TouchableOpacity>
                )}
              />
            </View>

            <View style={{ marginTop: 10, flexDirection: 'row' }}>
              <Button title="Взять снизу" onPress={takeBottom} />
            </View>

            <Text style={{ marginTop: 8, fontWeight: 'bold' }}>Логи:</Text>
            <FlatList
              data={state.logs || []}
              keyExtractor={(i, idx) => String(idx)}
              renderItem={({ item }) => <Text>{item}</Text>}
            />
          </>
        ) : (
          <Text>Состояние игры пока недоступно. Присоединяйтесь к комнате и начните игру</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginRight: 6, flex: 1 },
  card: { padding: 8, borderWidth: 1, borderColor: '#444', marginRight: 6, borderRadius: 6, backgroundColor: '#fff' },
});
