import type { NativeStackScreenProps } from "@react-navigation/native-stack";

export type RootStackParamList = {
  Menu: undefined;
  Game: { roomId: string; playerId: string };
};

export type MenuScreenProps = NativeStackScreenProps<RootStackParamList, "Menu">;
export type GameScreenProps = NativeStackScreenProps<RootStackParamList, "Game">;
