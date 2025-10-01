import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { RootTabParamList } from '../Navigation';

// Define navigation stack param list
type RootStackParamList = {
  Task: undefined;
  // Add other screens here if needed
};

// Props for TaskScreen
type Props = NativeStackScreenProps<RootStackParamList, 'Task'>;

// Task type
type Task = {
  id: number;
  text: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  description?: string;
  createdAt: Date;
};
type TaskScreenProps = BottomTabScreenProps<RootTabParamList, "Tasks">;

const TaskScreen: React.FC<TaskScreenProps> = ({ navigation, route }) => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium');
  const [newTaskDescription, setNewTaskDescription] = useState('');
  const [filter, setFilter] = useState<'all' | 'completed' | 'pending'>('all');
  const [editingTask, setEditingTask] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [editTaskDescription, setEditTaskDescription] = useState('');

  // Load tasks from AsyncStorage
  useEffect(() => {
    loadTasks();
  }, []);

  // Save tasks whenever they change
  useEffect(() => {
    saveTasks();
  }, [tasks]);

  const loadTasks = async () => {
    try {
      const savedTasks = await AsyncStorage.getItem('todolist-tasks');
      if (savedTasks) {
        const parsedTasks: Task[] = JSON.parse(savedTasks).map((task: any) => ({
          ...task,
          createdAt: new Date(task.createdAt),
        }));
        setTasks(parsedTasks);
      }
    } catch (error) {
      console.error('Error loading tasks:', error);
    }
  };

  const saveTasks = async () => {
    try {
      await AsyncStorage.setItem('todolist-tasks', JSON.stringify(tasks));
    } catch (error) {
      console.error('Error saving tasks:', error);
    }
  };

  const handleSubmit = useCallback(() => {
    if (newTask.trim()) {
      const task: Task = {
        id: Date.now(),
        text: newTask.trim(),
        completed: false,
        priority: newTaskPriority,
        description: newTaskDescription.trim(),
        createdAt: new Date(),
      };

      setTasks(prev => [...prev, task]);
      setNewTask('');
      setNewTaskPriority('medium');
      setNewTaskDescription('');
      Keyboard.dismiss();
    }
  }, [newTask, newTaskPriority, newTaskDescription]);

  const toggleTask = useCallback((id: number) => {
    setTasks(prev =>
      prev.map(task => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  }, []);

  const deleteTask = useCallback((id: number) => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setTasks(prev => prev.filter(task => task.id !== id)),
      },
    ]);
  }, []);

  const startEditing = useCallback((task: Task) => {
    setEditingTask(task.id);
    setEditText(task.text);
    setEditTaskDescription(task.description || '');
  }, []);

  const saveEdit = useCallback(
    (id: number) => {
      if (editText.trim()) {
        setTasks(prev =>
          prev.map(task =>
            task.id === id
              ? { ...task, text: editText.trim(), description: editTaskDescription.trim() }
              : task
          )
        );
      }
      setEditingTask(null);
      setEditText('');
      setEditTaskDescription('');
    },
    [editText, editTaskDescription]
  );

  const cancelEdit = useCallback(() => {
    setEditingTask(null);
    setEditText('');
    setEditTaskDescription('');
  }, []);

  const filteredTasks = tasks.filter(task => {
    if (filter === 'completed') return task.completed;
    if (filter === 'pending') return !task.completed;
    return true;
  });

  const sortedTasks = filteredTasks.sort((a, b) => {
    const priorityOrder: Record<Task['priority'], number> = { high: 3, medium: 2, low: 1 };
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    return priorityOrder[b.priority] - priorityOrder[a.priority];
  });

  const completedCount = tasks.filter(task => task.completed).length;
  const totalCount = tasks.length;

  const getPriorityColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-500';
      case 'medium':
        return 'bg-yellow-500';
      case 'low':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityBgColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100';
      case 'medium':
        return 'bg-yellow-100';
      case 'low':
        return 'bg-green-100';
      default:
        return 'bg-gray-100';
    }
  };

  const getPriorityTextColor = (priority: Task['priority']) => {
    switch (priority) {
      case 'high':
        return 'text-red-800';
      case 'medium':
        return 'text-yellow-800';
      case 'low':
        return 'text-green-800';
      default:
        return 'text-gray-800';
    }
  };

  type PriorityPickerProps = {
    value: Task['priority'];
    onValueChange: (value: Task['priority']) => void;
    style?: string;
  };

  const PriorityPicker: React.FC<PriorityPickerProps> = ({ value, onValueChange, style }) => (
    <View className={`rounded-xl overflow-hidden ${style || ''}`}>
      <View className="flex-row rounded-xl p-1">
        {['low', 'medium', 'high'].map(priority => (
          <TouchableOpacity
            key={priority}
            onPress={() => onValueChange(priority as Task['priority'])}
            className={`flex-1 py-3 px-2 rounded-lg ${
              value === priority ? `${getPriorityBgColor(priority as Task['priority'])} shadow-sm` : 'bg-transparent'
            }`}
          >
            <Text
              className={`text-center text-sm font-medium capitalize ${
                value === priority ? getPriorityTextColor(priority as Task['priority']) : 'text-gray-500'
              }`}
            >
              {priority}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top']}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View className="flex-1 px-4">
              {/* Header */}
              <View className="mt-6 mb-4">
                <Text className="text-2xl font-bold text-blue-600">Tasks</Text>
                <Text className="text-gray-500 mt-1">Completed {completedCount}/{totalCount}</Text>
              </View>

              {/* New Task Form */}
              <View className="bg-white rounded-2xl shadow-sm p-4 mb-4 border border-gray-100">
                <Text className="text-gray-700 text-sm font-medium mb-2">Task title</Text>
                <View className="border border-gray-200 rounded-lg px-3 py-3 mb-3">
                  <TextInput
                    value={newTask}
                    onChangeText={setNewTask}
                    placeholder="What do you need to do?"
                    placeholderTextColor="#9CA3AF"
                    className="text-gray-900 text-base"
                    returnKeyType="done"
                    onSubmitEditing={handleSubmit}
                  />
                </View>

                <Text className="text-gray-700 text-sm font-medium mb-2">Description (optional)</Text>
                <View className="border border-gray-200 rounded-lg px-3 py-3 mb-3">
                  <TextInput
                    value={newTaskDescription}
                    onChangeText={setNewTaskDescription}
                    placeholder="Add some context..."
                    placeholderTextColor="#9CA3AF"
                    className="text-gray-900 text-base"
                    multiline
                  />
                </View>

                <Text className="text-gray-700 text-sm font-medium mb-2">Priority</Text>
                <PriorityPicker value={newTaskPriority} onValueChange={setNewTaskPriority} />

                <TouchableOpacity
                  onPress={handleSubmit}
                  activeOpacity={0.8}
                  className={`mt-4 py-3 rounded-lg items-center ${newTask.trim() ? 'bg-blue-600' : 'bg-blue-300'}`}
                  disabled={!newTask.trim()}
                >
                  <Text className="text-white font-semibold">Add Task</Text>
                </TouchableOpacity>
              </View>

              {/* Filters */}
              <View className="flex-row gap-2 mb-3">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'pending', label: 'Pending' },
                  { key: 'completed', label: 'Completed' },
                ].map((f: any) => (
                  <TouchableOpacity
                    key={f.key}
                    onPress={() => setFilter(f.key)}
                    className={`px-4 py-2 rounded-full border ${
                      filter === f.key ? 'bg-blue-50 border-blue-300' : 'bg-white border-gray-200'
                    }`}
                  >
                    <Text className={filter === f.key ? 'text-blue-700' : 'text-gray-600'}>{f.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Task List */}
              {sortedTasks.length === 0 ? (
                <View className="items-center py-12">
                  <Ionicons name="clipboard-outline" size={48} color="#9CA3AF" />
                  <Text className="text-gray-500 mt-2">No tasks yet. Add one above.</Text>
                </View>
              ) : (
                <View className="mb-8">
                  {sortedTasks.map(task => (
                    <View
                      key={task.id}
                      className={`mb-3 p-4 rounded-2xl border ${task.completed ? 'bg-gray-50 border-gray-200' : 'bg-white border-gray-100'} shadow-sm`}
                    >
                      <View className="flex-row items-start justify-between">
                        <TouchableOpacity onPress={() => toggleTask(task.id)} className="mr-3 mt-1">
                          <Ionicons
                            name={task.completed ? 'checkbox' : 'square-outline'}
                            size={24}
                            color={task.completed ? '#16A34A' : '#9CA3AF'}
                          />
                        </TouchableOpacity>

                        <View className="flex-1">
                          {editingTask === task.id ? (
                            <>
                              <View className="border border-gray-200 rounded-lg px-3 py-2 mb-2">
                                <TextInput
                                  value={editText}
                                  onChangeText={setEditText}
                                  placeholder="Edit title"
                                  placeholderTextColor="#9CA3AF"
                                  className="text-gray-900 text-base"
                                />
                              </View>
                              <View className="border border-gray-200 rounded-lg px-3 py-2 mb-2">
                                <TextInput
                                  value={editTaskDescription}
                                  onChangeText={setEditTaskDescription}
                                  placeholder="Edit description"
                                  placeholderTextColor="#9CA3AF"
                                  className="text-gray-900 text-base"
                                  multiline
                                />
                              </View>
                            </>
                          ) : (
                            <>
                              <View className="flex-row items-center justify-between">
                                <Text className={`text-base font-semibold ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}`}>
                                  {task.text}
                                </Text>
                                <View className={`px-2 py-1 rounded-lg ${getPriorityBgColor(task.priority)}`}>
                                  <Text className={`text-xs font-medium capitalize ${getPriorityTextColor(task.priority)}`}>
                                    {task.priority}
                                  </Text>
                                </View>
                              </View>
                              {!!task.description && (
                                <Text className={`mt-1 ${task.completed ? 'text-gray-400 line-through' : 'text-gray-600'}`}>{task.description}</Text>
                              )}
                              <Text className="text-xs text-gray-400 mt-1">
                                {task.createdAt.toLocaleString()}
                              </Text>
                            </>
                          )}
                        </View>
                      </View>

                      {/* Actions */}
                      <View className="flex-row justify-end mt-3">
                        {editingTask === task.id ? (
                          <>
                            <TouchableOpacity onPress={() => saveEdit(task.id)} className="px-3 py-2 rounded-lg bg-green-600 mr-2">
                              <Text className="text-white font-medium">Save</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={cancelEdit} className="px-3 py-2 rounded-lg bg-gray-200">
                              <Text className="text-gray-700 font-medium">Cancel</Text>
                            </TouchableOpacity>
                          </>
                        ) : (
                          <>
                            <TouchableOpacity onPress={() => startEditing(task)} className="px-3 py-2 rounded-lg bg-blue-600 mr-2">
                              <Text className="text-white font-medium">Edit</Text>
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => deleteTask(task.id)} className="px-3 py-2 rounded-lg bg-red-600">
                              <Text className="text-white font-medium">Delete</Text>
                            </TouchableOpacity>
                          </>
                        )}
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </View>
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default TaskScreen;
