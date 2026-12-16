import mongoose from "mongoose";
import { createApp } from "./app.js";
import Fish from "./models/Fish.js";

const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGO_URI;
const clientUrl = process.env.CLIENT_URL;

const app = createApp(Fish, { clientUrl });

mongoose
    .connect(mongoUri)
    .then(() => {
        app.listen(port, () => console.log("Server running on port " + port));
    })
    .catch((error) => {
        console.error("Database connection failed:", error.message);
        process.exit(1);
    });
