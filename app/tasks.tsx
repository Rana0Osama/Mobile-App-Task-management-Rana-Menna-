
import { useFocusEffect } from "@react-navigation/native";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  RefreshControl,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import TaskItem from "../components/TaskItem";
import {
  deleteTask,
  getAllTasks,
  toggleSubTask,
  updateTaskStatus,
} from "../services/storage";

type Filter = "all" | "pending" | "todo" | "inProgress" | "done";

export default function TasksScreen() {
  const { category } = useLocalSearchParams();

  const [tasks, setTasks] = useState<any[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<Filter>("all");

  const loadTasks = async () => {
    const res = await getAllTasks();
    setTasks(res || []);
  };

  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, []),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadTasks();
    setRefreshing(false);
  };

  const handleStatusChange = async (id: string, status: any) => {
    await updateTaskStatus(id, status);
    loadTasks();
  };

  const handleDelete = async (id: string) => {
    await deleteTask(id);
    loadTasks();
  };

  const handleToggleSub = async (taskId: string, subId: string) => {
    await toggleSubTask(taskId, subId);
    loadTasks();
  };

  const filteredTasks = useMemo(() => {
    let result = [...tasks];

    if (category) {
      result = result.filter((t) => t.category === category);
    }

    if (filter === "pending") {
      result = result.filter((t) => t.status === "todo");
    } else if (filter !== "all") {
      result = result.filter((t) => t.status === filter);
    }

    return result;
  }, [tasks, filter, category]);

  const FilterButton = ({ title, value }: any) => (
    <TouchableOpacity
      onPress={() => setFilter(value)}
      style={[styles.chip, filter === value && styles.activeChip]}
      activeOpacity={0.85}
    >
      <Text
        style={[styles.chipText, filter === value && styles.activeChipText]}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>
        {category ? `${category} Tasks` : "Today's Tasks"}
      </Text>

      <View style={styles.chipsContainer}>
        <FilterButton title="All" value="all" />
        <FilterButton title="Pending" value="pending" />
        <FilterButton title="To do" value="todo" />
        <FilterButton title="In Progress" value="inProgress" />
        <FilterButton title="Done" value="done" />
      </View>

      <FlatList
        data={filteredTasks}
        keyExtractor={(item) => item.id?.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          filteredTasks.length === 0 && { flex: 1 },
        ]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks 👀</Text>
          </View>
        }
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        renderItem={({ item }) => (
          <View style={styles.taskWrapper}>
            <TaskItem
              task={item}
              onStatusChange={handleStatusChange}
              onDelete={handleDelete}
              onEdit={(id) => console.log("edit", id)}
              onToggleSub={handleToggleSub}
            />
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F7F7FB",

    // ينزل المحتوى لتحت شوية
    paddingTop: 110,

    // مسافة واضحة من اليمين والشمال
    paddingHorizontal: 30,

    paddingBottom: 30,
  },

  header: {
    fontSize: 28,
    fontWeight: "700",
    color: "#222",

    // مسافة تحت العنوان
    marginBottom: 28,

    // يمنع العنوان من إنه يبقى لازق
    marginHorizontal: 6,
  },

  chipsContainer: {
    flexDirection: "row",
    flexWrap: "nowrap",
    alignItems: "center",

    // مسافة تحت الفلاتر
    marginBottom: 28,

    // يبعد الفلاتر عن الحواف
    marginHorizontal: 4,

    gap: 8,
  },

  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: "#EEEAFD",
    borderRadius: 20,
  },

  activeChip: {
    backgroundColor: "#6C4CF1",
  },

  chipText: {
    fontSize: 12,
    color: "#555",
    fontWeight: "500",
  },

  activeChipText: {
    color: "#fff",
    fontWeight: "700",
  },

  // المسافات الخاصة بالتاسكات
  listContent: {
    paddingTop: 12,

    // يبعد الكروت عن الجنب
    paddingHorizontal: 6,

    // مسافة تحت
    paddingBottom: 150,
  },

  // كل task card
  taskWrapper: {
    marginBottom: 18,

    // يمنع الكارد من إنه يبقى لازق
    paddingHorizontal: 4,
  },

  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",

    // مسافة من الجنب
    paddingHorizontal: 30,
  },

  emptyText: {
    fontSize: 16,
    color: "#999",
    textAlign: "center",
  },
});

// import { useFocusEffect } from "@react-navigation/native";
// import { useLocalSearchParams } from "expo-router";
// import { useCallback, useMemo, useState } from "react";
// import {
//   FlatList,
//   RefreshControl,
//   SafeAreaView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";

