import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { createCorsMiddleware } from "./src/config/cors.js";
import { initDb } from './src/config/initDb.js';
import authRoutes from './src/routes/authRoutes.js'
import studentRoutes from './src/routes/studentRoutes.js';
import libraryRoutes from './src/routes/libraryRoutes.js'; // NEW
import openingHoursRoutes from './src/routes/openingHoursRoutes.js';
import { notFound } from './src/middleware/notFound.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import bookRoutes from './src/routes/bookRoutes.js';
import adminRoutes from "./src/routes/adminRoutes.js";
import inventoryRoutes from "./src/routes/inventoryRoutes.js";
const app=express();
const PORT=process.env.PORT;

app.use(createCorsMiddleware());
app.use((req, res, next) => {
    const origin = process.env.CLIENT_URL?.trim().replace(/\/$/, "");
    if (!origin || req.headers.origin === origin) {
        res.header("Access-Control-Allow-Origin", origin || req.headers.origin || "*");
        res.header("Vary", "Origin");
        res.header("Access-Control-Allow-Credentials", "true");
        res.header("Access-Control-Allow-Headers", "Content-Type");
        res.header("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
    }
    if (req.method === "OPTIONS") return res.sendStatus(204);
    next();
});
app.use (express.json());
app.use (cookieParser());
app.use ((req,res,next)=>{
    console.log(`${ req.method} ${ req.url}`);
    next();
});

app.use("/api/students", studentRoutes)
app.use('/api/auth',authRoutes)
app.use("/api/admin", adminRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/libraries", libraryRoutes);
app.use('/api/opening-hours',openingHoursRoutes)

app.use("/api/inventory", inventoryRoutes);
app.get("/",(req,res)=>{
    res.send ("Hello coder, i am from backend")
})

app.get("/api/health",(req,res)=>{
    res.json({
        status:"Ok",
        message: "The server is healthy"
    })
})

app.get("/api/about",(req,res)=>{
    res.json ({
        project:"class",
        version:"v1.2.1"
    })
})

app.use(notFound);
app.use(errorHandler);
async function  start() {
    try{

        await initDb();
        app.listen(PORT,()=>{
        console.log(`Server is running on port ${PORT}`);
})
    }catch (error ){
        console.error("Could not start server:", error.message);
        process.exitCode = 1;
    }
}

start();
