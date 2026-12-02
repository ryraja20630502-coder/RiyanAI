import express from "express"
import {login,guestLogin,logOut} from "../controllers/auth.controller.js"
const router = express.Router()
router.post("/login",login);
router.post("/guest",guestLogin);
router.get("/logout",logOut);
export default router