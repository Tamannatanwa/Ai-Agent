import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

async function callAgent() {
    try {
        const response = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [
                { role: "system", content: "You are a helpful AI agent." },
                { role: "user", content: "Hello, agent!" }
            ]
        });

        console.log("AI Response:", response.choices[0].message.content);
    } catch (error) {
        console.error("Error:", error);
    }
}

callAgent();
