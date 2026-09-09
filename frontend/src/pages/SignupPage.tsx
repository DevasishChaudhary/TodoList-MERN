import { useState } from "react"
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { signup } from "../services/auth.service";

const SignupPage = () => {

    const {setUser, setToken}= useAuth(); //get setUser and setToken from context
    const navigate= useNavigate(); // for redirecting after signup

    //form state
    const [name, setName]= useState("");
    const [email, setEmail]= useState("");
    const [password, setPassword]= useState("");
    const [error, setError]= useState("");
    const [loading, setLoading]= useState(false);

    //handle form submit
    const handleSubmit= async (e: React.FormEvent) =>{
        e.preventDefault(); // prevent page refresh
        setLoading(true);
        setError("");

        try {
            const response= await signup({name, email, password}); //call service

            setUser(response.data.user);  //store user in context
            setToken(response.data.token) //store token in context

            navigate("/todos");  //redirect to todos page
            
        } catch (error:any) {
            setError(error.response?.data?.message || "Signup failed");
        } finally {
            setLoading(false);
        };
    };


  return (
    <div>
        <h1>Signup</h1>

        {error && <p style={{color:"red"}}>{error}</p>}

       <form onSubmit={handleSubmit}>
        <input 
        type="text"
        placeholder="Name"
        value={name}
        onChange={(e)=> setName(e.target.value)} />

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
            {loading? "Signing up....": "Signup"}
         </button>
       </form>

       <p>Already have an account ? <Link to="/login">Login</Link></p>
    </div>
  );
};

export default SignupPage