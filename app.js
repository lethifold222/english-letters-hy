const LETTERS = [
  { upper: "A", lower: "a", hy: "էյ" },
  { upper: "B", lower: "b", hy: "բի" },
  { upper: "C", lower: "c", hy: "սի" },
  { upper: "D", lower: "d", hy: "դի" },
  { upper: "E", lower: "e", hy: "ի" },
  { upper: "F", lower: "f", hy: "էֆ" },
  { upper: "G", lower: "g", hy: "ջի" },
  { upper: "H", lower: "h", hy: "էյչ" },
  { upper: "I", lower: "i", hy: "այ" },
  { upper: "J", lower: "j", hy: "ջեյ" },
  { upper: "K", lower: "k", hy: "քեյ" },
  { upper: "L", lower: "l", hy: "էլ" },
  { upper: "M", lower: "m", hy: "էմ" },
  { upper: "N", lower: "n", hy: "էն" },
  { upper: "O", lower: "o", hy: "օու" },
  { upper: "P", lower: "p", hy: "փի" },
  { upper: "Q", lower: "q", hy: "քյու" },
  { upper: "R", lower: "r", hy: "ար" },
  { upper: "S", lower: "s", hy: "էս" },
  { upper: "T", lower: "t", hy: "թի" },
  { upper: "U", lower: "u", hy: "յու" },
  { upper: "V", lower: "v", hy: "վի" },
  { upper: "W", lower: "w", hy: "դաբլյու" },
  { upper: "X", lower: "x", hy: "էքս" },
  { upper: "Y", lower: "y", hy: "ւայ" },
  { upper: "Z", lower: "z", hy: "զեդ/զի" },
];

const LETTER_META = {
  A: { emoji: "🚑", hy: "շտապօգնություն" },
  B: { emoji: "🚌", hy: "ավտոբուս" },
  C: { emoji: "🚗", hy: "մեքենա" },
  D: { emoji: "🚚", hy: "բեռնատար" },
  E: { emoji: "🚒", hy: "հրշեջ մեքենա" },
  F: { emoji: "🚜", hy: "տրակտոր" },
  G: { emoji: "🚕", hy: "տաքսի" },
  H: { emoji: "🚓", hy: "ոստիկանության մեքենա" },
  J: { emoji: "🚐", hy: "մինիվեն" },
  K: { emoji: "🚙", hy: "ջիպ" },
  P: { emoji: "🚓", hy: "ոստիկանության մեքենա" },
  T: { emoji: "🚚", hy: "բեռնատար" },
  W: { emoji: "🚎", hy: "տրոլեյբուս" },
  Z: { emoji: "🚝", hy: "գնացք" },
};

const screenLearn = document.getElementById("screenLearn");
const screenQuiz = document.getElementById("screenQuiz");
const btnModeLearn = document.getElementById("btnModeLearn");
const btnModeQuiz = document.getElementById("btnModeQuiz");

const learnLetterEl = document.getElementById("learnLetter");
const learnLetterNameEl = document.getElementById("learnLetterName");
const btnPrev = document.getElementById("btnPrev");
const btnNext = document.getElementById("btnNext");
const btnSpeak = document.getElementById("btnSpeak");
const btnShuffle = document.getElementById("btnShuffle");
const btnUpper = document.getElementById("btnUpper");
const btnLower = document.getElementById("btnLower");

const quizProgressEl = document.getElementById("quizProgress");
const bestScoreEl = document.getElementById("bestScore");
const quizQuestionEl = document.getElementById("quizQuestion");
const quizPromptEl = document.getElementById("quizPrompt");
const quizOptionsEl = document.getElementById("quizOptions");
const btnQuizSpeak = document.getElementById("btnQuizSpeak");
const btnQuizNext = document.getElementById("btnQuizNext");

let learnIndex = 0;
let showUppercase = true;

let quizRound = 0;
let quizScore = 0;
let quizAnswer = "";
const QUIZ_TOTAL = 10;

function pickVoice(langStartsWith) {
  const voices = window.speechSynthesis.getVoices();
  const prefer = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(langStartsWith));
  return prefer || voices.find(v => v.lang && v.lang.toLowerCase().startsWith("en")) || voices[0] || null;
}

function speak(text, lang = "en-US", rate = 0.9) {
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = rate;
    const voice = pickVoice(lang.slice(0,2));
    if (voice) utter.voice = voice;
    window.speechSynthesis.speak(utter);
  } catch {}
}

function updateLearnUI() {
  const item = LETTERS[learnIndex];
  const char = showUppercase ? item.upper : item.lower;
  const meta = LETTER_META[item.upper] || {};
  
  learnLetterEl.textContent = char;
  learnLetterNameEl.textContent = item.hy;
  
  const picEl = document.getElementById("learnPic");
  const wordEl = document.getElementById("learnWord");
  if (picEl) picEl.textContent = meta.emoji || "";
  if (wordEl) wordEl.textContent = meta.hy || "";
}

