import { createContext, useContext, useEffect, useState } from "react";
import type{ IUser } from "../types";
import { getMe, logout as logoutService } from "../services/auth.service";

interface IAuthContext {
    //Data
    user: IUser | null; //logged in user or null
    isAuthenticated: boolean; // is user logged in
    loading: boolean; //true while the backend checks the token

    //Action
    setUser: (user: IUser | null)=>void; //update user
    logout: ()=> void; // logout function
}

// CREATE CONTEXT
const AuthCotext = createContext<IAuthContext | null>(null);

// AUTH PROVIDER
// wraps entire app so all components can access auth statet
export const AuthProvider= ({children}: {children: React.ReactNode})=>{
    const [user, setUser]= useState<IUser | null>(null);
    const [loading, setLoading]= useState(true);
    
    // verify the token with the backend when the app loads
    useEffect(()=>{
        const checkAuth = async () => {
      // no token stored: nothing to verify
      if (!localStorage.getItem("token")) {
        setLoading(false);
        return;
      }

      try {
        const result = await getMe();       // backend verifies the token
        setUser(result.data.user);          // valid: we know who it is
      } catch (error) {
        logoutService();                    // fake or expired: remove the token
        setUser(null);
      } finally {
         setLoading(false);
      }
    };

    checkAuth();
        
    }, []);

      // logged in only if the BACKEND gave us a user
    const isAuthenticated= user !==null; 

    //logout function
    const logout=()=>{
        logoutService(); //remove the token from the local storage
        setUser(null); //clears user from the state
    };

    return(
        <AuthCotext.Provider value={{user, isAuthenticated, loading, setUser, logout}}>
            {children}
        </AuthCotext.Provider>
    );
};

//Custom Hook
//easy way to access auth context in any component
export const useAuth= ()=>{
    const context = useContext(AuthCotext);
    if(!context){
        throw new Error("useAuth must be used inside AuthProvider");
    }
    return context;
}

