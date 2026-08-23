import express from "express"
import {
    registerWithInvite,
    loginUser,
    logoutUser,
    resetPassword,
    forgotPassword,
    changePassword,
} from "../controllers/authController.js"

import {
    getMyProfile,
    updateMyProfile,
} from "../controllers/userController.js"

import { protect } from "../middleWares/authMiddleware.js"


const router = express.Router()

router.post("/register/:token", registerWithInvite)
router.post("/login", loginUser)
router.post("/logout", logoutUser)
router.patch("/resetPassword/:token", resetPassword)
router.post("/forgotPassword", forgotPassword)

router.get("/me", protect, getMyProfile)
router.put("/me", protect, updateMyProfile)
router.patch("/change-password", protect, changePassword)
 
export default router