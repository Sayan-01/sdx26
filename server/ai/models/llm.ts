import { initChatModel } from "langchain/chat_models/universal";

const model = await initChatModel("openai/gpt-oss-120b", {
  modelProvider: "groq",
});

const res = await model.invoke("What is the capital of France?");

console.log(res.content);
