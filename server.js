import express from "express";
import cors from "cors";
import chatRoutes from "./routes/chats.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.send("Chat API! Go to /chats");
});

app.use("/chats", chatRoutes);

app.listen(PORT, () => {
  console.log(`App is running on http://localhost:${PORT}`);
  console.log(`Chats Endpoint http://localhost:${PORT}/chats`);
});
