import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Habit } from '../types';

interface Props {
  habit: Habit;
  onComplete: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (habit: Habit) => void;
}

export function HabitCard({ habit, onComplete, onDelete, onEdit }: Props) {
  const today = new Date().toISOString().slice(0, 10);
  const doneToday = habit.completedDates.includes(today);

  return (
    <View style={styles.card}>
      <TouchableOpacity style={styles.completeBtn} onPress={() => onComplete(habit._id)}>
        <View style={[styles.ring, doneToday && styles.ringDone]}>
          <Text style={[styles.ringText, doneToday && styles.ringTextDone]}>
            {doneToday ? '✓' : '○'}
          </Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.content} onPress={() => onEdit(habit)}>
        <Text style={styles.title} numberOfLines={1}>{habit.title}</Text>
        {habit.description ? (
          <Text style={styles.description} numberOfLines={1}>{habit.description}</Text>
        ) : null}
        <View style={styles.streakRow}>
          <View style={styles.streakBadge}>
            <Text style={styles.streakLabel}>🔥 {habit.currentStreak} day streak</Text>
          </View>
          <Text style={styles.longestStreak}>Best: {habit.longestStreak}</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        onPress={() => onDelete(habit._id)}
        style={styles.deleteBtn}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Text style={styles.deleteIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  completeBtn: { marginRight: 12 },
  ring: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2.5,
    borderColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringDone: { backgroundColor: '#6366f1' },
  ringText: { fontSize: 18, color: '#6366f1' },
  ringTextDone: { color: '#fff', fontWeight: '700', fontSize: 16 },
  content: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 2 },
  description: { fontSize: 13, color: '#6b7280', marginBottom: 6 },
  streakRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  streakBadge: {
    backgroundColor: '#fef3c7',
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  streakLabel: { fontSize: 12, color: '#d97706', fontWeight: '600' },
  longestStreak: { fontSize: 11, color: '#9ca3af' },
  deleteBtn: { paddingLeft: 8 },
  deleteIcon: { fontSize: 14, color: '#9ca3af' },
});
