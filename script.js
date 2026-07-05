const stainKnowledge = [
  {
    remover: "Star Brand Ink Stain Remover",
    uses: "ball-pen ink stains and light marking stains",
    garment: "Can be used on any garment.",
    keywords: ["ball pen", "ballpen", "pen ink", "ink stain", "light marking", "writing ink"]
  },
  {
    remover: "Star Brand LTK-45 (Multi-purpose)",
    uses: "rust stains, tea/coffee stains, paan/guthka stains, dal/haldi/yellow stains",
    garment: "Can be used on any garment.",
    keywords: ["tea", "coffee", "paan", "gutkha", "guthka", "dal", "haldi", "yellow", "turmeric", "rust"]
  },
  {
    remover: "Star Brand N-9",
    uses: "tea/coffee stains, paan/guthka stains, and dal/haldi/yellow stains on white garments",
    garment: "Only for use on white garment.",
    keywords: ["white tea", "white coffee", "white paan", "white gutkha", "white guthka", "white dal", "white haldi", "white yellow", "white turmeric"]
  },
  {
    remover: "Star Brand EMROL-OL",
    uses: "black grease stains, light oil stains, and hard mud stains",
    garment: "Can be used on any garment.",
    keywords: ["black grease", "light oil", "hard mud", "mud stain"]
  },
  {
    remover: "Star Brand ANUPAM-3E",
    uses: "color-on-color stains",
    garment: "Can be used on any garment.",
    keywords: ["color on color", "colour on colour", "color-on-color", "colour-on-colour", "color transfer", "colour transfer"]
  },
  {
    remover: "Star Brand PRINKLEEN-XL",
    uses: "marker stains, sketch pen stains, rubber misprint stains, and hard ink stains",
    garment: "Can be used on any garment.",
    keywords: ["marker", "sketch pen", "rubber misprint", "hard ink", "permanent marker"]
  },
  {
    remover: "Star Brand Rust Remover",
    uses: "iron rust stains and loosened set stains",
    garment: "Can be used on any garment.",
    keywords: ["iron rust", "set stain", "old stain", "old rust"]
  },
  {
    remover: "Star Brand Ray Max",
    uses: "cuff and collar stains, pet stains, and oil and grease stains",
    garment: "Can be used on any garment.",
    keywords: ["cuff", "collar", "pet", "oil", "grease", "oil grease", "oily"]
  }
];

const chatMessages = document.querySelector("#chatMessages");
const chatForm = document.querySelector("#chatForm");
const chatInput = document.querySelector("#chatInput");
const quickPrompts = document.querySelectorAll("[data-prompt]");
let awaitingSatisfaction = false;
let awaitingMoreDetails = false;

function normalize(text) {
  return text.toLowerCase().replace(/[^\w\s-]/g, " ").replace(/\s+/g, " ").trim();
}

function hasAny(text, words) {
  return words.some((word) => text.includes(word));
}

function scoreRemover(query, item) {
  return item.keywords.reduce((score, keyword) => {
    return query.includes(keyword) ? score + keyword.split(" ").length : score;
  }, 0);
}

function findRecommendation(rawInput) {
  const query = normalize(rawInput);
  const isWhite = hasAny(query, ["white", "safed"]);
  const hasFoodDrinkYellow = hasAny(query, ["tea", "coffee", "paan", "gutkha", "guthka", "dal", "haldi", "yellow", "turmeric"]);

  if (!query) {
    return "Please type the stain problem first, such as “ink stain” or “tea stain on white shirt.”";
  }

  if (isWhite && hasFoodDrinkYellow) {
    return formatAnswer(stainKnowledge[2], "Because you mentioned a white garment, this is the best match from the pamphlet.");
  }

  const ranked = stainKnowledge
    .map((item) => ({ item, score: scoreRemover(query, item) }))
    .filter((result) => result.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    return [
      "I could not find an exact match in the pamphlet data.",
      "Try typing the stain name, such as ink, tea, coffee, rust, grease, oil, mud, marker, sketch pen, pet, cuff, collar, haldi, or color transfer."
    ].join(" ");
  }

  const best = ranked[0].item;
  let note = "This is the closest match from the pamphlet.";

  if (best.remover === "Star Brand LTK-45 (Multi-purpose)" && hasFoodDrinkYellow && !isWhite) {
    note = "For these stains on white garments, the pamphlet lists N-9. For other garments, it lists LTK-45.";
  }

  if (best.remover === "Star Brand Ray Max" && hasAny(query, ["grease", "oil"]) && hasAny(query, ["black", "light", "hard mud"])) {
    const emrol = stainKnowledge[3];
    return [
      formatAnswer(emrol, "For black grease, light oil, or hard mud, this is the closest pamphlet match."),
      "Ray Max is also listed for oil and grease stains, especially cuff, collar, and pet-related stains."
    ].join(" ");
  }

  return formatAnswer(best, note);
}

