const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config(); // Load env vars BEFORE requiring files that might use them

const { app: agentApp } = require('./agent/graph');
const { HumanMessage } = require('@langchain/core/messages');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Health check
app.get('/', (req, res) => {
    res.send('Transport Booking API is running');
});

// Chat API Endpoint
app.post('/api/chat', async (req, res) => {
    const { message } = req.body;

    if (!message) {
        return res.status(400).json({ error: 'Message is required' });
    }

    try {
        const inputs = {
            messages: [new HumanMessage(message)],
        };

        const finalState = await agentApp.invoke(inputs);
        const lastMessage = finalState.messages[finalState.messages.length - 1];

        res.json({
            response: lastMessage.content
        });
    } catch (error) {
        console.error("Error invoking agent:", error);
        res.status(500).json({ error: 'Internal Server Error', details: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
