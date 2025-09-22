export interface CardType {
    id: string;
    rank: number; // 6-14 (6-10, J=11, Q=12, K=13, A=14)
    suit: string; // "♠", "♥", "♦", "♣"
}

export interface Player {
    id: string;
    name: string;
    hand: CardType[]; // вместо any[]
    out?: boolean;
}
