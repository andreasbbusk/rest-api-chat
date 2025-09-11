# REST API Chat

A simple REST API for managing chat conversations and messages built with Node.js and Express.

## Features

- Create and manage chat conversations
- Send and receive messages within chats
- Delete chats and individual messages
- File-based data persistence using JSON
- CORS support for frontend integration
- Static file serving

## Project Structure

```
rest-api-chat/
├── server.js           # Main server file
├── routes/
│   └── chats.js        # Chat and message routes
├── data/
│   └── chats.json      # Chat data storage
├── public/             # Static files (HTML, CSS, JS)
├── package.json        # Project dependencies
```

## API Endpoints

### Chats

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/chats` | Get all chats |
| POST   | `/chats` | Create a new chat |
| GET    | `/chats/:id` | Get a specific chat |
| DELETE | `/chats/:id` | Delete a chat |

### Messages

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET    | `/chats/:id/messages` | Get all messages in a chat |
| POST   | `/chats/:id/messages` | Add a message to a chat |
| DELETE | `/chats/:chatId/messages/:messageId` | Delete a specific message |

## Data Models

### Chat
```json
{
  "id": "uuid",
  "title": "Chat title",
  "date": "2023-01-01T00:00:00.000Z",
  "messages": [...]
}
```

### Message
```json
{
  "id": "uuid",
  "date": "2023-01-01T00:00:00.000Z",
  "text": "Message content",
  "sender": "Sender name"
}
```

## License

ISC