import { useState } from "react"
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../services/auth.service";

const LoginPage = () => {

    const {setUser, setToken}= useAuth(); //get setUser and setToken from context
    const navigate = useNavigate();

    //form state
    const [email, setEmail]= useState("");
    const [password, setPassword]= useState("");
    const [error, setError]= useState("");
    const [loading, setLoading]= useState(false);

    //handle form submit 
    const handleSubmit =async (e: React.FormEvent<HTMLFormElement>)=>{

        e.preventDefault(); // prevent page refresh
        setLoading(true);
        setError("");

        try {
            const response= await login({email, password}); //call service

            setUser(response.data.user); // store user in contetxt
            setToken(response.data.token); //store token in context

            navigate("/todos"); //redirect to todos page


        } catch (error:any) {
            setError(error.response?.data?.message || "Login Failed")
        }finally{
            setLoading(false);
        };
    };

  return (
    <div>
        <h1>Login</h1>

        {error} && <p style={{color:"red"}}>{error}</p>

        <form onSubmit={handleSubmit}>
            <input 
            type="email"
            placeholder="Email"
            value={email} 
            onChange={(e)=> setEmail(e.target.value)}
            />

            <input 
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e)=> setPassword(e.target.value)}
             />

             <button type="submit" disabled={loading}>
                {loading ? "Loginng in..." : "Login"}</button>
        </form>

        <p>Don't have an account? <Link to="/signup">Signup</Link></p>
    </div>
  );
};

export default LoginPage