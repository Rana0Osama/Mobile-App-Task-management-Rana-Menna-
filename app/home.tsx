import { useFocusEffect } from "@react-navigation/native";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import ProgressCard from "../components/ProgressCard";
import TaskGroupCard from "../components/TaskGroupCard";
import TaskItem from "../components/TaskItem";

import { isLoggedIn, logoutUser } from "../services/api";
import {
  deleteDoneTasks,
  deleteTask,
  getAllTasks,
  getProgress,
  toggleSubTask,
  updateTaskStatus,
} from "../services/storage";

export default function Home() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [progress, setProgress] = useState<number>(0);
  const router = useRouter();

  const handleLogout = async () => {
    await logoutUser();
    router.replace("/auth/SplashScreen");
  };

  const loadData = async () => {
    const allTasks = await getAllTasks();
    const progressValue = await getProgress();

    setTasks(allTasks || []);
    setProgress(progressValue || 0);
  };

  useEffect(() => {
    const checkAuth = async () => {
      const loggedIn = await isLoggedIn();
      if (!loggedIn) {
        router.replace("/auth/SplashScreen");
      }
    };

    checkAuth();
  }, [router]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, []),
  );

  const handleStatusChange = async (id: string, status: string) => {
    await updateTaskStatus(id, status as any);
    await loadData();
  };

  const handleDelete = async (id: string) => {
    await deleteTask(id);
    await loadData();
  };

  const handleDeleteDone = async () => {
    const doneTasks = tasks.filter((task) => task.status === "done");

    if (doneTasks.length === 0) {
      Alert.alert(
        "Nothing to delete",
        "There are no completed tasks right now.",
      );
      return;
    }

    await deleteDoneTasks();
    await loadData();
  };

  const handleToggleSub = async (taskId: string, subId: string) => {
    await toggleSubTask(taskId, subId);
    await loadData();
  };

  const inProgressTasks = useMemo(() => {
    return tasks.filter(
      (task) => task.status === "inProgress" || task.status === "todo",
    );
  }, [tasks]);

  const groupedTasks = useMemo(() => {
    const groups: Record<string, any[]> = {};

    tasks.forEach((task) => {
      const key = task.category?.trim() || "General";
      if (!groups[key]) groups[key] = [];
      groups[key].push(task);
    });

    return Object.entries(groups).map(([title, items]) => ({
      title,
      count: items.length,
    }));
  }, [tasks]);

  return (
    <View style={styles.screen}>
      <View style={styles.phoneFrame}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.content}
        >
          <ProgressCard progress={progress} />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>In Progress</Text>
            <Text style={styles.sectionCount}>{inProgressTasks.length}</Text>
          </View>

          <FlatList
            data={inProgressTasks.slice(0, 5)}
            horizontal
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.horizontalList}
            ListEmptyComponent={
              <Text style={styles.emptySmall}>No tasks in progress</Text>
            }
            renderItem={({ item }) => (
              <View style={styles.taskCardWrapper}>
                <TaskItem
                  task={item}
                  compact
                  onStatusChange={handleStatusChange}
                  onEdit={(id) =>
                    router.push({
                      pathname: "/add-task",
                      params: { id },
                    })
                  }
                  onDelete={handleDelete}
                  onToggleSub={handleToggleSub}
                />
              </View>
            )}
          />

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Task Groups</Text>
            <Text style={styles.sectionCount}>{groupedTasks.length}</Text>
          </View>

          {groupedTasks.map((group) => (
            <TaskGroupCard
              key={group.title}
              title={group.title}
              count={group.count}
              onPress={() =>
                router.push({
                  pathname: "/tasks",
                  params: { category: group.title },
                })
              }
            />
          ))}
        </ScrollView>

        <TouchableOpacity style={styles.logoutFab} onPress={handleLogout}>
          <Text style={styles.fabText}>🚪</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.deleteFab}
          onPress={handleDeleteDone}
          hitSlop={10}
          activeOpacity={0.8}
        >
          <Text style={styles.fabText}>🗑️</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.addFab}
          onPress={() => router.push("/add-task")}
        >
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F7F7FB",
  },
  phoneFrame: {
    flex: 1,
    width: "100%",
    maxWidth: 430,
    alignSelf: "center",
    backgroundColor: "#F7F7FB",
  },
  content: {
    paddingTop: 48,
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 18,
    marginTop: 18,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#222",
  },
  sectionCount: {
    fontSize: 13,
    color: "#8E6CF8",
    fontWeight: "700",
  },
  horizontalList: {
    paddingBottom: 12,
  },
  taskCardWrapper: {
    width: 260,
    marginRight: 12,
  },
  emptySmall: {
    color: "#999",
    fontSize: 14,
    paddingVertical: 8,
  },
  addFab: {
    position: "absolute",
    right: 18,
    bottom: 18,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#6C4CF1",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  deleteFab: {
    position: "absolute",
    right: 18,
    bottom: 88,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#E53935",
    justifyContent: "center",
    alignItems: "center",
    elevation: 10,
    zIndex: 10,
  },
  logoutFab: {
    position: "absolute",
    right: 18,
    bottom: 158,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: "#FF9800",
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  fabText: {
    color: "#fff",
    fontSize: 24,
    fontWeight: "700",
  },
});
