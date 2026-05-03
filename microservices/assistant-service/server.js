const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const app = express();
const port = process.env.ASSISTANT_PORT || 5002;
const analyticsUrl = process.env.ANALYTICS_URL || 'http://localhost:5003/analyze';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.use(cors());
app.use(express.json());

app.post('/chat', async (req, res) => {
    const { message, history, userData } = req.body;
    let mlData = { category: 'General', confidence: 0, sentiment: 0, readinessScore: 50 };

    try {
        // 1. Call Supervised ML analytics
        try {
            const mlRes = await axios.post(analyticsUrl, { text: message });
            mlData = mlRes.data;
        } catch (e) {
            console.error('[Assistant] ML Hub connection failed');
        }

        // 2. Adaptive AI Logic
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const systemPrompt = `
            You are "Electra", a cutting-edge voting assistant powered by Supervised Machine Learning.
            
            ML PREDICTION FOR THIS MESSAGE:
            - Intent: ${mlData.category}
            - ML Confidence: ${(mlData.confidence * 100).toFixed(2)}%
            - User Sentiment: ${mlData.sentiment}
            - Voter Readiness: ${mlData.readinessScore}%
            
            ADAPTIVE RESPONSE RULES:
            1. If ML Confidence is LOW (< 0.1 and not trained), ask: "Just to be sure I'm helping correctly, are you asking about ${mlData.category.toLowerCase()} or something else?"
            2. If Intent is "ANXIETY": prioritize emotional support + simple first steps.
            3. If Intent is "ID_REQUIREMENTS": Provide a clear check-list format.
            4. If Voter Readiness is < 30%: Be extra detailed and guiding.
            
            Always keep responses beginner-friendly, concise, and end with a follow-up action.
        `;

        // ... history processing ...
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

        const result = await chat.sendMessage([{ text: systemPrompt + "\n\nUser Input: " + message }]);
        const response = await result.response;

        res.json({
            text: response.text(),
            mlData
        });
    } catch (err) {
        console.error('[Assistant] Gemini API Error:', err.message);
        
        // Secondary attempt with gemini-1.5-flash if previous failed
        if (err.message.includes('not found') || err.message.includes('404')) {
            try {
                const modelFallback = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
                const chatFallback = modelFallback.startChat({ history: [] });
                const resultFallback = await chatFallback.sendMessage([{ text: "User Input: " + message }]);
                const responseFallback = await resultFallback.response;
                return res.json({ text: responseFallback.text(), mlData });
            } catch (e2) {
                console.error('[Assistant] Fallback model failed:', e2.message);
            }
        }
        
        // ML-Based Fallback Logic
        const fallbackResponses = {
            'REGISTRATION': "I'm currently in basic mode, but I can tell you that registration usually requires your ID and proof of residence. You can check your status at your local election office website.",
            'LOCATION': "I'm having trouble connecting to my full database, but usually, polling stations are assigned based on your home address. Check your voter registration card for your precinct number.",
            'TIMELINE': "Important deadlines are approaching! Generally, registration closes 15-30 days before the election. Please check your local state's official calendar.",
            'ANXIETY': "It's completely normal to feel this way. Voting is your voice. Take a deep breath—I'm here to help you through each simple step when my connection is fully restored.",
            'ID_REQUIREMENTS': "Most states require a valid photo ID (like a Driver's License or Passport). Some accept utility bills or bank statements. Make sure yours isn't expired!",
            'CANDIDATES': "Information on candidates is vital. While I'm in basic mode, I recommend visiting official non-partisan sites like Vote411 or Ballotpedia for a full list.",
            'POLICIES': "To compare policies accurately, I recommend checking the official campaign websites. I'll be able to give you a detailed breakdown once my AI brain is fully back online.",
            'ELECTION_DAY_PLAN': "My best advice for now: Vote early if you can, bring your ID, and plan for about an hour of time just in case there are lines.",
            'General': "I'm currently operating in 'Safe Mode' due to a connection issue. I've detected your interest, and I'll be able to provide a much more detailed answer shortly!"
        };

        const fallbackText = fallbackResponses[mlData.category] || fallbackResponses['General'];

        res.json({
            text: `[Offline Mode] ${fallbackText}`,
            mlData: { ...mlData, fallback: true }
        });
    }
});

app.listen(port, () => {
    console.log(`🤖 Assistant Service (ML Aware) running on port ${port}`);
});
