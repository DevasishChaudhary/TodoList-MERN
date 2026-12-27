import {Router} from "express"; //express router
import {signup, login, getMe} from "../controllers/auth.controller"; //controllers (we create next)
import { protect } from "../middlewares/auth.middleware";

const router = Router(); //create a mini roueter

//map URLs to controller functions
router.post("/signup", signup); //POST /api/auth/signup
router.post("/login", login); //POST /api/auth/login

// protected route (needs a valid token)
router.get("/me", protect, getMe);

export default router;


