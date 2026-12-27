import { Request, Response } from "express";
// import {authService} from "../services/auth.service"; //service (we create next)  // for using class in services
import {Ssignup, Slogin, SgetMe } from "../services/auth.service"; //service (we create next)
//SIGNUP CONTROLLER
export const signup = async (req: Request, res: Response): Promise<void>=>{
    try{
        const {name, email, password} = req.body; //get datat from request body

        // const result= await authService.signup({name, email, password}); // call service   //when services is written in class
        const result= await Ssignup({name, email, password}); // call service //when services in written in function
        res.status(201).json({
            success: true,
            message: "ACcount created Successfully",
            data: result,  //send result back to frontend 
        });
    }catch (error:any){
        res.status(400).json({
            success: false,
            message: error.message,
        });
    };
};

//LOGIN CONTROLLER
export const login= async (req: Request, res: Response): Promise<void>=>{
    try{
        const {email, password}= req.body; //get data from request body

        // const result= await authService.login({email, password}); //call service
        const result= await Slogin({email, password}); //call service

        res.status(200).json({
            success: true,
            message: "Login successful",
            data: result, //send result back to frontend 
        });
    }catch (error:any){
        res.status(400).json({
            success: false,
            message: error.message,
        });
    }
};

// GET ME CONTROLLER
export const getMe = async (req: Request, res: Response): Promise<void> => {
  try {
    // userId comes from the protect middleware (verified token)
    const userId = req.user!.userId;

    const user = await SgetMe(userId);

    res.status(200).json({
      success: true,
      message: "User fetched successfully",
      data: { user },   // the frontend reads it as response.data.user
    });
  } catch (error: any) {
    res.status(404).json({ success: false, message: error.message });
  }
};


