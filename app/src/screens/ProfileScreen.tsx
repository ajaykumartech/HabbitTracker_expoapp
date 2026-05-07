import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../hooks/useAuth';
import { useTasks } from '../hooks/useTasks';
import { useHabits } from '../hooks/useHabits';
import { Button } from '../components/Button';
import { syncQueue } from '../store/syncQueue';
import { useSyncQueue } from '../hooks/useSyncQueue';

export function ProfileScreen() {
  const { user, logout } = useAuth();
  const { tasks } = useTasks();
  const { habits } = useHabits();
  const { flush, pendingCount } = useSyncQueue();

  const completedTasks = tasks.filter((t) => t.isCompleted).length;
  const today = new Date().toISOString().slice(0, 10);
  const habitsCompletedToday = habits.filter((h) => h.completedDates.includes(today)).length;
  const topStreak = habits.reduce((max, h) => Math.max(max, h.currentStreak), 0);

  function handleLogout() {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Logout', style: 'destructive', onPress: logout },
    ]);
  }

  async function handleSyncNow() {
    await flush();
    Alert.alert('Sync Complete', 'Offline changes have been synchronized.');
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.container}>
        <View style={styles.avatarContainer}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text style={styles.name}>{user?.name}</Text>
          <Text style={styles.email}>{user?.email}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Tasks Done" value={completedTasks} />
          <StatCard label="Today's Habits" value={`${habitsCompletedToday}/${habits.length}`} />
          <StatCard label="Top Streak" value={`${topStreak}🔥`} />
        </View>

        {pendingCount > 0 && (
          <View style={styles.syncBanner}>
            <Text style={styles.syncBannerText}>
              {pendingCount} action{pendingCount > 1 ? 's' : ''} pending sync
            </Text>
            <Button
              title="Sync Now"
              onPress={handleSyncNow}
              variant="secondary"
              containerStyle={styles.syncBtn}
            />
          </View>
        )}

        <View style={styles.actions}>
          <Button title="Logout" onPress={handleLogout} variant="danger" />
        </View>
      </View>
    </SafeAreaView>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={statStyles.card}>
      <Text style={statStyles.value}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 1,
  },
  value: { fontSize: 20, fontWeight: '700', color: '#6366f1', marginBottom: 4 },
  label: { fontSize: 11, color: '#6b7280', textAlign: 'center' },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  container: { flex: 1, padding: 20 },
  avatarContainer: { alignItems: 'center', paddingVertical: 24 },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { fontSize: 28, fontWeight: '700', color: '#fff' },
  name: { fontSize: 20, fontWeight: '700', color: '#111827' },
  email: { fontSize: 14, color: '#6b7280', marginTop: 4 },
  statsRow: { flexDirection: 'row', marginBottom: 24 },
  syncBanner: {
    backgroundColor: '#fef3c7',
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  syncBannerText: { fontSize: 13, color: '#d97706', fontWeight: '500', flex: 1 },
  syncBtn: { marginLeft: 12, paddingVertical: 8, minHeight: 36 },
  actions: { marginTop: 'auto' },
});
