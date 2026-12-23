import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export default function StatBar({ label, value, color = '#7cf7c5' }) {
  const pct = Math.max(0, Math.min(100, Number(value) || 0));
  return (
    <View style={styles.row}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
      <Text style={styles.value}>{pct}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  label: { width: 72, color: '#9aa3b2', fontSize: 10, fontFamily: 'Inter-SemiBold', letterSpacing: 1, textTransform: 'uppercase' },
  track: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 999, overflow: 'hidden', marginHorizontal: 10 },
  fill: { height: '100%', borderRadius: 999 },
  value: { width: 28, textAlign: 'right', color: '#e8edf5', fontSize: 11, fontFamily: 'Inter-Bold' },
});
