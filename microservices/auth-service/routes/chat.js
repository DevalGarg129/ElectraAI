require('dotenv').config();
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
    const { message, history, userData } = req.body;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const systemPrompt = `
You are "Electra", a friendly election assistant.

User Data: ${JSON.stringify(userData || {})}

Rules:
- Be simple
- Use bullet steps
- Ask follow-up question
`;

        // --- ROBUST HISTORY PROCESSOR ---
        const cleanHistory = (history || [])
            .map(h => ({
                role: h.role === 'user' ? 'user' : 'model',
                parts: [{ text: h.text }],
            }))
            .reduce((acc, curr) => {
                if (acc.length > 0 && acc[acc.length - 1].role === curr.role) {
                    acc[acc.length - 1].parts[0].text += "\n" + curr.parts[0].text;
                } else {
                    acc.push(curr);
                }
                return acc;
            }, []);

        while (cleanHistory.length > 0 && cleanHistory[0].role !== 'user') {
            cleanHistory.shift();
        }

        const chat = model.startChat({
            history: cleanHistory,
        });

        const result = await chat.sendMessage(
            systemPrompt + "\n\nUser: " + message
        );

        const response = await result.response;

        res.json({ text: response.text() });

    } catch (err) {
        console.error("❌ Gemini Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;