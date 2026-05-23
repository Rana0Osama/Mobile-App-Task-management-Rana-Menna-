import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity
} from "react-native";

import TaskForm from "../components/TaskForm";
import {
    createTask,
    deleteTask,
    getTaskById,
    updateTask,
} from "../services/storage";

export default function AddEdit() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const [task, setTask] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      loadTask();
    }
  }, [id]);

  const loadTask = async () => {
    setLoading(true);
    const data = await getTaskById(id as string);
    setTask(data);
    setLoading(false);
  };

  const handleSubmit = async (data: any) => {
    if (id) {
      await updateTask(id as string, data);
    } else {
      await createTask(data);
    }
    router.back();
  };

  const handleDelete = () => {
    Alert.alert("Confirm", "Delete this task?", [
      { text: "No" },
      {
        text: "Yes",
        style: "destructive",
        onPress: async () => {
          await deleteTask(id as string);
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container}>
        {loading ? (
          <Text>Loading...</Text>
        ) : (
          <TaskForm initialData={task} onSubmit={handleSubmit} />
        )}

        {id && !loading && (
          <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
            <Text style={styles.deleteText}>Delete Task</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#F7F7FB",
  },
  container: {
    flexGrow: 1,
    paddingTop: 24,
    paddingHorizontal: 20,
    paddingBottom: 100,
    backgroundColor: "#F7F7FB",
  },
  deleteBtn: {
    marginTop: 16,
    backgroundColor: "#FF4D4D",
    padding: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  deleteText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});

