import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Task } from '../types';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

function formatDate(dateStr?: string) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(task: Task) {
  if (!task.dueDate || task.isCompleted) return false;
  return new Date(task.dueDate) < new Date();
}

export function TaskCard({ task, onToggle, onDelete, onEdit }: Props) {
  const overdue = isOverdue(task);

  return (
    <View style={[styles.card, task.isCompleted && styles.completed]}>
      <TouchableOpacity
        style={styles.checkbox}
        onPress={() => onToggle(task._id)}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <View style={[styles.checkCircle, task.isCompleted && styles.checkCircleDone]}>
          {task.isCompleted && <Text style={styles.checkMark}>✓</Text>}
        </View>
      </TouchableOpacity>

      <TouchableOpacity style={styles.content} onPress={() => onEdit(task)}>
        <Text
          style={[styles.title, task.isCompleted && styles.titleDone]}
          numberOfLines={2}
        >
          {task.title}
        </Text>
        {task.description ? (
          <Text style={styles.description} numberOfLines={1}>{task.description}</Text>
        ) : null}
        {task.dueDate ? (
          <Text style={[styles.date, overdue && styles.overdue]}>
            {overdue ? '⚠ ' : '📅 '}{formatDate(task.dueDate)}
          </Text>
        ) : null}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => onDelete(task._id)} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
        <Text style={styles.deleteIcon}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  completed: { opacity: 0.6 },
  checkbox: { marginRight: 12, paddingTop: 2 },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#6366f1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleDone: { backgroundColor: '#6366f1' },
  checkMark: { color: '#fff', fontSize: 13, fontWeight: '700' },
  content: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600', color: '#111827', marginBottom: 3 },
  titleDone: { textDecorationLine: 'line-through', color: '#9ca3af' },
  description: { fontSize: 13, color: '#6b7280', marginBottom: 4 },
  date: { fontSize: 12, color: '#6b7280' },
  overdue: { color: '#ef4444' },
  deleteBtn: { paddingLeft: 8 },
  deleteIcon: { fontSize: 14, color: '#9ca3af' },
});