// import TaskItem from "../components/TaskItem";
// import {
//   deleteTask,
//   getAllTasks,
//   toggleSubTask,
//   updateTaskStatus,
// } from "../services/storage";

// type Filter = "all" | "pending" | "todo" | "inProgress" | "done";

// export default function TasksScreen() {
//   const { category } = useLocalSearchParams();
//   const [tasks, setTasks] = useState<any[]>([]);
//   const [refreshing, setRefreshing] = useState(false);
//   const [filter, setFilter] = useState<Filter>("all");

//   const loadTasks = async () => {
//     const res = await getAllTasks();
//     setTasks(res || []);
//   };

//   useFocusEffect(
//     useCallback(() => {
//       loadTasks();
//     }, []),
//   );

//   const onRefresh = async () => {
//     setRefreshing(true);
//     await loadTasks();
//     setRefreshing(false);
//   };

//   const handleStatusChange = async (id: string, status: any) => {
//     await updateTaskStatus(id, status);
//     loadTasks();
//   };

//   const handleDelete = async (id: string) => {
//     await deleteTask(id);
//     loadTasks();
//   };

//   const handleToggleSub = async (taskId: string, subId: string) => {
//     await toggleSubTask(taskId, subId);
//     loadTasks();
//   };

//   const filteredTasks = useMemo(() => {
//     let result = [...tasks];

//     if (category) {
//       result = result.filter((t) => t.category === category);
//     }

//     if (filter === "pending") {
//       result = result.filter((t) => t.status === "todo");
//     } else if (filter !== "all") {
//       result = result.filter((t) => t.status === filter);
//     }

//     return result;
//   }, [tasks, filter, category]);

//   const FilterButton = ({ title, value }: any) => (
//     <TouchableOpacity
//       onPress={() => setFilter(value)}
//       style={[styles.chip, filter === value && styles.activeChip]}
//     >
//       <Text
//         style={[styles.chipText, filter === value && styles.activeChipText]}
//       >
//         {title}
//       </Text>
//     </TouchableOpacity>
//   );

//   return (
//     <SafeAreaView style={styles.container}>
//       <Text style={styles.header}>
//         {category ? `${category} Tasks` : "Today's Tasks"}
//       </Text>

//       <View style={styles.chipsContainer}>
//         <FilterButton title="All" value="all" />
//         <FilterButton title="Pending" value="pending" />
//         <FilterButton title="To do" value="todo" />
//         <FilterButton title="In Progress" value="inProgress" />
//         <FilterButton title="Done" value="done" />
//       </View>

//       <FlatList
//         data={filteredTasks}
//         keyExtractor={(item) => item.id?.toString()}
//         contentContainerStyle={[
//           styles.listContent,
//           filteredTasks.length === 0 && { flex: 1 },
//         ]}
//         ListEmptyComponent={
//           <View style={styles.emptyContainer}>
//             <Text style={styles.emptyText}>No tasks 👀</Text>
//           </View>
//         }
//         refreshControl={
//           <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
//         }
//         renderItem={({ item }) => (
//           <TaskItem
//             task={item}
//             onStatusChange={handleStatusChange}
//             onDelete={handleDelete}
//             onEdit={(id) => console.log("edit", id)}
//             onToggleSub={handleToggleSub}
//           />
//         )}
//       />
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     paddingTop: 64,
//     paddingHorizontal: 20,
//     paddingBottom: 16,
//     backgroundColor: "#F7F7FB",
//   },
//   header: {
//     fontSize: 24,
//     fontWeight: "700",
//     marginBottom: 24,
//     color: "#222",
//   },
//   chipsContainer: {
//     flexDirection: "row",
//     marginBottom: 22,
//     gap: 8,
//     flexWrap: "wrap",
//   },
//   chip: {
//     paddingHorizontal: 14,
//     paddingVertical: 8,
//     backgroundColor: "#EEEAFD",
//     borderRadius: 20,
//   },
//   activeChip: {
//     backgroundColor: "#6C4CF1",
//   },
//   chipText: {
//     fontSize: 12,
//     color: "#555",
//   },
//   activeChipText: {
//     color: "#fff",
//     fontWeight: "600",
//   },
//   listContent: {
//     paddingTop: 18,
//     paddingBottom: 120,
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   emptyText: {
//     fontSize: 16,
//     color: "#999",
//   },
// });

