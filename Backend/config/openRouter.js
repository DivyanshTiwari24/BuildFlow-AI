const openRouterUrl = "https://openrouter.ai/api/v1/chat/completions";

export const generatesponse = async (prompt) => {
  const res = await fetch(openRouterUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "deepseek/deepseek-chat-v3-0324",
      messages: [
        { role: "system", content: "you must return only valid raw JSON" },
        {
          role: "user",
          content: prompt,
        },
      ],
      max_tokens: 8192,
      temperature:0.2
    }),
  });
  if(!res.ok) {
    const err = await res.text()
    throw new Error("Openrouter error"+err)
  }
  const data = await res.json()
  if (data.choices?.[0]?.finish_reason === "length") {
    console.warn("OpenRouter response truncated due to max_tokens");
  }
  return data.choices?.[0]?.message?.content
}
