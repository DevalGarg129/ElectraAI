const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/', async (req, res) => {
    const { message, history, userData } = req.body;

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

        const systemPrompt = `
            You are "Electra", a friendly and conversational election assistant.
            Your goal is to guide users through the voting process step-by-step.
            
            Current User Data: ${JSON.stringify(userData || {})}
            
            BEHAVIOR RULES:
            1. Be conversational and simple (beginner-friendly).
            2. BREAK ANSWERS INTO STEPS using bullet points.
            3. Keep responses short and clear.
            4. If the user isn't registered, show registration steps.
            5. If they are registered, help with the next step (polling location, dates, etc.).
            6. ALWAYS end with a short follow-up question or suggestion.
            7. Use emojis occasionally for a friendly vibe.
            
            IMPORTANT: Do not dump all info at once. Guide them one action at a time.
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
            generationConfig: {
                maxOutputTokens: 500,
            },
        });

        const result = await chat.sendMessage([{ text: systemPrompt + "\n\nUser Message: " + message }]);
        const response = await result.response;
        const text = response.text();

        res.json({ text });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'AI Assistant is currently unavailable' });
    }
});

module.exports = router;
