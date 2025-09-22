import React from 'react';
import { View, Text, StyleSheet } from 'react-native';


export default function CardView({ label, faceUp=true }: { label: string; faceUp?: boolean }){
if(!faceUp) return (
<View style={[styles.card, styles.back]} />
);
return (
<View style={styles.card}>
<Text style={styles.cardText}>{label}</Text>
</View>
);
}


const styles = StyleSheet.create({
card: { width: 60, height: 90, borderRadius: 8, borderWidth: 1, borderColor: '#0f172a', backgroundColor: '#fff', justifyContent:'center', alignItems:'center', marginRight:8 },
back: { backgroundColor: '#0f172a' },
cardText: { fontSize: 18, fontWeight: '700' }
});