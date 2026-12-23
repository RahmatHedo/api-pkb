import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { API_BASE } from '../lib/api';
import StatBar from '../components/StatBar';
import CharacterCard from '../components/CharacterCard';

const { width } = Dimensions.get('window');

const TABS = [
  { key: 'hero', label: 'HEROES', icon: 'shield-half-outline' },
  { key: 'villain', label: 'VILLAINS', icon: 'skull-outline' },
];

export default function HomeScreen() {
  const [tab, setTab] = useState('hero');
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [searchDraft, setSearchDraft] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const accent = tab === 'hero' ? '#7cf7c5' : '#ff6b6b';
  const accentSoft = tab === 'hero' ? 'rgba(124,247,197,0.12)' : 'rgba(255,107,107,0.12)';
  const bgTop = tab === 'hero' ? '#0a1410' : '#160a0a';

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      try {
        const params = new URLSearchParams({ type: tab, limit: '24' });
        if (query.trim()) params.set('search', query.trim());
        const res = await fetch(`${API_BASE}/api/characters?${params.toString()}`);
        if (!res.ok) throw new Error(`Server error ${res.status}`);
        const json = await res.json();
        const list = json.items || [];
        if (cancelled) return;
        setItems(list);
        setSelected((prev) => (prev && list.find((x) => x.id === prev.id) ? prev : list[0] || null));
        setError('');
      } catch (e) {
        if (cancelled) return;
        setError(
          e.message === 'Network request failed'
            ? 'Gagal terhubung ke backend. Pastikan server Express sudah jalan di port 3001.'
            : e.message
        );
        setItems([]);
        setSelected(null);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [tab, query, reloadKey]);

  const onSubmitSearch = () => {
    setLoading(true);
    setQuery(searchDraft.trim());
  };

  const onRefresh = () => {
    setRefreshing(true);
    setReloadKey((k) => k + 1);
  };

  const onChangeTab = (next) => {
    setTab(next);
    setQuery('');
    setSearchDraft('');
    setLoading(true);
  };

  const rest = useMemo(() => items.filter((it) => !selected || it.id !== selected.id), [items, selected]);
  const heroStats = selected?.powerstats || {};

  return (
    <View style={[styles.root, { backgroundColor: bgTop }]}>
      <StatusBar barStyle="light-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={accent} />}
        contentContainerStyle={styles.scroll}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>MULTIVERSE DATABASE</Text>
            <Text style={styles.title}>Character{'\n'}<Text style={{ color: accent }}>Archive.</Text></Text>
          </View>
          <View style={[styles.livePill, { borderColor: accentSoft, backgroundColor: accentSoft }]}>
            <View style={[styles.liveDot, { backgroundColor: accent }]} />
            <Text style={[styles.liveText, { color: accent }]}>LIVE API</Text>
          </View>
        </View>

        <View style={styles.tabRow}>
          {TABS.map((t) => {
            const active = t.key === tab;
            return (
              <TouchableOpacity
                key={t.key}
                style={[styles.tab, active && { backgroundColor: accentSoft, borderColor: accent }]}
                onPress={() => onChangeTab(t.key)}
                activeOpacity={0.85}
              >
                <Ionicons name={t.icon} size={15} color={active ? accent : '#6f7a8a'} />
                <Text style={[styles.tabText, active && { color: accent }]}>{t.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color="#6f7a8a" />
          <TextInput
            style={styles.searchInput}
            placeholder={`Cari ${tab === 'hero' ? 'hero' : 'villain'}...`}
            placeholderTextColor="#5c6675"
            value={searchDraft}
            onChangeText={setSearchDraft}
            onSubmitEditing={onSubmitSearch}
            returnKeyType="search"
          />
          {searchDraft.length > 0 && (
            <TouchableOpacity onPress={() => { setSearchDraft(''); setLoading(true); setQuery(''); }}>
              <Ionicons name="close-circle" size={18} color="#6f7a8a" />
            </TouchableOpacity>
          )}
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Ionicons name="cloud-offline-outline" size={22} color="#ff8a8a" />
            <Text style={styles.errorTitle}>Koneksi gagal</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={[styles.retryBtn, { borderColor: accent }]} onPress={onRefresh}>
              <Text style={[styles.retryText, { color: accent }]}>Coba lagi</Text>
            </TouchableOpacity>
          </View>
        ) : loading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator color={accent} size="large" />
            <Text style={styles.loadingText}>Mengambil data dari server...</Text>
          </View>
        ) : !selected ? (
          <View style={styles.loadingBox}>
            <Ionicons name="search-outline" size={28} color="#6f7a8a" />
            <Text style={styles.loadingText}>Tidak ada karakter ditemukan.</Text>
          </View>
        ) : (
          <>
            <View style={styles.featured}>
              <Image source={{ uri: selected.image }} style={styles.featuredImage} />
              <LinearGradient colors={['rgba(0,0,0,0.05)', 'rgba(0,0,0,0.25)', bgTop]} locations={[0, 0.45, 1]} style={StyleSheet.absoluteFill} />
              <View style={styles.featuredTop}>
                <View style={[styles.publisherPill, { backgroundColor: 'rgba(0,0,0,0.45)', borderColor: 'rgba(255,255,255,0.12)' }]}>
                  <Text style={styles.publisherText}>{selected.publisher || 'UNKNOWN'}</Text>
                </View>
                <View style={[styles.scorePill, { backgroundColor: accentSoft, borderColor: accent }]}>
                  <Ionicons name="flash" size={13} color={accent} />
                  <Text style={[styles.scorePillText, { color: accent }]}>{selected.score}</Text>
                </View>
              </View>
              <View style={styles.featuredBottom}>
                <Text style={styles.featuredLabel}>{tab === 'hero' ? 'FEATURED HERO' : 'FEATURED VILLAIN'}</Text>
                <Text style={styles.featuredName} numberOfLines={2}>{selected.name}</Text>
                <Text style={styles.featuredReal} numberOfLines={1}>{selected.fullName || 'Identity unknown'}</Text>
              </View>
            </View>

            <View style={styles.panel}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>Power Stats</Text>
                <Text style={[styles.panelTag, { color: accent }]}>{(selected.alignment || 'unknown').toUpperCase()}</Text>
              </View>
              <StatBar label="INT" value={heroStats.intelligence} color={accent} />
              <StatBar label="STR" value={heroStats.strength} color={accent} />
              <StatBar label="SPD" value={heroStats.speed} color={accent} />
              <StatBar label="DUR" value={heroStats.durability} color={accent} />
              <StatBar label="PWR" value={heroStats.power} color={accent} />
              <StatBar label="CBT" value={heroStats.combat} color={accent} />

              <View style={styles.metaGrid}>
                <MetaItem icon="briefcase-outline" label="Occupation" value={selected.occupation} accent={accent} />
                <MetaItem icon="location-outline" label="Birthplace" value={selected.placeOfBirth} accent={accent} />
                <MetaItem icon="book-outline" label="First Appearance" value={selected.firstAppearance} accent={accent} />
                <MetaItem icon="people-outline" label="Affiliation" value={selected.groupAffiliation} accent={accent} />
              </View>
            </View>

            <View style={styles.listHeader}>
              <View>
                <Text style={styles.listEyebrow}>ROSTER</Text>
                <Text style={styles.listTitle}>Karakter Lainnya</Text>
              </View>
              <Text style={styles.listCount}>{rest.length} karakter</Text>
            </View>

            <View style={styles.grid}>
              {rest.map((item) => (
                <CharacterCard key={item.id} item={item} accent={accent} onPress={() => setSelected(item)} />
              ))}
            </View>
          </>
        )}

        <View style={styles.footer}>
          <Text style={styles.footerText}>Data dari akabab superhero-api · Backend Express</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function MetaItem({ icon, label, value, accent }) {
  const display = value && value !== '-' ? value : 'Tidak diketahui';
  return (
    <View style={styles.metaItem}>
      <View style={styles.metaLabelRow}>
        <Ionicons name={icon} size={12} color={accent} />
        <Text style={styles.metaLabel}>{label}</Text>
      </View>
      <Text style={styles.metaValue} numberOfLines={2}>{display}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  scroll: { paddingBottom: 40 },
  header: { paddingTop: 58, paddingHorizontal: 22, paddingBottom: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  eyebrow: { color: '#6f7a8a', fontSize: 9, fontFamily: 'Inter-Bold', letterSpacing: 3, marginBottom: 10 },
  title: { color: '#f4f7fb', fontSize: 34, fontFamily: 'Inter-ExtraBold', lineHeight: 38, letterSpacing: -1 },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1, marginTop: 6 },
  liveDot: { width: 6, height: 6, borderRadius: 3 },
  liveText: { fontSize: 8, fontFamily: 'Inter-Bold', letterSpacing: 1.5 },
  tabRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 22, marginBottom: 14 },
  tab: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 12, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.04)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  tabText: { color: '#6f7a8a', fontSize: 10, fontFamily: 'Inter-Bold', letterSpacing: 2 },
  searchBox: { marginHorizontal: 22, marginBottom: 18, flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)', borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12 },
  searchInput: { flex: 1, color: '#f4f7fb', fontSize: 13, fontFamily: 'Inter-Medium', padding: 0 },
  featured: { marginHorizontal: 22, height: width * 1.05, borderRadius: 28, overflow: 'hidden', backgroundColor: '#1a1f2b', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', justifyContent: 'space-between' },
  featuredImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  featuredTop: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  publisherPill: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999, borderWidth: 1 },
  publisherText: { color: '#e8edf5', fontSize: 8, fontFamily: 'Inter-Bold', letterSpacing: 1.5 },
  scorePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, borderWidth: 1 },
  scorePillText: { fontSize: 14, fontFamily: 'Inter-ExtraBold' },
  featuredBottom: { padding: 20, paddingBottom: 22 },
  featuredLabel: { color: '#9aa3b2', fontSize: 9, fontFamily: 'Inter-Bold', letterSpacing: 2.5, marginBottom: 8 },
  featuredName: { color: '#f7f9fc', fontSize: 36, fontFamily: 'Inter-ExtraBold', letterSpacing: -1, lineHeight: 40 },
  featuredReal: { color: '#b8c3d4', fontSize: 13, fontFamily: 'Inter-Medium', marginTop: 8 },
  panel: { marginHorizontal: 22, marginTop: 16, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 22, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.07)' },
  panelHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  panelTitle: { color: '#f4f7fb', fontSize: 15, fontFamily: 'Inter-Bold', letterSpacing: -0.2 },
  panelTag: { fontSize: 9, fontFamily: 'Inter-Bold', letterSpacing: 2 },
  metaGrid: { marginTop: 14, gap: 12 },
  metaItem: { paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  metaLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  metaLabel: { color: '#8a95a6', fontSize: 9, fontFamily: 'Inter-Bold', letterSpacing: 1.5, textTransform: 'uppercase' },
  metaValue: { color: '#dce4ef', fontSize: 12, fontFamily: 'Inter-Medium', lineHeight: 18 },
  listHeader: { paddingHorizontal: 22, marginTop: 26, marginBottom: 14, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  listEyebrow: { color: '#6f7a8a', fontSize: 9, fontFamily: 'Inter-Bold', letterSpacing: 2.5, marginBottom: 4 },
  listTitle: { color: '#f4f7fb', fontSize: 20, fontFamily: 'Inter-ExtraBold', letterSpacing: -0.4 },
  listCount: { color: '#8a95a6', fontSize: 11, fontFamily: 'Inter-Medium' },
  grid: { paddingHorizontal: 22, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  loadingBox: { paddingVertical: 80, alignItems: 'center', gap: 14, paddingHorizontal: 30 },
  loadingText: { color: '#8a95a6', fontSize: 13, fontFamily: 'Inter-Medium', textAlign: 'center' },
  errorBox: { marginHorizontal: 22, marginTop: 20, padding: 24, borderRadius: 20, backgroundColor: 'rgba(255,107,107,0.06)', borderWidth: 1, borderColor: 'rgba(255,107,107,0.2)', alignItems: 'center', gap: 10 },
  errorTitle: { color: '#ffd4d4', fontSize: 16, fontFamily: 'Inter-Bold' },
  errorText: { color: '#d8a8a8', fontSize: 12, fontFamily: 'Inter-Medium', textAlign: 'center', lineHeight: 18 },
  retryBtn: { marginTop: 6, paddingHorizontal: 18, paddingVertical: 10, borderRadius: 999, borderWidth: 1 },
  retryText: { fontSize: 12, fontFamily: 'Inter-Bold' },
  footer: { paddingVertical: 28, alignItems: 'center' },
  footerText: { color: '#556070', fontSize: 10, fontFamily: 'Inter-Medium', letterSpacing: 0.5 },
});
