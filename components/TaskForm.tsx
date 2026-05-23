import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useState, useEffect } from "react";

type SubTask = {
  id: string;
  title: string;
  completed: boolean;
};

type Props = {
  initialData?: any;
  onSubmit: (data: any) => void;
};

export default function TaskForm({ initialData, onSubmit }: Props) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [time, setTime] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");

  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [subInput, setSubInput] = useState("");

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || "");
      setDescription(initialData.description || "");
      setTime(initialData.time || "");
      setCategory(initialData.category || "");
      setPriority(initialData.priority || "medium");
      setSubtasks(Array.isArray(initialData.subtasks) ? initialData.subtasks : []);
    }
  }, [initialData]);

  const addSubtask = () => {
    if (!subInput.trim()) return;

    const newSub: SubTask = {
      id: Date.now().toString(),
      title: subInput.trim(),
      completed: false,
    };

    setSubtasks((prev) => [...prev, newSub]);
    setSubInput("");
  };

  const removeSubtask = (id: string) => {
    setSubtasks((prev) => prev.filter((s) => s.id !== id));
  };

  const handleSubmit = () => {
    onSubmit({
      ...initialData,
      title,
      description,
      time,
      category,
      priority,
      subtasks,
      status: initialData?.status || "todo",
    });
  };

  const PriorityBtn = ({ value, label }: any) => (
    <TouchableOpacity
      onPress={() => setPriority(value)}
      style={[
        styles.priorityBtn,
        priority === value && styles.activePriority,
      ]}
    >
      <Text
        style={[
          styles.priorityText,
          priority === value && styles.activePriorityText,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>
        {initialData ? "Edit Task" : "Add Task"}
      </Text>

      <Text style={styles.label}>Title</Text>
      <TextInput
        value={title}
        onChangeText={setTitle}
        placeholder="Task title"
        style={styles.input}
      />

      <Text style={styles.label}>Description</Text>
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Task description"
        style={[styles.input, styles.textArea]}
        multiline
      />

      <Text style={styles.label}>Category</Text>
      <TextInput
        value={category}
        onChangeText={setCategory}
        placeholder="Work / Personal / Study"
        style={styles.input}
      />

      <Text style={styles.label}>Time</Text>
      <TextInput
        value={time}
        onChangeText={setTime}
        placeholder="10:00 AM"
        style={styles.input}
      />

      <Text style={styles.label}>Priority</Text>
      <View style={styles.row}>
        <PriorityBtn value="low" label="low" />
        <PriorityBtn value="medium" label="medium" />
        <PriorityBtn value="high" label="high" />
      </View>

      <Text style={styles.label}>Subtasks</Text>

      <View style={styles.subInputRow}>
        <TextInput
          value={subInput}
          onChangeText={setSubInput}
          placeholder="Add subtask..."
          style={[styles.input, styles.subInput]}
        />

        <TouchableOpacity style={styles.addBtn} onPress={addSubtask}>
          <Text style={styles.addBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      {subtasks.map((sub) => (
        <View key={sub.id} style={styles.subItem}>
          <Text style={styles.subItemText}>{sub.title}</Text>
          <TouchableOpacity onPress={() => removeSubtask(sub.id)}>
            <Text style={styles.removeText}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity style={styles.saveBtn} onPress={handleSubmit}>
        <Text style={styles.saveText}>Save Task</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: "#222",
    marginBottom: 8,
  },
  label: {
    fontWeight: "600",
    fontSize: 14,
    color: "#555",
  },
  input: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E7E7E7",
  },
  textArea: {
    minHeight: 110,
    textAlignVertical: "top",
  },
  row: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
  },
  priorityBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: "#EEEAFD",
  },
  activePriority: {
    backgroundColor: "#6C4CF1",
  },
  priorityText: {
    color: "#555",
    fontWeight: "500",
  },
  activePriorityText: {
    color: "#fff",
    fontWeight: "700",
  },
  subInputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  subInput: {
    flex: 1,
  },
  addBtn: {
    backgroundColor: "#6C4CF1",
    width: 46,
    height: 46,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  subItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 12,
  },
  subItemText: {
    color: "#333",
  },
  removeText: {
    color: "#E53935",
    fontSize: 16,
    fontWeight: "700",
  },
  saveBtn: {
    marginTop: 20,
    backgroundColor: "#6C4CF1",
    padding: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  saveText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
});

