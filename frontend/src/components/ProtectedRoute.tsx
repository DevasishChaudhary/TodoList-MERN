import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"

// PROTECTED ROUTE COMPONENT
// wraps pages that require login
//if not logged in -> redirect to login page
//id logged in -> show the page
const ProtectedRoute = ({children}: {children : React.ReactNode}) => {
    
    const { isAuthenticated }= useAuth(); //check if user is logged in

    if(!isAuthenticated){
        return <Navigate to="/login" replace/>; //redirect to login
    }

    return children;  //show the page
  
}

export default ProtectedRoute