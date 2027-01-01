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
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4 py-8 sm:py-14">
      <div className="mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-4 text-white">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-lg font-bold ring-1 ring-white/25">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm text-purple-200">Welcome back</p>
              <p className="truncate text-lg font-bold">{user?.name}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm bg-red-600 text-white transition hover:bg-red-700"
          >
            <FaSignOutAlt /> Logout
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl bg-purple-100 shadow-2xl">
          <div className="p-5 pb-4 sm:p-8 sm:pb-5">
            {/* Title + progress */}
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">My Todos</h1>
                <p className="mt-1 text-sm text-gray-600">
                  {completedCount} of {todos.length} done
                </p>
              </div>
              <span className="text-3xl font-bold tabular-nums text-purple-600">{progress}%</span>
            </div>

            <div className="mb-6 h-1.5 overflow-hidden rounded-full bg-purple-200">
              <div
                className="h-full rounded-full bg-purple-600 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>

            {error && (
              <div role="alert" className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Add todo */}
            <form
              onSubmit={handleCreate}
              className="mb-5 flex gap-2 rounded-xl border border-purple-200 bg-white p-1.5 transition focus-within:border-purple-500 focus-within:ring-4 focus-within:ring-purple-300/50"
            >
              <input
                type="text"
                placeholder="What needs to be done?"
                aria-label="New todo"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-gray-900 outline-none placeholder:text-gray-500"
              />
              <button
                type="submit"
                disabled={loading}
                className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg bg-purple-600 px-4 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <FaPlus className="text-sm" /> {loading ? "Adding..." : "Add"}
              </button>
            </form>

            {/* Filter tabs */}
            <div className="flex gap-1 rounded-xl bg-purple-200/70 p-1">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setFilter(tab.key)}
                  aria-pressed={filter === tab.key}
                  className={`flex-1 cursor-pointer rounded-lg px-2 py-1.5 text-sm font-medium transition ${
                    filter === tab.key
                      ? "bg-purple-600 text-white shadow-sm"
                      : "text-gray-700 hover:text-gray-900"
                  }`}
                >
                  {tab.label} <span className="tabular-nums opacity-80">{tab.count}</span>
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          {visibleTodos.length === 0 ? (
            <div className="border-t border-purple-200 px-6 py-12 text-center text-gray-600">
              <FaClipboardList className="mx-auto mb-3 text-4xl text-purple-400" />
              <p>{todos.length === 0 ? "No todos yet. Add your first one above!" : "Nothing here."}</p>
            </div>
          ) : (
            <ul className="divide-y divide-purple-200 border-t border-purple-200">
              {visibleTodos.map((todo) => (
                <li
                  key={todo._id}
                  className="flex min-h-16 items-center gap-2 px-3 py-2 transition-colors hover:bg-purple-50 sm:px-6"
                >
                  {editId === todo._id ? (
                    // EDIT MODE
                    <>
                      <input
                        type="text"
                        aria-label="Edit todo"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        autoFocus
                        className="min-w-0 flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-gray-900 outline-none focus:border-purple-500 focus:ring-4 focus:ring-purple-300/50"
                      />
                      <button
                        onClick={() => handleUpdate(todo)}
                        className="cursor-pointer rounded-lg p-2.5 text-green-700 transition hover:bg-green-100 hover:text-green-800"
                        title="Save"
                        aria-label="Save"
                      >
                        <FaCheck />
                      </button>
                      <button
                        onClick={() => setEditId(null)}
                        className="cursor-pointer rounded-lg p-2.5 text-gray-600 transition hover:bg-purple-200 hover:text-gray-700"
                        title="Cancel"
                        aria-label="Cancel"
                      >
                        <FaTimes />
                      </button>
                    </>
                  ) : (
                    // NORMAL MODE
                    <>
                      <button
                        onClick={() => handleToggle(todo)}
                        className="cursor-pointer rounded-full p-2 text-2xl text-gray-500 transition hover:text-purple-600"
                        title={todo.completed ? "Mark as not done" : "Mark as done"}
                        aria-label={`${todo.completed ? "Mark as not done" : "Mark as done"}: ${todo.title}`}
                      >
                        {todo.completed ? <FaCheckCircle className="text-purple-600" /> : <FaRegCircle />}
                      </button>

                      <span
                        className={`min-w-0 flex-1 break-words ${
                          todo.completed ? "text-gray-600 line-through" : "text-gray-900"
                        }`}
                      >
                        {todo.title}
                      </span>

                      <button
                        onClick={() => {
                          setEditId(todo._id);
                          setEditTitle(todo.title);
                        }}
                        className="cursor-pointer rounded-lg p-2.5 text-gray-500 transition hover:bg-purple-200 hover:text-purple-700"
                        title="Edit"
                        aria-label={`Edit: ${todo.title}`}
                      >
                        <FaEdit />
                      </button>
                      <button
                        onClick={() => handleDelete(todo._id)}
                        className="cursor-pointer rounded-lg p-2.5 text-gray-500 transition hover:bg-red-100 hover:text-red-600"
                        title="Delete"
                        aria-label={`Delete: ${todo.title}`}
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
