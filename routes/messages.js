import express from "express";
import fs from "fs/promises";
import { randomUUID } from "crypto";

const router = express.Router();

// Helper functions
async function readMessages() {
  const data = await fs.readFile("data/messages.json");
  const messages = JSON.parse(data);
  return messages;
}

function writeMessages(messages) {
  fs.writeFile("data/messages.json", JSON.stringify(messages, null, 2));
}

router.get("/", async (req, res) => {
  try {
    let messages = await readMessages();

    console.log("Query:", req.query.search);

    if (req.query.search) {
      const searchTerm = req.query.search.toLowerCase();
      messages = messages.filter((message) =>
        message.text.toLowerCase().includes(searchTerm)
      );
    }

    console.log(req.query.sort);

    if (req.query.sort === "date") {
      messages = messages.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (req.query.sort === "-date") {
      messages = messages.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    console.log(req.query.page);
    console.log(req.query.limit);

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || messages.length;

    const start = (page - 1) * limit;
    const end = start + limit;

    const paginatedMessages = messages.slice(start, end);

    const totalMessages = messages.length;
    const totalPages = Math.ceil(totalMessages / limit);

    res.json({
      pagination: {
        currentpage: page,
        totalPages: totalPages,
        limit: limit,
        totalMessages: totalMessages,
      },
      data: paginatedMessages,
    });
  } catch (error) {
    res.status(500).json({ error: "Server down" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const messages = await readMessages();
    const messageId = req.params.id;
    const message = messages.find((message) => message.id === messageId);

    if (!message) {
      return res.status(404).json({ error: "Besked ikke fundet." });
    }

    res.json(message);
  } catch (error) {
    res.status(500).json({ error: "Server fejl" });
  }
});

router.post("/", async (req, res) => {
  try {
    const messages = await readMessages();
    const requestData = req.body;

    const isArray = Array.isArray(requestData);
    const inputMessages = isArray ? requestData : [requestData];

    for (const message of inputMessages) {
      if (!message.text || !message.sender) {
        return res.status(400).json({ error: "Text og sender er påkrævet." });
      }
    }

    const newMessage = inputMessages.map(({ text, sender }) => ({
      id: randomUUID(),
      date: new Date().toISOString(),
      text,
      sender,
    }));

    messages.push(...newMessage);
    await writeMessages(messages);
    res.status(201).json(isArray ? newMessage : newMessage[0]);
  } catch (error) {
    res.status(500).json({ error: "Server fejl" });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const messages = await readMessages();
    const messageId = req.params.id;
    const message = messages.find((message) => message.id === messageId);

    if (!message) {
      return res.status(404).json({ error: "Besked ikke fundet." });
    }

    const { text, sender } = req.body;

    if (!text || !sender) {
      return res.status(400).json({ error: "Text og sender er påkrævet." });
    }

    message.text = text;
    message.sender = sender;
    await writeMessages(messages);
    res.json({
      success: "Besked opdateret succesfuldt",
      message,
    });
  } catch (error) {
    res.status(500).json({ error: "Server fejl" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const messages = await readMessages();
    const messageId = req.params.id;
    const messageIndex = messages.findIndex((m) => m.id === messageId);

    if (messageIndex === -1) {
      return res.status(404).json({ error: "Besked ikke fundet." });
    }

    const deletedMessage = messages[messageIndex];
    messages.splice(messageIndex, 1);
    await writeMessages(messages);

    res.json({
      message: "Besked slettet succesfuldt",
      deletedMessage,
    });
  } catch (error) {
    res.status(500).json({ error: "Server fejl" });
  }
});

export default router;