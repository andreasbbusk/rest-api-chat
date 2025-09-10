class ChatApp {
    constructor() {
        this.currentChatId = null;
        this.chats = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadChats();
    }

    setupEventListeners() {
        // New chat button
        document.getElementById('newChatBtn').addEventListener('click', () => {
            this.showNewChatModal();
        });

        // Modal close
        document.querySelector('.close').addEventListener('click', () => {
            this.hideNewChatModal();
        });

        // New chat form
        document.getElementById('newChatForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createNewChat();
        });

        // Send message
        document.getElementById('sendBtn').addEventListener('click', () => {
            this.sendMessage();
        });

        // Enter key to send message
        document.getElementById('messageInput').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendMessage();
            }
        });

        // Close modal when clicking outside
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('newChatModal');
            if (e.target === modal) {
                this.hideNewChatModal();
            }
        });
    }

    async loadChats() {
        try {
            const response = await fetch('/chats');
            this.chats = await response.json();
            this.renderChatList();
        } catch (error) {
            console.error('Error loading chats:', error);
        }
    }

    renderChatList() {
        const chatList = document.getElementById('chatList');
        
        if (this.chats.length === 0) {
            chatList.innerHTML = '<div class="empty-state">Ingen chats endnu</div>';
            return;
        }

        chatList.innerHTML = this.chats.map(chat => `
            <div class="chat-item" data-chat-id="${chat.id}">
                <div class="chat-title">${chat.title}</div>
                <div class="chat-date">${new Date(chat.date).toLocaleDateString('da-DK')}</div>
                <button class="delete-btn" data-chat-id="${chat.id}">Slet</button>
            </div>
        `).join('');

        // Add click listeners
        document.querySelectorAll('.chat-item').forEach(item => {
            item.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-btn')) {
                    const chatId = item.dataset.chatId;
                    this.selectChat(chatId);
                }
            });
        });

        // Add delete listeners
        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const chatId = btn.dataset.chatId;
                this.deleteChat(chatId);
            });
        });
    }

    async selectChat(chatId) {
        this.currentChatId = chatId;
        
        // Update UI
        document.querySelectorAll('.chat-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[data-chat-id="${chatId}"]`).classList.add('active');

        // Load chat details
        const chat = this.chats.find(c => c.id === chatId);
        document.getElementById('chatHeader').innerHTML = `<h3>${chat.title}</h3>`;
        document.getElementById('messageForm').style.display = 'block';

        // Load messages
        await this.loadMessages(chatId);
    }

    async loadMessages(chatId) {
        try {
            const response = await fetch(`/chats/${chatId}/messages`);
            const messages = await response.json();
            this.renderMessages(messages);
        } catch (error) {
            console.error('Error loading messages:', error);
        }
    }

    renderMessages(messages) {
        const messagesList = document.getElementById('messagesList');
        
        if (messages.length === 0) {
            messagesList.innerHTML = '<div class="empty-state">Ingen beskeder endnu</div>';
            return;
        }

        messagesList.innerHTML = messages.map(message => `
            <div class="message ${message.sender === 'user' ? 'user' : 'bot'}">
                <div class="message-text">${message.text}</div>
                <div class="message-info">
                    ${message.sender} • ${new Date(message.date).toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' })}
                    <button class="delete-btn" data-message-id="${message.id}">Slet</button>
                </div>
            </div>
        `).join('');

        // Add delete listeners for messages
        document.querySelectorAll('.message .delete-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const messageId = btn.dataset.messageId;
                this.deleteMessage(messageId);
            });
        });

        // Scroll to bottom
        messagesList.scrollTop = messagesList.scrollHeight;
    }

    async sendMessage() {
        if (!this.currentChatId) return;

        const messageInput = document.getElementById('messageInput');
        const messageText = messageInput.value.trim();
        
        if (!messageText) return;

        try {
            const response = await fetch(`/chats/${this.currentChatId}/messages`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    text: messageText,
                    sender: 'user'
                })
            });

            if (response.ok) {
                messageInput.value = '';
                await this.loadMessages(this.currentChatId);
            }
        } catch (error) {
            console.error('Error sending message:', error);
        }
    }

    async createNewChat() {
        const title = document.getElementById('chatTitle').value;
        const text = document.getElementById('firstMessage').value;
        const sender = document.getElementById('senderName').value;

        try {
            const response = await fetch('/chats', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ title, text, sender })
            });

            if (response.ok) {
                this.hideNewChatModal();
                await this.loadChats();
                
                // Select the new chat
                const newChat = await response.json();
                this.selectChat(newChat.id);
            }
        } catch (error) {
            console.error('Error creating chat:', error);
        }
    }

    async deleteChat(chatId) {
        if (!confirm('Er du sikker på du vil slette denne chat?')) return;

        try {
            const response = await fetch(`/chats/${chatId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                // If this was the active chat, clear the main content
                if (this.currentChatId === chatId) {
                    this.currentChatId = null;
                    document.getElementById('chatHeader').innerHTML = '<h3>Vælg en chat</h3>';
                    document.getElementById('messagesList').innerHTML = '';
                    document.getElementById('messageForm').style.display = 'none';
                }
                
                await this.loadChats();
            }
        } catch (error) {
            console.error('Error deleting chat:', error);
        }
    }

    async deleteMessage(messageId) {
        if (!confirm('Er du sikker på du vil slette denne besked?')) return;

        try {
            const response = await fetch(`/chats/${this.currentChatId}/messages/${messageId}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                await this.loadMessages(this.currentChatId);
            }
        } catch (error) {
            console.error('Error deleting message:', error);
        }
    }

    showNewChatModal() {
        document.getElementById('newChatModal').style.display = 'block';
        document.getElementById('chatTitle').focus();
    }

    hideNewChatModal() {
        document.getElementById('newChatModal').style.display = 'none';
        document.getElementById('newChatForm').reset();
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new ChatApp();
});