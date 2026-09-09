import { createContext, useContext, useEffect, useState } from "react";
import type{ IUser } from "../types";
import { logout as logoutService } from "../services/auth.service";

interface IAuthContext {
    //Data
    user: IUser | null; //logged in user or null
    token: string | null; //JWT token or null
    isAuthenticated: boolean; // is user logged in

    //Action
    setUser: (user: IUser | null)=>void; //update user
    setToken: (token : string | null)=>void; //pdte token
    logout: ()=> void; // logout function
}

// CREATE CONTEXT
const AuthCotext = createContext<IAuthContext | null>(null);

// AUTH PROVIDER
// wraps entire app so all components can access auth statet
export const AuthProvider= ({children}: {children: React.ReactNode})=>{
    const [user, setUser]= useState<IUser | null>(null);
    const [token, setToken]= useState<string | null>(null);
    
    //check if token exists in localStorage when app loads
    useEffect(()=>{
        const storedToken= localStorage.getItem("token");
        if(storedToken){
            setToken(storedToken); //restore token from localStorage
        }
    }, []);

    // is user logged in?
    const isAuthenticated= !!token; //true if token exists, false if not
    // const isAuthentocated= token !== null; //this also can be used

    //logout function
    const logout=()=>{
        logoutService(); //remove the token from the local storage
        setUser(null); //clears user from the state
        setToken(null); //clears token from the state
    };

    return(
        <AuthCotext.Provider value={{user, token, isAuthenticated, setUser, setToken, logout}}>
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

