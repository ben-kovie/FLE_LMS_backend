import express from "express"
import path from "path"
import { fileURLToPath } from "url"
import {notFound} from "../src/errorHandlers/notFound.js"
import inviteRoutes from "./routes/inviteRoutes.js"
import adminRoute from "./routes/adminRoute.js"
import userRoutes from "./routes/userRoutes.js"
import courseRoutes from "./routes/courseRoutes.js";
import moduleRoutes from "./routes/moduleRoutes.js";
import lessonRoutes from "./routes/lessonRoutes.js";
import quizRoutes from "./routes/quizRoutes.js";
import progressRoutes from "./routes/progressRoutes.js";
import projectSubmissionRoutes from "./routes/projectSubmissionRoutes.js";
import certificateRoutes from "./routes/certificateRoutes.js";
import enrollmentRoutes from "./routes/enrollmentRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import assignmentRoutes from "./routes/assignmentRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import announcementRoutes from "./routes/announcementRoutes.js";
// PAYMENT/EARNINGS DISABLED: import earningsRoutes from "./routes/earningsRoutes.js";
import instructorRoutes from "./routes/instructorRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import {globalErrorHandler} from "../src/errorHandlers/globalErrorHandler.js"
import cors from "cors"

const app = express()

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// allow frontend use of api
app.use(cors())

// express middleWare 
app.use(express.json())

// Serve generated certificate PDFs (see src/utils/certificatePdf.js)
app.use("/certificates", express.static(path.join(__dirname, "../public/certificates")))

// route to create admin
app.use("/api/v1/admin", adminRoute)

//Api routes
app.use("/api/v1/user", inviteRoutes, userRoutes)
app.use("/api/v1/courses", courseRoutes)
app.use("/api/v1/modules", moduleRoutes)
app.use("/api/v1/lessons", lessonRoutes)
app.use("/api/v1/quizzes", quizRoutes)
app.use("/api/v1/progress", progressRoutes)
app.use("/api/v1/project-submissions", projectSubmissionRoutes)
app.use("/api/v1/certificates", certificateRoutes)
app.use( "/api/v1/enrollments", enrollmentRoutes );
app.use( "/api/v1/dashboard", dashboardRoutes );
app.use( "/api/v1/messages", messageRoutes );
app.use( "/api/v1/wishlist", wishlistRoutes );
app.use( "/api/v1/assignments", assignmentRoutes );
app.use( "/api/v1/reviews", reviewRoutes );
app.use( "/api/v1/announcements", announcementRoutes );
// PAYMENT/EARNINGS DISABLED: app.use( "/api/v1/earnings", earningsRoutes );
app.use( "/api/v1/instructor", instructorRoutes );
app.use( "/api/v1/categories", categoryRoutes );

// not found route
app.use(notFound)

//globalErrorHandler
app.use(globalErrorHandler)

export default app