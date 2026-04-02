require("dotenv").config()

let express = require("express")
let mongoose = require("mongoose")
let cors = require("cors")
let AuthRoutes = require("./Routes/auth.route")

let app = express()
app.use(cors())
app.use(express.json())


app.use("/api/auth", AuthRoutes)



let PORT = process.env.PORT || 8080

let start = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI)
        console.log("Connected to database")
    app.listen(PORT, '0.0.0.0' , () => console.log(`Listening on - http://localhost:${PORT}`))
    } catch (error) {
        console.log(`Error is DB ${error}`);

    }
}

start()