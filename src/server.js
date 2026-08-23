import "./config/loadEnv.js"
import http from "http"
import app from "./app.js"
import {connnectDB} from "./utils/connectDB.js"

const port = process.env.PORT || 5000

const server = http.createServer(app)
 
const startServer = async () => {
   try {
      await connnectDB()
       console.log("Database connected")
    
       server.listen(port, ()=>{
       console.log(`app running on port ${port}`)
   })

   }  catch  (error){
      console.log("server error", error.message)
      process.exit(1)
   }
}

startServer()
