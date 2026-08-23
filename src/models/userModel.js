import mongoose from "mongoose"
import bcrypt from "bcryptjs"
import crypto from "crypto"
import { systemDB } from "../utils/connectDB.js";

const UserSchema = new mongoose.Schema(
{
  firstName: {
    type: String,
    required: [true, "Please insert firsName"],
    minlength:[3, "firstName must be at least 3 characters"],
    trim: true
  },

  lastName: {
    type: String,
    required: [true, "Please insert lastName"],
    minlength: [3, "lastName must be at least 3 characters"],
    trim: true
  },

  email: {
    type: String,
    required: [true, "Please insert a valid email address"],
    trim: true,
    unique: true,
    lowercase: true
  },

 role: {
      type: String,
      enum: ["student", "admin", "instructor"],
      default: "student",
    },

  bio: {
    type: String,
    default: "",
  },

  phone: {
    type: String,
    default: "",
  },

  avatar: {
    type: String,
    default: "",
  },
 
  password: {
    type: String,
    required: [true, "please insert a valid password"],
    minlength: 8,
    select: false
  },

  // password: {
  //    type: String,
  //    required: [ true, "Please enter a password" ],
  //    minlength: 8,
  //    select: false,
         
  //    match: [
  //   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
  //   "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
  //          ],
  // },

     isActive: {
      type: Boolean,
      default: true,
    },

  passwordResetToken: String,
  passwordResetExpires: Date

},
{
  timestamps: true
}
)

UserSchema.pre("save", async function () {
  if (!this.isModified("password")) return

  this.password = await bcrypt.hash(this.password, 12)
})


UserSchema.methods.createPasswordResetToken = function () {
  const resetToken = crypto.randomBytes(32).toString("hex")

  this.passwordResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex")

  this.passwordResetExpires = Date.now() + 15 * 60 * 1000

  return resetToken
}

const User = systemDB.model("User", UserSchema);

export default User;
