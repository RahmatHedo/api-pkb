import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

export default function CharacterCard({ item, onPress, accent }) {
  return (
    <TouchableOpacity style={styles.card} activeOpacity={0.9} onPress={onPress}>
      <Image source={{ uri: item.imageSm || item.image }} style={styles.image} />
      <LinearGradient colors={['transparent', 'rgba(8,10,18,0.2)', 'rgba(8,10,18,0.95)']} style={StyleSheet.absoluteFill} />
      <View style={styles.topRow}>
        <View style={[styles.badge, { borderColor: accent }]}>
          <Text style={[styles.badgeText, { color: accent }]}>{item.publisher === 'Marvel Comics' ? 'MARVEL' : item.publisher === 'DC Comics' ? 'DC' : 'COMIC'}</Text>
        </View>
      </View>
      <View style={styles.bottom}>
        <Text style={styles.name} numberOfLines={1}>{item.name}</Text>
        <Text style={styles.sub} numberOfLines={1}>{item.fullName || 'Unknown identity'}</Text>
        <View style={styles.scoreRow}>
          <Ionicons name="flash" size={12} color={accent} />
          <Text style={styles.score}>{item.score}</Text>
          <Text style={styles.scoreLabel}>POWER SCORE</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48%',
    aspectRatio: 0.72,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#141824',
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  image: { width: '100%', height: '100%', position: 'absolute' },
  topRow: { padding: 10, alignItems: 'flex-start' },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: 'rgba(8,10,18,0.55)',
    borderWidth: 1,
  },
  badgeText: { fontSize: 8, fontFamily: 'Inter-Bold', letterSpacing: 1.5 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 12 },
  name: { color: '#f4f7fb', fontSize: 15, fontFamily: 'Inter-ExtraBold', letterSpacing: -0.2 },
  sub: { color: '#aab3c2', fontSize: 10, fontFamily: 'Inter-Medium', marginTop: 3 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, gap: 4 },
  score: { color: '#f4f7fb', fontSize: 13, fontFamily: 'Inter-Bold' },
  scoreLabel: { color: '#7f8a9a', fontSize: 8, fontFamily: 'Inter-SemiBold', letterSpacing: 1, marginLeft: 4 },
});
