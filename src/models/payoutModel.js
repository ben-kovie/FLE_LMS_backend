// PAYMENT/EARNINGS DISABLED FOR NOW - Payout model commented out
// import mongoose from "mongoose";
// import { systemDB } from "../utils/connectDB.js";
//
// const payoutSchema = new mongoose.Schema(
//   {
//     instructor: {
//       type: mongoose.Schema.Types.ObjectId,
//       ref: "User",
//       required: true,
//     },
//
//     amount: {
//       type: Number,
//       required: true,
//       min: 0,
//     },
//
//     status: {
//       type: String,
//       enum: ["pending", "paid"],
//       default: "pending",
//     },
//
//     paidAt: {
//       type: Date,
//       default: null,
//     },
//   },
//   {
//     timestamps: true,
//   }
// );
//
// const Payout = systemDB.model("Payout", payoutSchema);
//
// export default Payout;
//