function formatAnswer(item, note) {
  return `${note} Recommended remover: ${item.remover}. It is listed for ${item.uses}. ${item.garment} Use gloves and a mask for safety.`;
}

function addMessage(text, sender) {
  const bubble = document.createElement("div");
  bubble.className = `message ${sender}`;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addActionButtons(actions) {
  const row = document.createElement("div");
  row.className = "chat-actions";

  actions.forEach((action) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = action.label;
    button.addEventListener("click", action.onClick);
    row.appendChild(button);
  });

  chatMessages.appendChild(row);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addContactMessage() {
  const bubble = document.createElement("div");
  bubble.className = "message bot contact-message";
  bubble.innerHTML = `
    <strong>Great. To buy or confirm availability, contact the owner:</strong>
    <a href="tel:+91982118936">Call: +91 982118936</a>
    <a href="mailto:akbaloobhai@hotmail.com">Email: akbaloobhai@hotmail.com</a>
    <a href="https://www.starstainremovers.com">Website: www.starstainremovers.com</a>
  `;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function askSatisfaction() {
  awaitingSatisfaction = true;
  awaitingMoreDetails = false;
  addMessage("Has your doubt been answered, and are you satisfied with which product to buy?", "bot");
  addActionButtons([
    { label: "Yes, show contact", onClick: handleSatisfied },
    { label: "No, guide me more", onClick: handleNotSatisfied }
  ]);
}

function handleSatisfied() {
  addMessage("Yes, I am satisfied.", "user");
  awaitingSatisfaction = false;
  addContactMessage();
}

function handleNotSatisfied() {
  addMessage("No, I need more guidance.", "user");
  awaitingSatisfaction = false;
  awaitingMoreDetails = true;
  addMessage("No problem. Please tell me the stain, garment color, and material if you know it. For example: “old coffee stain on white cotton” or “grease on collar.”", "bot");
  chatInput.focus();
}

function handleSatisfactionText(value) {
  const answer = normalize(value);
  if (hasAny(answer, ["yes", "yeah", "yep", "satisfied", "ok", "okay", "contact", "buy"])) {
    addMessage(value, "user");
    awaitingSatisfaction = false;
    addContactMessage();
    return true;
  }

  if (hasAny(answer, ["no", "not", "confused", "guide", "more", "help"])) {
    addMessage(value, "user");
    awaitingSatisfaction = false;
    awaitingMoreDetails = true;
    addMessage("Sure. Tell me a little more: what caused the stain, is the garment white or colored, and is it old or fresh?", "bot");
    return true;
  }

  return false;
}

function askChatbot(prompt) {
  addMessage(prompt, "user");
  addMessage(findRecommendation(prompt), "bot");
  askSatisfaction();
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = chatInput.value.trim();
  if (!value) {
    return;
  }

  if (awaitingSatisfaction && handleSatisfactionText(value)) {
    chatInput.value = "";
    chatInput.focus();
    return;
  }

  if (awaitingMoreDetails) {
    awaitingMoreDetails = false;
    askChatbot(value);
    chatInput.value = "";
    chatInput.focus();
    return;
  }

  askChatbot(value);
  chatInput.value = "";
  chatInput.focus();
});

quickPrompts.forEach((button) => {
  button.addEventListener("click", () => {
    chatInput.value = button.dataset.prompt;
    askChatbot(button.dataset.prompt);
    chatInput.value = "";
  });
});
