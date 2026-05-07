import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useHabits } from '../hooks/useHabits';
import { HabitCard } from '../components/HabitCard';
import { HabitFormModal } from '../components/HabitFormModal';
import { Habit } from '../types';
import { CreateHabitInput } from '../api/habits';

export function HabitsScreen() {
  const { habits, isLoading, isError, createHabit, updateHabit, deleteHabit, completeHabit } =
    useHabits();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const completedToday = habits.filter((h) => h.completedDates.includes(today)).length;

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await Promise.resolve();
    } finally {
      setRefreshing(false);
    }
  }

  function openCreate() {
    setEditingHabit(null);
    setModalVisible(true);
  }

  function openEdit(habit: Habit) {
    setEditingHabit(habit);
    setModalVisible(true);
  }

  async function handleSubmit(data: CreateHabitInput) {
    if (editingHabit) {
      await updateHabit.mutateAsync({ id: editingHabit._id, data });
    } else {
      await createHabit.mutateAsync(data);
    }
    setModalVisible(false);
  }

  function handleDelete(id: string) {
    Alert.alert('Delete Habit', 'This will erase your streak data. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteHabit.mutate(id),
      },
    ]);
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Habits</Text>
          <Text style={styles.subtitle}>
            {completedToday}/{habits.length} done today
          </Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Text style={styles.addBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      {habits.length > 0 && (
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${habits.length ? (completedToday / habits.length) * 100 : 0}%` },
            ]}
          />
        </View>
      )}

      {isLoading && !habits.length ? (
        <ActivityIndicator style={styles.loader} color="#6366f1" size="large" />
      ) : isError ? (
        <Text style={styles.errorText}>Failed to load habits. Showing cached data.</Text>
      ) : null}

      <FlatList
        data={habits}
        keyExtractor={(h) => h._id}
        renderItem={({ item }) => (
          <HabitCard
            habit={item}
            onComplete={(id) => completeHabit.mutate(id)}
            onDelete={handleDelete}
            onEdit={openEdit}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>🌱</Text>
              <Text style={styles.emptyText}>No habits yet. Start building one!</Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#6366f1" />
        }
      />

      <HabitFormModal
        visible={modalVisible}
        habit={editingHabit}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
        loading={createHabit.isPending || updateHabit.isPending}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f9fafb' },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: { fontSize: 26, fontWeight: '700', color: '#111827' },
  subtitle: { fontSize: 13, color: '#6b7280', marginTop: 2 },
  addBtn: {
    backgroundColor: '#6366f1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  progressBar: {
    height: 4,
    backgroundColor: '#e5e7eb',
    marginHorizontal: 20,
    borderRadius: 2,
    marginBottom: 12,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#6366f1', borderRadius: 2 },
  list: { paddingHorizontal: 16, paddingBottom: 24 },
  loader: { marginTop: 40 },
  errorText: {
    textAlign: 'center',
    color: '#ef4444',
    fontSize: 13,
    marginHorizontal: 20,
    marginBottom: 8,
  },
  empty: { alignItems: 'center', paddingTop: 60 },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 15, color: '#9ca3af', textAlign: 'center' },
});
