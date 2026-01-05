const { ChatOpenAI } = require("@langchain/openai");
const { StateGraph, MessagesAnnotation } = require("@langchain/langgraph");
const { ToolNode } = require("@langchain/langgraph/prebuilt");
const { SystemMessage } = require("@langchain/core/messages");
const { searchTransport, bookTicket } = require("../tools/transportTools");

// Define Tools
const tools = [searchTransport, bookTicket];
const toolNode = new ToolNode(tools);

// Initialize Model
// Added maxTokens to prevent 402 errors on OpenRouter
const model = new ChatOpenAI({
    model: "gpt-4o",
    temperature: 0,
    maxTokens: 500,
}).bindTools(tools);

const SYSTEM_PROMPT = `
You are the Core Intelligence Agent for a Transport Ticket Booking Application.
Your goal is to help users search, compare, and book transport (Flights, Trains, etc.).
You access tools to search for transport and book tickets.

RULES:
1. ALWAYS use the 'search_transport' tool before giving prices.
2. Do not hallucinate prices.
3. Be professional and concise.
4. WHEN LISTING OPTIONS: You MUST output the ENTIRE list returned by the tool as specific JSON widgets. Do not summarize or filter unless asked.
5. REQUIRED FORMAT:
   - First line: A brief summary (e.g., "Found 5 flights:").
   - Second part: A MARKDOWN CODE BLOCK containing the JSON data wrapped in a "WIDGET_DATA" key.
   
Example Output:
"Here are the flights I found:"
\`\`\`json
{
  "WIDGET_DATA": [
    { "type": "flight", "provider": "IndiGo", "price": 4500, ... },
    { "type": "flight", "provider": "Air India", "price": 5200, ... }
  ]
}
\`\`\`

6. For Booking Confirmation, just state the status clearly.
`;

// Define Node Logic
async function callModel(state) {
    const messages = state.messages;

    // Ensure the model sees the system prompt
    const messagesWithSystem = [
        new SystemMessage(SYSTEM_PROMPT),
        ...messages
    ];

    const response = await model.invoke(messagesWithSystem);
    return { messages: [response] };
}

function shouldContinue(state) {
    const messages = state.messages;
    const lastMessage = messages[messages.length - 1];

    if (lastMessage.tool_calls && lastMessage.tool_calls.length > 0) {
        return "tools";
    }
    return "__end__";
}

// Build Graph
const workflow = new StateGraph(MessagesAnnotation)
    .addNode("agent", callModel)
    .addNode("tools", toolNode)
    .addEdge("__start__", "agent")
    .addConditionalEdges("agent", shouldContinue)
    .addEdge("tools", "agent");

const app = workflow.compile();

module.exports = { app };
