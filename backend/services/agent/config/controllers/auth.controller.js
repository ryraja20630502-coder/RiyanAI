import { getAuth } from "firebase-admin/auth";
import redis from "../../../../shared/redis/redis.js";
import User from "../../models/user.model.js";
import crypto from "crypto";
import { app } from "../firebase.js";
export const login = async (req, res) => {
  try {
    console.log("Request Body:", req.body);
    const { token } = req.body;
    //console.log("Token received");
    console.log("Token:", token);
console.log("Request Body:", req.body);
    const decoded = await getAuth(app).verifyIdToken(token);
    console.log("Decoded:", decoded);

    let user = await User.findOne({ firebaseUid: decoded.uid });
    console.log("Existing User:", user);
    if (!user) {
      console.log("Creating new user...");
      user = await User.create({
        firebaseUid: decoded.uid,
        name: decoded.name,
        email: decoded.email,
        avatar: decoded.picture,
      });
      console.log("User Created:", user);
    }
    const sessionId = crypto.randomUUID();
    await redis.set(`session-${sessionId}`,JSON.stringify({
      userId:user._id,
      name:user.name,
      email:user.email,
      avatar:user.avatar
    }),"EX",7 * 24 * 60 * 60)
    res.cookie("session", sessionId, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.status(200).json(user);
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({ message: error.message, stack: error.stack });
  }
}
export const logOut=async (req,res)=>{
  try{
    const sessionId=req.cookies?.session
    await redis.del(`session-${sessionId}`)
    res.clearCookie("session")
    return res.status(200).json({message:`logout successfully`})
  }
  catch(error){
    return res.status(500).json({message:`logout error ${error}`})
  }
}
