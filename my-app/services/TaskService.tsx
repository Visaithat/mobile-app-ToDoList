type Task = {
  id: number;
  title: string;
  description?: string;
};

// Local in-memory storage
let dummyTasks: Task[] = [];

// Exported API
const taskService = {
  getTasks: async (): Promise<Task[]> => {
    return dummyTasks;
  },

  addTask: async (task: Omit<Task, "id">): Promise<Task> => {
    const newTask: Task = { id: Date.now(), ...task };
    dummyTasks.push(newTask);
    return newTask;
  },

  deleteTask: async (id: number): Promise<void> => {
    dummyTasks = dummyTasks.filter((task) => task.id !== id);
  },
};

export default taskService;