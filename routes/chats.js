import express from "express";
import fs from "fs/promises";
import { randomUUID } from "crypto";

const router = express.Router();

// Helper functions
async function readChats() {
  const data = await fs.readFile("data/chats.json");
  const chats = JSON.parse(data);
  return chats;
}

function writeChats(chats) {
  fs.writeFile("data/chats.json", JSON.stringify(chats, null, 2));
}

router.get("/", async (req, res) => {
  try {
    const chats = await readChats();
    res.json(chats);
  } catch (error) {
    res.status(500).json({ error: "Server fejl" });
  }
});

router.post("/", async (req, res) => {
  try {
    const chats = await readChats();
    const { title, text, sender } = req.body;

    if (!title || !text || !sender) {
      return res
        .status(400)
        .json({ error: "Title, text and sender required." });
    }

    const newChat = {
      id: randomUUID(),
      title: title,
      date: new Date().toISOString(),
      messages: [
        {
          id: randomUUID(),
          date: new Date().toISOString(),
          text: text,
          sender: sender,
        },
      ],
    };

    chats.push(newChat);
    await writeChats(chats);
    res.status(201).json(newChat);
  } catch (error) {
    res.status(500).json({ error: "Server fejl" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const chats = await readChats();
    const chatId = req.params.id;
    const chat = chats.find((chat) => chat.id === chatId);

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json(chat);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const chats = await readChats();
    const chatId = req.params.id;
    const chatIndex = chats.findIndex((chat) => chat.id === chatId);

    if (chatIndex === -1) {
      return res.status(404).json({ error: "Chat not found" });
    }

    const deletedChat = chats[chatIndex];
    chats.splice(chatIndex, 1);
    await writeChats(chats);

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.get("/:id/messages", async (req, res) => {
  try {
    const chats = await readChats();
    const chatId = req.params.id;
    const chat = chats.find((chat) => chat.id === chatId);

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    res.json(chat.messages);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.post("/:id/messages", async (req, res) => {
  try {
    const chats = await readChats();
    const chatId = req.params.id;
    const chat = chats.find((chat) => chat.id === chatId);

    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    const { text, sender } = req.body;

    if (!text || !sender) {
      return res.status(400).json({ error: "Text og sender er påkrævet." });
    }

    const newMessage = {
      id: randomUUID(),
      date: new Date().toISOString(),
      text: text,
      sender: sender,
    };

    chat.messages.push(newMessage);
    await writeChats(chats);
    res.status(201).json(newMessage);
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

router.delete("/:chatId/messages/:messageId", async (req, res) => {
  try {
    const chats = await readChats();
    const { chatId, messageId } = req.params;
    
    const chat = chats.find((chat) => chat.id === chatId);
    if (!chat) {
      return res.status(404).json({ error: "Chat not found" });
    }

    const messageIndex = chat.messages.findIndex((message) => message.id === messageId);
    if (messageIndex === -1) {
      return res.status(404).json({ error: "Message not found" });
    }

    chat.messages.splice(messageIndex, 1);
    await writeChats(chats);
    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
