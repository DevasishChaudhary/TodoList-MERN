import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext"

// PROTECTED ROUTE COMPONENT
// wraps pages that require login
//if not logged in -> redirect to login page
//id logged in -> show the page
const ProtectedRoute = ({children}: {children : React.ReactNode}) => {
    
    const { isAuthenticated, loading }= useAuth(); //check if user is logged in

      // wait for the backend check, or every refresh would flash a redirect to /login
  if (loading) {
    return <p className="p-6 text-center text-gray-600">Loading...</p>;
  }
  
    if(!isAuthenticated){
        return <Navigate to="/login" replace/>; //redirect to login
    }

    return children;  //show the page
  
}

export default ProtectedRoute