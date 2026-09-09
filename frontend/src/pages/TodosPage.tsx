import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext"
import type { ITodo } from "../types";
import { createTodo, deleteTodo, getTodos, updateTodo } from "../services/todo.service";

const TodosPage = () => {

    const {user, logout}= useAuth(); //get user and logout from context

    //state
    const [todos, setTodos]= useState<ITodo[]>([]); //list of todos
    const [title, setTitle]= useState(""); //new todo input
    const [loading, setLoading]= useState(false); // loading state
    const [error, setError]= useState(""); // error message

    //added later to update/edit title 
    const [editId, setEditId]= useState<string | null>(null); //which todo is being edited
    const [editTitle, setEditTitle]= useState(""); //new title input value

    //fetch todos when page loads
    useEffect(()=>{
        fetchTodos();
    }, []);

    //Get ALL TODOS
    const fetchTodos= async ()=>{
        try {
            const response= await getTodos();

            setTodos(response.data as ITodo[]); // store todos in state
        } catch (error:any) {
            setError(error.response?.data?.message || "Failed to fetch todos")
        };
    };

    //CREATE TODO
    const handleCreate= async ()=>{
        if (!title.trim()) return; // dont create empty todo

        try {
            setLoading(true);
            const response= await createTodo({title});

            setTodos([...todos, response.data as ITodo]) //add new todo to list
            setTitle(""); //clear input
        } catch (error:any) {
            setError(error.respose?.data?.message || "Failed to create todo");
            
        } finally{
            setLoading(false);
        }
    };

    // UPDATE TODO
    //Update Todo Title 
    const handleUpdate= async (todo: ITodo) =>{
        try {
            const response= await updateTodo(todo._id,{
                title: editTitle
            });

            setTodos(todos.map((t)=>
            t._id === todo._id ? (response.data as ITodo) : t ))

            setEditId(null); //close edit mode
            setEditTitle(""); //clear input
        } catch (error:any) {
            setError(error.response?.data?.message || "Failed to update todo")
            
        }
    }

    //Update Todo Toggle completed
    const handleToggle= async (todo: ITodo)=>{
        try {
            const response= await updateTodo(todo._id, {
                completed: !todo.completed,
            });
            setTodos(todos.map((t)=>
            t._id === todo._id ? (response.data as ITodo) : t))
            
        } catch (error:any) {
            setError(error.response?.data?.message || "Failed to update todo")
        }
    }

    // DELETE TODO
    const handleDelete= async (id: string) => {
        try {
            await deleteTodo(id);

            setTodos(todos.filter((t)=> t._id !==id)); //remove from list
            
        } catch (error:any) {
            setError(error.response?.data?.message || "Failed to delete todo")
            
        }
    }

  return (
    <div>
        <h1>Todos</h1>

        {/* Header */}
        <div>
            <h1>Welcome, {user?.name}</h1>
            <button onClick={logout}>Logout</button>
        </div>

        {/* Error */}
        {error && <p style={{color: "red"}}>{error}</p> }

        {/* { Create Todo} */}
        <div>
            <input 
            type="text"
            placeholder="Enter todo..."
            value={title}
            onChange={(e)=> setTitle(e.target.value)} 
            />

            <button onClick={handleCreate} disabled={loading}>
                {loading ? "Adding..." : "Add Todo"}
            </button>
        </div>

        {/* { Todo Lis} */}
        {/* <ul>
            {todos.map((todo) =>(
                <li key={todo._id}>
                    <span onClick={()=> handleUpdate(todo)}
                        style={{textDecoration: todo.completed? "line-through" : "none", cursor: "pointer"}}
                        >
                        {todo.title}
                    </span>

                    <button onClick={()=> handleDelete(todo._id)}>Delete</button>
                </li>
            ))}
        </ul> */}

        <ul className="mt-4 space-y-2">
            {todos.map((todo)=>(
                <li key={todo._id}
                className="flex items-center justiify-between p-3 bg-white rounded-lg shadow">
                    {/* { Show input if editing, otherwise show title} */}
                    {editId === todo._id ? (
                        //EDIT MODE
                        <div className="flex gap-2">
                            <input 
                            type="text"
                            value={editTitle}
                            onChange={(e)=> setEditTitle(e.target.value)} 
                            className="border rounded px-2 py-1"
                            />

                            <button onClick={()=> handleUpdate(todo)}
                                className="px-3 py-1 bg-green-500 text-white rounded hover:big-green-600">
                                Save
                            </button>

                            <button onClick={()=> setEditId(null)}
                                className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600">
                                Cancel
                            </button>
                        </div>
                    ) : (
                        //NORMAL MODE
                        <span onClick={()=> handleToggle(todo)}
                        className={`cursor-pointer text-gray-800 ${todo.completed ? "inline-through text-gray-400" : ""}`}>
                            {todo.title}
                        </span>
                    )}

                    {/* { Edit + Delete buttons} */}
                    {editId !== todo._id && (
                        <div className="fllex gap-2">
                            <button onClick={() =>{
                                setEditId(todo._id); //set whicj todo is being edited
                                setEditTitle(todo.title); // fill input with current title
                            }}
                            className="px-3 py--1 bg-blue-500 text-white rounded hover:bg-blue-600">
                                Edit
                            </button>

                            <button onClick={()=> handleDelete(todo._id)}
                                className="px-3 py-1 bg-red-500 text-white rounded hover:big-red-600">
                                Delete
                            </button>
                        </div>
                    )}
                </li>
            ))}
        </ul>
        
    </div>
  )
}

export default TodosPage