// ВСТАВЬ СВОЙ КЛЮЧ И URL НИЖЕ
const API_KEY = "sk-f1029df908ee44f2a5cd9b45372501b8";
const API_URL = "https://api.deepseek.com/chat/completions"; // поменяй, если нужен другой эндпоинт
const MODEL = "deepseek-chat"; // поменяй на нужную модель, если другая

const chatWindow = document.getElementById("chat-window");
const form = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");

function addMessage(role, text) {
  const wrapper = document.createElement("div");
  wrapper.className = "message " + role;

  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;

  wrapper.appendChild(bubble);
  chatWindow.appendChild(wrapper);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

async function sendMessageToAPI(message) {
  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "user", content: message }
      ]
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error("HTTP " + res.status + ": " + text);
  }

  const data = await res.json();
  // Подстрой под реальный формат ответа DeepSeek, если отличается
  return data.choices?.[0]?.message?.content || JSON.stringify(data);
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  addMessage("user", text);
  userInput.value = "";
  userInput.disabled = true;
  form.querySelector("button[type='submit']").disabled = true;

  try {
    const answer = await sendMessageToAPI(text);
    addMessage("assistant", answer);
  } catch (err) {
    console.error(err);
    addMessage("assistant", "Ошибка: " + err.message);
  } finally {
    userInput.disabled = false;
    form.querySelector("button[type='submit']").disabled = false;
    userInput.focus();
  }
});