function shuffleLetters() {
  for (let i = LETTERS.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [LETTERS[i], LETTERS[j]] = [LETTERS[j], LETTERS[i]];
  }
  learnIndex = 0;
  updateLearnUI();
}

function clampIndex(idx) {
  if (idx < 0) return 0;
  if (idx >= LETTERS.length) return LETTERS.length - 1;
  return idx;
}

function getBestScore() {
  const val = localStorage.getItem("bestScore");
  return val ? Number(val) : 0;
}
function setBestScore(score) {
  const best = getBestScore();
  if (score > best) localStorage.setItem("bestScore", String(score));
}

function startQuiz() {
  quizRound = 0;
  quizScore = 0;
  bestScoreEl.textContent = String(getBestScore());
  nextQuizQuestion();
}

function sampleUniqueLetters(count) {
  const copy = [...LETTERS];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}

function nextQuizQuestion() {
  quizRound += 1;
  btnQuizNext.disabled = true;
  quizOptionsEl.innerHTML = "";
  quizQuestionEl.textContent = "Ո՞րն է այս տառը";

  const choices = sampleUniqueLetters(4);
  const correct = choices[Math.floor(Math.random() * choices.length)];
  quizAnswer = correct.upper;
  quizPromptEl.textContent = "Լսի՛ր և ընտրիր ճիշտ տարբերակը";
  speak(correct.upper.toLowerCase(), "en-US", 0.9);

  choices
    .map(c => c.upper)
    .sort()
    .forEach(letter => {
      const btn = document.createElement("button");
      btn.className = "option";
      btn.textContent = letter;
      btn.addEventListener("click", () => handleQuizChoice(btn, letter));
      quizOptionsEl.appendChild(btn);
    });

  quizProgressEl.textContent = `${quizRound}/${QUIZ_TOTAL}`;
}

function handleQuizChoice(btn, letter) {
  const buttons = Array.from(quizOptionsEl.querySelectorAll(".option"));
  buttons.forEach(b => b.disabled = true);
  if (letter === quizAnswer) {
    btn.classList.add("correct");
    quizScore += 1;
  } else {
    btn.classList.add("wrong");
    const correctBtn = buttons.find(b => b.textContent === quizAnswer);
    if (correctBtn) correctBtn.classList.add("correct");
  }
  btnQuizNext.disabled = false;
}

function maybeFinishQuiz() {
  if (quizRound >= QUIZ_TOTAL) {
    setBestScore(quizScore);
    bestScoreEl.textContent = String(getBestScore());
    quizQuestionEl.textContent = `Պատրաստ է։ Քո միավորները՝ ${quizScore}/${QUIZ_TOTAL}`;
    quizPromptEl.textContent = "Սեղմիր «Հաջորդ»՝ նոր թեստ սկսելու համար";
    btnQuizNext.textContent = "Նոր թեստ";
    btnQuizNext.onclick = () => { btnQuizNext.textContent = "Հաջորդ"; startQuiz(); };
    btnQuizNext.disabled = false;
    return true;
  }
  return false;
}

btnModeLearn.addEventListener("click", () => {
  btnModeLearn.classList.add("active");
  btnModeQuiz.classList.remove("active");
  screenLearn.classList.remove("hidden");
  screenQuiz.classList.add("hidden");
});

btnModeQuiz.addEventListener("click", () => {
  btnModeQuiz.classList.add("active");
  btnModeLearn.classList.remove("active");
  screenLearn.classList.add("hidden");
  screenQuiz.classList.remove("hidden");
  startQuiz();
});

btnPrev.addEventListener("click", () => {
  learnIndex = clampIndex(learnIndex - 1);
  updateLearnUI();
});
btnNext.addEventListener("click", () => {
  learnIndex = clampIndex(learnIndex + 1);
  updateLearnUI();
});
btnSpeak.addEventListener("click", () => {
  const item = LETTERS[learnIndex];
  speak((showUppercase ? item.upper : item.lower).toLowerCase(), "en-US", 0.9);
});
btnShuffle.addEventListener("click", shuffleLetters);
btnUpper.addEventListener("click", () => { showUppercase = true; updateLearnUI(); });
btnLower.addEventListener("click", () => { showUppercase = false; updateLearnUI(); });

btnQuizSpeak.addEventListener("click", () => {
  speak((quizAnswer || "A").toLowerCase(), "en-US", 0.9);
});

btnQuizNext.addEventListener("click", () => {
  if (!maybeFinishQuiz()) {
    nextQuizQuestion();
  }
});

if (typeof speechSynthesis !== "undefined") {
  speechSynthesis.onvoiceschanged = () => {};
}

updateLearnUI();
if (bestScoreEl) bestScoreEl.textContent = String(getBestScore());
