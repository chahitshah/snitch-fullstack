import app from "./src/app.js"
import {connectToDB} from "./src/config/db.js"
import redisClient from "./src/config/redis.config.js";
import { verifyEmailConnection } from "./src/services/email.service.js";

connectToDB()
await verifyEmailConnection()
app.listen(3000,()=>{
    console.log("Server is running at port no : 3000")
})

