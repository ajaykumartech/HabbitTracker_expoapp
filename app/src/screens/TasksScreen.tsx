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
import { useTasks } from '../hooks/useTasks';
import { TaskCard } from '../components/TaskCard';
import { TaskFormModal } from '../components/TaskFormModal';
import { Task } from '../types';
import { CreateTaskInput } from '../api/tasks';

export function TasksScreen() {
  const { tasks, isLoading, isError, createTask, updateTask, deleteTask, toggleTask } = useTasks();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'done'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = tasks.filter((t) => {
    if (filter === 'pending') return !t.isCompleted;
    if (filter === 'done') return t.isCompleted;
    return true;
  });

  async function handleRefresh() {
    setRefreshing(true);
    try {
      await Promise.resolve();
    } finally {
      setRefreshing(false);
    }
  }

  function openCreate() {
    setEditingTask(null);
    setModalVisible(true);
  }

  function openEdit(task: Task) {
    setEditingTask(task);
    setModalVisible(true);
  }

  async function handleSubmit(data: CreateTaskInput) {
    if (editingTask) {
      await updateTask.mutateAsync({ id: editingTask._id, data });
    } else {
      await createTask.mutateAsync(data);
    }
    setModalVisible(false);
  }

  function handleDelete(id: string) {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => deleteTask.mutate(id),
      },
    ]);
  }

  const pendingCount = tasks.filter((t) => !t.isCompleted).length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Tasks</Text>
          <Text style={styles.subtitle}>{pendingCount} pending</Text>
        </View>
        <TouchableOpacity style={styles.addBtn} onPress={openCreate}>
          <Text style={styles.addBtnText}>+ New</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.filterRow}>
        {(['all', 'pending', 'done'] as const).map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {isLoading && !tasks.length ? (
        <ActivityIndicator style={styles.loader} color="#6366f1" size="large" />
      ) : isError ? (
        <Text style={styles.errorText}>Failed to load tasks. Showing cached data.</Text>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(t) => t._id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggle={(id) => toggleTask.mutate(id)}
            onDelete={handleDelete}
            onEdit={openEdit}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>📋</Text>
              <Text style={styles.emptyText}>
                {filter === 'all' ? 'No tasks yet. Create your first task!' : `No ${filter} tasks.`}
              </Text>
            </View>
          ) : null
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor="#6366f1" />
        }
      />

      <TaskFormModal
        visible={modalVisible}
        task={editingTask}
        onClose={() => setModalVisible(false)}
        onSubmit={handleSubmit}
        loading={createTask.isPending || updateTask.isPending}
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
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: '#e5e7eb',
  },
  filterChipActive: { backgroundColor: '#6366f1' },
  filterText: { fontSize: 13, color: '#374151', fontWeight: '500' },
  filterTextActive: { color: '#fff' },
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
