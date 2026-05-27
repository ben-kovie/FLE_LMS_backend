import express from "express"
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
import {globalErrorHandler} from "../src/errorHandlers/globalErrorhandler.js"
import cors from "cors"

const app = express()

// allow frontend use of api
app.use(cors())

// express middleWare 
app.use(express.json())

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

// not found route
app.use(notFound)

//globalErrorHandler
app.use(globalErrorHandler)

export default app