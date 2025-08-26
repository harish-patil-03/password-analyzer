// Get elements
const username = document.getElementById("username");
const password = document.getElementById("password");
const scoreText = document.getElementById("scoreText");
const bar = document.getElementById("bar");
const tags = document.getElementById("tags");
const issues = document.getElementById("issues");
const entropySpan = document.getElementById("entropy");
const poolSpan = document.getElementById("pool");
const crackSpan = document.getElementById("crack");
const toggleBtn = document.getElementById("toggle");
const genBtn = document.getElementById("gen");
const clearBtn = document.getElementById("clear");

// Real-time analysis
[username, password].forEach(input => {
  input.addEventListener("input", analyze);
});

function analyze() {
  const user = username.value.trim();
  const pass = password.value;

  let score = 0;
  let feedback = [];
  let pool = 0;

  // Username checks
  if (user.length > 0) {
    if (/admin|root|user/i.test(user)) {
      feedback.push("⚠️ Username contains weak/common words.");
      score -= 10;
    }
    if (/^\d{10}$/.test(user)) {
      feedback.push("⚠️ Username looks like a phone number.");
      score -= 10;
    }
    if (/.+@.+\..+/.test(user)) {
      feedback.push("⚠️ Avoid using email as username.");
      score -= 5;
    }
  }

  // Password checks
  if (pass.length >= 8) score += 20; else feedback.push("❌ Password too short.");
  if (pass.length >= 12) score += 20;
  if (/[a-z]/.test(pass)) { pool += 26; score += 10; }
  if (/[A-Z]/.test(pass)) { pool += 26; score += 10; }
  if (/[0-9]/.test(pass)) { pool += 10; score += 10; }
  if (/[^A-Za-z0-9]/.test(pass)) { pool += 33; score += 15; }

  if (/1234|abcd|password|qwerty/i.test(pass)) {
    feedback.push("⚠️ Password contains common patterns.");
    score -= 20;
  }

  if (user && pass.toLowerCase().includes(user.toLowerCase())) {
    feedback.push("⚠️ Password contains your username.");
    score -= 20;
  }

  // Entropy
  let entropy = 0;
  if (pass.length > 0 && pool > 0) {
    entropy = Math.round(pass.length * Math.log2(pool));
  }

  // Crack time estimate
  const guessesPerSec = 1e9;
  let crackTime = "—";
  if (entropy > 0) {
    const seconds = Math.pow(2, entropy) / guessesPerSec;
    if (seconds < 60) crackTime = "<1 min";
    else if (seconds < 3600) crackTime = Math.round(seconds/60) + " min";
    else if (seconds < 86400) crackTime = Math.round(seconds/3600) + " hr";
    else crackTime = Math.round(seconds/86400) + " days";
  }

  // Update UI
  score = Math.max(0, Math.min(100, score));
  scoreText.textContent = `${score} / 100`;
  bar.style.width = score + "%";
  bar.style.background = score < 40 ? "red" : score < 70 ? "orange" : "green";

  tags.innerHTML = "";
  if (pass.length >= 12) tags.innerHTML += "<span class='chip'>✅ Long password</span>";
  if (/[A-Z]/.test(pass)) tags.innerHTML += "<span class='chip'>🔠 Uppercase</span>";
  if (/[0-9]/.test(pass)) tags.innerHTML += "<span class='chip'>🔢 Numbers</span>";
  if (/[^A-Za-z0-9]/.test(pass)) tags.innerHTML += "<span class='chip'>🔒 Symbols</span>";

  issues.innerHTML = "";
  if (feedback.length) {
    feedback.forEach(f => {
      const li = document.createElement("li");
      li.textContent = f;
      issues.appendChild(li);
    });
  } else if (pass.length > 0) {
    issues.innerHTML = "<li>✅ Looks strong!</li>";
  }

  entropySpan.textContent = entropy || "—";
  poolSpan.textContent = pool || "—";
  crackSpan.textContent = crackTime;
}

// Toggle Show/Hide password
toggleBtn.addEventListener("click", () => {
  if (password.type === "password") {
    password.type = "text";
    toggleBtn.textContent = "Hide";
  } else {
    password.type = "password";
    toggleBtn.textContent = "Show";
  }
});

// Generate strong password
genBtn.addEventListener("click", () => {
  const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+";
  let pass = "";
  for (let i = 0; i < 16; i++) {
    pass += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  password.value = pass;
  analyze();
});

// Clear fields
clearBtn.addEventListener("click", () => {
  username.value = "";
  password.value = "";
  analyze();
});

// Run once at start
analyze();
