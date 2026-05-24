import express from "express"
import {
    registerWithInvite,
    loginUser,
    logoutUser,
    resetPassword,
    forgotPassword
} from "../controllers/authController.js"


const router = express.Router()

router.post("/register/:token", registerWithInvite)
router.post("/login", loginUser)
router.post("/logout", logoutUser)
router.patch("/resetPassword/:token", resetPassword)
router.post("/forgotPassword", forgotPassword)
 
export default router