const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");

let step = 0;
let userData = {name: "", gender: "", number: ""};
let gameMode = null;
let guessNumber = null;
let scores = {X: 0, O: 0, Draw: 0};

// === Bot Memory ===
let memory = JSON.parse(localStorage.getItem("sudamMemory")) || {};

function saveMemory() {
  localStorage.setItem("sudamMemory", JSON.stringify(memory));
}

function addMessage(sender, text, html = false) {
  const msg = document.createElement("div");
  msg.classList.add("msg", sender);
  if (html) msg.appendChild(text);
  else msg.innerHTML = text.replace(/\n/g, "<br>");
  chatBox.appendChild(msg);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function botReply(text, html = false) {
  setTimeout(() => {
    if (html) addMessage("bot", text, true);
    else addMessage("bot", text);
  }, 600);
}

botReply("Hello! I am Sudam AI 🤖\nPlease enter your WhatsApp Number:");

function processInput(input) {
  if (!input.trim()) return;
  addMessage("user", input);
  userInput.value = "";

  if (step === 0) {
    const phonePattern = /^(07\d{8}|\+94\d{9})$/;
    if (!phonePattern.test(input)) {
      botReply("❌ Invalid number! Please enter a valid WhatsApp Number (Ex: 07XXXXXXXX or +94XXXXXXXXX).");
      return;
    }
    userData.number = input;
    botReply("Thanks ✅ Now enter your Name:");
    step++;
    return;
  }
  if (step === 1) {
    userData.name = input;
    botReply("Great 👍 Now enter your Gender (Male/Female/Other):");
    step++;
    return;
  }
  if (step === 2) {
    userData.gender = input;
    botReply(`Nice to meet you ${userData.name} (${userData.gender})\nSend "Menu" to get started.`);
    step++;
    return;
  }

  if (gameMode) {
    handleGameInput(input.toLowerCase());
    return;
  }

  handleCommands(input.toLowerCase());
}

userInput.addEventListener("keypress", e => {
  if (e.key === "Enter") processInput(userInput.value);
});
sendBtn.addEventListener("click", () => processInput(userInput.value));

// === Rule-based chatbot + Learning Mode ===
function handleCommands(cmd) {
  // ✅ Learning Mode
  if (cmd.startsWith("learn:")) {
    let parts = cmd.replace("learn:", "").split("=");
    if (parts.length === 2) {
      let question = parts[0].trim().toLowerCase();
      let answer = parts[1].trim();
      memory[question] = answer;
      saveMemory();
      botReply(`✅ Learned!\nWhen you say "${question}", I will reply "${answer}"`);
    } else {
      botReply("❌ Wrong format! Use: learn: question = answer");
    }
    return;
  }

  // ✅ Check memory first
  if (memory[cmd]) {
    botReply(memory[cmd]);
    return;
  }

  // Greetings & Small Talk
  if (/^(hi|hello|hey)$/.test(cmd)) {
    botReply("👋 Hello there! How can I help you today?");
  }
  else if (/how are you/.test(cmd)) {
    botReply("😊 I'm doing great, thanks for asking!");
  }
  else if (/what is your name/.test(cmd)) {
    botReply("💀 I am Sudam AI, your assistant bot.");
  }
  else if (/who made you/.test(cmd)) {
    botReply("👑 I was created by Sudam Rasitha from Sri Lanka ✅");
  }
  else if (/thank/.test(cmd)) {
    botReply("🙏 You're welcome!");
  }
  else if (/bye/.test(cmd)) {
    botReply("👋 Goodbye! Have a great day!");
  }

  // Menu
  else if (cmd === "menu") {
    botReply(`
📌 *Sudam AI Menu* 📌
1. Games 🎮
2. Owner Menu 👑
3. Command Menu ⚡
4. Teach me (learn: question = answer)
Type your choice:
    `);
  }
  else if (cmd.includes("games")) {
    botReply("🎮 Available Games:\n- Tik Tac Toe\n- Rock Paper Scissors\n- Guess Number\n(Type name to play)");
  }
  else if (cmd.includes("owner menu")) {
    botReply(`
*Name* : *Sudam Rasitha✅*  
*Age* : *16 Years Old To 2025*✅  
*From* : *Sri Lanka*✅  
*Contact* : <a href="https://wa.me/message/Y7MG4CB75QWCJ1" target="_blank">+94769759862 ✅</a>
    `);
  }
  else if (cmd.includes("command menu")) {
    botReply(`
⚡ *Command Menu* ⚡
- Menu
- Games
- Owner Menu
- Tik Tac Toe
- Rock Paper Scissors
- Guess Number
- learn: question = answer
    `);
  }

  // Games
  else if (cmd.includes("tik tac toe")) {
    startTicTacToe();
  }
  else if (cmd.includes("rock paper scissors")) {
    gameMode = "rps";
    botReply("✊✋✌️ Rock-Paper-Scissors started!\nType Rock, Paper, or Scissors.");
  }
  else if (cmd.includes("guess number")) {
    gameMode = "guess";
    guessNumber = Math.floor(Math.random() * 10) + 1;
    botReply("🔢 Guess the Number (1-10):");
  }

  // Unknown
  else {
    botReply("❓ I don’t know that yet. Teach me using:\nlearn: your question = my reply");
  }
}

// === Game Handlers ===
function handleGameInput(input) {
  if (gameMode === "rps") {
    const choices = ["rock","paper","scissors"];
    if (!choices.includes(input)) {
      botReply("❌ Invalid! Type Rock, Paper, or Scissors.");
      return;
    }
    const botChoice = choices[Math.floor(Math.random()*3)];
    let result = "";
    if (input === botChoice) result = "It's a Draw! 😐";
    else if (
      (input === "rock" && botChoice === "scissors") ||
      (input === "paper" && botChoice === "rock") ||
      (input === "scissors" && botChoice === "paper")
    ) result = "You Win! 🎉";
    else result = "You Lose! 😢";

    botReply(`You: ${input}\nBot: ${botChoice}\nResult: ${result}`);
    gameMode = null;
  }
  else if (gameMode === "guess") {
    const num = parseInt(input);
    if (isNaN(num) || num < 1 || num > 10) {
      botReply("❌ Please enter a number between 1-10.");
      return;
    }
    if (num === guessNumber) {
      botReply(`🎉 Correct! The number was ${guessNumber}.`);
      gameMode = null;
    } else {
      botReply(num < guessNumber ? "Too Low! 📉 Try again." : "Too High! 📈 Try again.");
    }
  }
}

// === Smart Tic Tac Toe ===
function startTicTacToe() {
  const game = document.createElement("div");
  game.className = "tic-tac-toe";
  let board = Array(9).fill(null);
  let buttons = [];
  let gameOver = false;

  const scoreboard = document.createElement("div");
  scoreboard.style.textAlign = "center";
  scoreboard.style.margin = "10px 0";
  scoreboard.innerHTML = `⭐ Score ⭐<br>You (X): ${scores.X} | Sudam AI (O): ${scores.O} | Draw: ${scores.Draw}`;

  function updateScoreboard() {
    scoreboard.innerHTML = `⭐ Score ⭐<br>You (X): ${scores.X} | Sudam AI (O): ${scores.O} | Draw: ${scores.Draw}`;
  }

  function checkWinner() {
    const wins = [
      [0,1,2],[3,4,5],[6,7,8],
      [0,3,6],[1,4,7],[2,5,8],
      [0,4,8],[2,4,6]
    ];
    for (let [a,b,c] of wins) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return board.includes(null) ? null : "Draw";
  }

  function botMove() {
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "O";
        if (checkWinner() === "O") {
          buttons[i].textContent = "O";
          buttons[i].disabled = true;
          return;
        }
        board[i] = null;
      }
    }
    for (let i = 0; i < 9; i++) {
      if (!board[i]) {
        board[i] = "X";
        if (checkWinner() === "X") {
          board[i] = "O";
          buttons[i].textContent = "O";
          buttons[i].disabled = true;
          return;
        }
        board[i] = null;
      }
    }
    let empty = board.map((v,i)=>v?null:i).filter(v=>v!==null);
    if (empty.length === 0) return;
    let move = empty[Math.floor(Math.random()*empty.length)];
    board[move] = "O";
    buttons[move].textContent = "O";
    buttons[move].disabled = true;
  }

  function handleClick(i, btn) {
    if (board[i] || gameOver) return;
    board[i] = "X";
    btn.textContent = "X";
    btn.disabled = true;

    let winner = checkWinner();
    if (winner) {
      endGame(winner);
      return;
    }

    setTimeout(() => {
      botMove();
      let winner = checkWinner();
      if (winner) {
        endGame(winner);
      }
    }, 500);
  }

  function endGame(winner) {
    gameOver = true;
    if (winner === "X") scores.X++;
    else if (winner === "O") scores.O++;
    else scores.Draw++;

    updateScoreboard();
    setTimeout(() => {
      botReply(winner === "Draw" ? "🤝 It's a Draw!" : (winner === "X" ? "🎉 You Win!" : "😢 Sudam AI Wins!"));
    }, 300);

    setTimeout(() => startTicTacToe(), 2000);
  }

  for (let i = 0; i < 9; i++) {
    const btn = document.createElement("button");
    btn.onclick = () => handleClick(i, btn);
    buttons.push(btn);
    game.appendChild(btn);
  }

  botReply(document.createTextNode("🎲 Starting Tic Tac Toe Game:"));
  botReply(scoreboard, true);
  botReply(game, true);
}

