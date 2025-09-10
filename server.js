import express from "express";
import cors from "cors";
import messageRoutes from "./routes/messages.js";
import chatRoutes from "./routes/chats.js";

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cors());
app.use(express.static("public"));

app.get("/", (req, res) => {
  res.send("Messages API!!!! Go to /messages and /chats");
});

app.use("/messages", messageRoutes);
app.use("/chats", chatRoutes);

app.listen(PORT, () => {
  console.log(`App listening on port ${PORT}`);
  console.log(`App is running on http://localhost:${PORT}`);
  console.log(`Messages Endpoint http://localhost:${PORT}/messages`);
});
