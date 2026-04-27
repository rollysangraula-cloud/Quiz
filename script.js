let questions = [];
let currentQuestion = 0;
let score = 0;
let timer;
let timeLeft = 10;

const correctSound = new Audio("sounds/correct.mp3");
const wrongSound = new Audio("sounds/wrong.mp3");

function decode(html) {
  const el = document.createElement("textarea");
  el.innerHTML = html;
  return el.value;
}

async function startQuiz() {
  currentQuestion = 0;
  score = 0;

  document.getElementById("startScreen").classList.add("hide");
  document.getElementById("quizScreen").classList.remove("hide");

  const category = document.getElementById("category").value;
  const difficulty = document.getElementById("difficulty").value;

  const res = await fetch(
    `https://opentdb.com/api.php?amount=5&category=${category}&difficulty=${difficulty}&type=multiple`
  );

  const data = await res.json();

  questions = data.results.map(q => {
    let answers = [...q.incorrect_answers];
    let correctIndex = Math.floor(Math.random() * 4);
    answers.splice(correctIndex, 0, q.correct_answer);

    return {
      question: decode(q.question),
      answers: answers.map(a => decode(a)),
      correct: correctIndex
    };
  });

  loadQuestion();
}

function startTimer() {
  timeLeft = 10;
  timer = setInterval(() => {
    timeLeft--;
    document.getElementById("timer").textContent = `⏱ ${timeLeft}s`;

    if (timeLeft <= 0) {
      clearInterval(timer);
      nextQuestion();
    }
  }, 1000);
}

function loadQuestion() {
  clearInterval(timer);
  startTimer();

  const q = questions[currentQuestion];

  document.getElementById("question").innerHTML = q.question;
  document.getElementById("answers").innerHTML = "";

  document.getElementById("progress").textContent =
    `${currentQuestion + 1}/${questions.length}`;

  document.getElementById("progressFill").style.width =
    ((currentQuestion + 1) / questions.length) * 100 + "%";

  q.answers.forEach((ans, i) => {
    let btn = document.createElement("button");
    btn.innerHTML = ans;
    btn.onclick = () => selectAnswer(i, btn);
    document.getElementById("answers").appendChild(btn);
  });

  document.getElementById("nextBtn").disabled = true;
}

function selectAnswer(i, btn) {
  clearInterval(timer);

  const correctIndex = questions[currentQuestion].correct;

  if (i === correctIndex) {
    btn.classList.add("correct");
    score++;
    correctSound.play().catch(() => {});
  } else {
    btn.classList.add("wrong");
    wrongSound.play().catch(() => {});
  }

  Array.from(document.getElementById("answers").children).forEach((b, index) => {
    if (index === correctIndex) b.classList.add("correct");
    b.disabled = true;
  });

  document.getElementById("nextBtn").disabled = false;
}

function nextQuestion() {
  currentQuestion++;

  if (currentQuestion < questions.length) {
    loadQuestion();
  } else {
    showResult();
  }
}

document.getElementById("nextBtn").onclick = nextQuestion;

function showResult() {
  document.getElementById("quizScreen").classList.add("hide");
  document.getElementById("resultScreen").classList.remove("hide");

  document.getElementById("score").textContent =
    `${score}/${questions.length}`;

  let highScore = localStorage.getItem("highScore") || 0;

  if (score > highScore) {
    localStorage.setItem("highScore", score);
    highScore = score;
  }

  document.getElementById("highScore").textContent = highScore;
}