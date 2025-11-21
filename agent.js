import Groq from "groq-sdk";

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY
});

async function callAgent() {
    try {
        const messages = [
            {
                role:"system",
                content:"You are a financial assistant that helps users track their expenses."
            }
        ]

        messages.push({
            role: "user",
            content: "How much money i spent from 2023-01-01 to 2023-12-31?"
        });
        const response = await groq.chat.completions.create({
            messages: messages,
            model: "llama-3.1-8b-instant",
            tools: [
                {
                    type: "function",
                    function: {
                        name: "gettotalExpense",
                        description: "Calculate total expenses from a date range",
                        parameters: {
                            type: "object",
                            properties: {
                                from: { type: "string" },
                                to: { type: "string" }
                            },
                            required: ["from", "to"]
                        }
                    }
                }
            ],
            messages: [
                { role: "user", content: "How much money i spent from 2023-01-01 to 2023-12-31?" }
            ]
        });

        console.log("AI Response:", response.choices[0].message);

        const toolCall = response.choices[0].message.tool_calls?.[0];
        if (!toolCall) return;

        const functionName = toolCall.function.name;
        const args = JSON.parse(toolCall.function.arguments);

        let result;
        if (functionName === "gettotalExpense") {
            result = gettotalExpense(args);
            console.log("Tool Result:", result);
        }

        const response2 = await groq.chat.completions.create({
            model: "llama-3.1-8b-instant",
            messages: [
                { role: "user", content: "How much money i spent from 2023-01-01 to 2023-12-31?" },
                
                {
                    role: "tool",
                    tool_call_id: toolCall.id,
                    content: JSON.stringify(result)
                }
            ]
        });

        console.log("Final AI Response:", response2.choices[0].message);

    } catch (error) {
        console.error("Error:", error);
    }
}

callAgent();

function gettotalExpense({ from, to }) {
    console.log(`* Calculating total expenses from ${from} to ${to}`);
    return 10000;
}
