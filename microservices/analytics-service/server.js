const express = require('express');
const cors = require('cors');
const natural = require('natural');
const Sentiment = require('sentiment');
require('dotenv').config();

const app = express();
const port = process.env.ANALYTICS_PORT || 5003;
const sentiment = new Sentiment();

// --- ML INITIALIZATION (Supervised Learning) ---
const classifier = new natural.BayesClassifier();

// 1. Training Set: Registration
classifier.addDocument('i want to register to vote', 'REGISTRATION');
classifier.addDocument('how to sign up for voting', 'REGISTRATION');
classifier.addDocument('voter registration form help', 'REGISTRATION');
classifier.addDocument('am i registered', 'REGISTRATION');
classifier.addDocument('enroll to vote', 'REGISTRATION');

// 2. Training Set: Location
classifier.addDocument('where is my polling station', 'LOCATION');
classifier.addDocument('find my voting location', 'LOCATION');
classifier.addDocument('map for polling precinct', 'LOCATION');
classifier.addDocument('where do i go to vote', 'LOCATION');

// 3. Training Set: Deadlines/Timeline
classifier.addDocument('when is the election date', 'TIMELINE');
classifier.addDocument('last day to register', 'TIMELINE');
classifier.addDocument('voter deadlines for my state', 'TIMELINE');
classifier.addDocument('is it too late to sign up', 'TIMELINE');

// 4. Training Set: Anxiety
classifier.addDocument('i am worried about voting', 'ANXIETY');
classifier.addDocument('feeling nervous for the election', 'ANXIETY');
classifier.addDocument('voting is scary', 'ANXIETY');
classifier.addDocument('i dont feel safe at the poll', 'ANXIETY');
classifier.addDocument('election stress and anxiety', 'ANXIETY');

// 5. Training Set: Identification
classifier.addDocument('what id do i need', 'ID_REQUIREMENTS');
classifier.addDocument('do i need a passport or drivers license', 'ID_REQUIREMENTS');
classifier.addDocument('voter identification cards', 'ID_REQUIREMENTS');
classifier.addDocument('is photo id mandatory', 'ID_REQUIREMENTS');

// 6. Training Set: Candidates
classifier.addDocument('who is running for office', 'CANDIDATES');
classifier.addDocument('list of presidential candidates', 'CANDIDATES');
classifier.addDocument('who are the people on the ballot', 'CANDIDATES');
classifier.addDocument('tell me about the candidates', 'CANDIDATES');

// 7. Training Set: Policies
classifier.addDocument('what are the main issues', 'POLICIES');
classifier.addDocument('candidate platforms and policies', 'POLICIES');
classifier.addDocument('where do they stand on health care', 'POLICIES');
classifier.addDocument('economic plans of candidates', 'POLICIES');

// 8. Training Set: Election Day Plan
classifier.addDocument('how to plan my voting day', 'ELECTION_DAY_PLAN');
classifier.addDocument('what should i bring to the polls', 'ELECTION_DAY_PLAN');
classifier.addDocument('voting hours and times', 'ELECTION_DAY_PLAN');
classifier.addDocument('transportation to polling stations', 'ELECTION_DAY_PLAN');

// Train the model on boot
console.log('🤖 Machine Learning: Training Intent Classifier...');
classifier.train();
console.log('✅ Classifier Trained Successfully.');
// ---------------------------------------------

app.use(cors());
app.use(express.json());

app.post('/analyze', (req, res) => {
    const { text } = req.body;
    
    if (!text) return res.status(400).json({ error: 'No text provided' });

    // 1. Sentiment Analysis (Unsupervised NLP)
    const sentimentResult = sentiment.analyze(text);
    
    // 2. Intent Prediction (Supervised ML)
    const category = classifier.classify(text);
    const classifications = classifier.getClassifications(text);
    const confidence = classifications.find(c => c.label === category).value;

    // 3. Voter Readiness Calculation (ML weighted)
    const sentimentWeight = sentimentResult.score * 5;
    const baseReadiness = 50;
    const readinessScore = Math.min(100, Math.max(0, baseReadiness + sentimentWeight));

    console.log(`[ML Hub] Predicted Intent: ${category} | Confidence: ${confidence.toFixed(4)} | Text: "${text.substring(0, 30)}..."`);

    res.json({
        sentiment: sentimentResult.score,
        category,
        confidence,
        readinessScore,
        metadata: {
            allClassifications: classifications,
            tokens: sentimentResult.tokens
        }
    });
});

app.listen(port, () => {
    console.log(`🧠 Analytics Service (Supervised ML) running on port ${port}`);
});
