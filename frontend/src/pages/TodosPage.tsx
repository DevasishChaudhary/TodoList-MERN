import { useState, useEffect } from "react";
import {
  FaClipboardList,
  FaPlus,
  FaCheck,
  FaTimes,
  FaEdit,
  FaTrash,
  FaSignOutAlt,
  FaCheckCircle,
  FaRegCircle,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";
import { getTodos, createTodo, updateTodo, deleteTodo } from "../services/todo.service";
import type { ITodo } from "../types";


type Filter = "all" | "active" | "completed";

const TodosPage = () => {
  const { user, logout } = useAuth(); //get user and logout from context


  const [todos, setTodos] = useState<ITodo[]>([]);  //list of todos
  const [title, setTitle] = useState(""); //new todo input
  const [filter, setFilter] = useState<Filter>("all");
  const [loading, setLoading] = useState(false); // loading state
  const [error, setError] = useState(""); //error message

  const [editId, setEditId] = useState<string | null>(null); //which todo is being edited
  const [editTitle, setEditTitle] = useState(""); //new title input value

  //fetch todos when page loads
  useEffect(() => {
    fetchTodos();
  }, []);
 
  
 //Get ALL TODOS
  const fetchTodos = async () => {
    try {
      const response = await getTodos();
      setTodos(response.data as ITodo[]); // store todos in state
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to fetch todos");
    }
  };
  
  // Create Todo
  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!title.trim()) return; // dont create empty todo

    try {
      setLoading(true);
      const response = await createTodo({ title });
      setTodos([...todos, response.data as ITodo]); //add new todo to list
      setTitle(""); //clear the input
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to create todo");
    } finally {
      setLoading(false);
    }
  };

  // UPDATE TODO
 //Update Todo Title 
  const handleUpdate = async (todo: ITodo) => {
    if (!editTitle.trim()) return;

    try {
      const response = await updateTodo(todo._id, { title: editTitle });
      setTodos(todos.map((t) => (t._id === todo._id ? (response.data as ITodo) : t)));
      setEditId(null); //close edit mode
      setEditTitle(""); //clear input
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to update todo");
    }
  };

  //Update Todo Toggle completed
  const handleToggle = async (todo: ITodo) => {
    try {
      const response = await updateTodo(todo._id, { completed: !todo.completed });
      setTodos(todos.map((t) => (t._id === todo._id ? (response.data as ITodo) : t)));
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to update todo");
    }
  };

//Update Todo
  const handleDelete = async (id: string) => {
    try {
      await deleteTodo(id);
      setTodos(todos.filter((t) => t._id !== id)); //remove from list
    } catch (error: any) {
      setError(error.response?.data?.message || "Failed to delete todo");
    }
  };

  // numbers for the header and the tabs
  const completedCount = todos.filter((t) => t.completed).length;
  const activeCount = todos.length - completedCount;
  const progress = todos.length === 0 ? 0 : Math.round((completedCount / todos.length) * 100);

  // todos shown for the selected tab
  const visibleTodos = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: "all", label: "All", count: todos.length },
    { key: "active", label: "Active", count: activeCount },
    { key: "completed", label: "Completed", count: completedCount },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4 py-8">
      <div className="mx-auto max-w-xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-purple-600 text-lg font-bold">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="text-sm text-gray-300">Welcome back</p>
              <h1 className="text-lg font-bold">{user?.name}</h1>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-sm hover:bg-red-700"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>

        <div className="rounded-2xl bg-white p-6 shadow-2xl">
          {/* Title + progress */}
          <div className="mb-4 flex items-center gap-2 text-gray-800">
            <FaClipboardList className="text-purple-600" />
            <h2 className="text-xl font-bold">My Todos</h2>
            <span className="ml-auto text-sm text-gray-500">
              {completedCount} of {todos.length} done
            </span>
          </div>

          <div className="mb-5 h-2 overflow-hidden rounded-full bg-gray-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-purple-600 to-blue-600 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>

          {error && (
            <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>
          )}

          {/* Add todo */}
          <form onSubmit={handleCreate} className="mb-5 flex gap-2">
            <input
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2.5 text-gray-800 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-200"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 px-4 font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              <FaPlus /> {loading ? "Adding..." : "Add"}
            </button>
          </form>

          {/* Filter tabs */}
          <div className="mb-4 flex gap-2">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`rounded-full px-4 py-1 text-sm transition ${
                  filter === tab.key
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          {/* List */}
          {visibleTodos.length === 0 ? (
            <p className="py-8 text-center text-gray-500">
              {todos.length === 0 ? "No todos yet. Add your first one above!" : "Nothing here."}
            </p>
          ) : (
            <ul className="space-y-2">
              {visibleTodos.map((todo) => (
                <li
                  key={todo._id}
                  className="flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 transition hover:border-purple-300"
                >
                  {editId === todo._id ? (
                    // EDIT MODE
                    <>
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        className="flex-1 rounded-md border border-gray-300 px-2 py-1 text-gray-800 outline-none focus:border-purple-500"
                      />
                      <button
                        onClick={() => handleUpdate(todo)}
                        className="text-green-600 hover:text-green-700"
                        title="Save"
                      >
                        <FaCheck />
                      </button>
                      <button
                        onClick={() => setEditId(null)}
                        className="text-gray-500 hover:text-gray-700"
                        title="Cancel"
                      >
                        <FaTimes />
                      </button>
                    </>
                  ) : (
                    // NORMAL MODE
                    <>
                      <button
                        onClick={() => handleToggle(todo)}
                        className="text-xl"
                        title={todo.completed ? "Mark as not done" : "Mark as done"}
                      >
                        {todo.completed ? (
                          <FaCheckCircle className="text-green-500" />
                        ) : (
                          <FaRegCircle className="text-gray-400" />
                        )}
                      </button>

                      <span
                        className={`flex-1 ${
                          todo.completed ? "text-gray-400 line-through" : "text-gray-800"
                        }`}
                      >
                        {todo.title}
                      </span>

                      <button
                        onClick={() => {
                          setEditId(todo._id);
                          setEditTitle(todo.title);
                        }}
                        className="text-blue-500 hover:text-blue-700"
                        title="Edit"
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(todo._id)}
                        className="text-red-500 hover:text-red-700"
                        title="Delete"
                      >
                        <FaTrash />
                      </button>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default TodosPage;