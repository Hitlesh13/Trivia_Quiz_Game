// ---------- GAME STATE ----------
let players = ["", ""];
let scores = [0, 0];
let difficulties = ["easy", "medium", "hard"];
let difficultyIndex = 0;

let questions = [];
let questionIndex = 0;
let currentPlayer = 0;

let selectedCategory = "";
let selectedAnswer = "";

let categories = [];
let usedCategories = [];
let roundNumber = 1;

// ---------- FETCH CATEGORIES ----------
function fetchCategories() {
  categories = [];
  fetch("https://the-trivia-api.com/v2/categories")
    .then(response => response.json())
    .then(data => {
      for (let key in data) {
        if (!usedCategories.includes(key)) {
          categories.push(key);
        }
      }
      renderCategories();
    });
}

// ---------- RENDER CATEGORIES ----------
function renderCategories() {
  const container = document.getElementById("categories");
  container.innerHTML = "";

  for (let i = 0; i < categories.length; i++) {
    let box = document.createElement("div");
    box.className = "category";
    box.innerText = categories[i];

    box.addEventListener("click", function () {
      let allBoxes = document.getElementsByClassName("category");
      for (let j = 0; j < allBoxes.length; j++) {
        allBoxes[j].classList.remove("selected");
      }
      box.classList.add("selected");
      selectedCategory = categories[i];
    });

    container.appendChild(box);
  }
}

// ---------- SCREEN NAVIGATION ----------
function goToCategoryScreen() {
  let p1 = document.getElementById("p1").value.trim();
  let p2 = document.getElementById("p2").value.trim();

  if (p1 == "" || p2 == "") {
    alert("Enter both player names");
    return;
  }

  if (p1 == p2) {
    alert("Player names must be unique");
    return;
  }

  players[0] = p1;
  players[1] = p2;

  document.getElementById("startScreen").classList.add("hide");
  document.getElementById("categoryScreen").classList.remove("hide");

  fetchCategories();
  updateRoundNumber();
}

// ---------- START GAME ----------
function startGame() {
  if (!selectedCategory) {
    alert("Select a category");
    return;
  }

  usedCategories.push(selectedCategory);

  document.getElementById("categoryScreen").classList.add("hide");
  document.getElementById("quizScreen").classList.remove("hide");

  difficultyIndex = 0;
  questionIndex = 0;
  currentPlayer = 0;

  loadQuestionsForLevel();
  updateScoreBoard();
  updateRoundNumber();
}

// ---------- SHUFFLE ARRAY HELPER ----------
function shuffleArray(arr) {
  let temp;
  for (let i = arr.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }
}

// ---------- HTML DECODE HELPER ----------
function decodeHTML(str) {
  let txt = document.createElement("textarea");
  txt.innerHTML = str;
  return txt.value;
}

// ---------- LOAD QUESTIONS FOR CURRENT DIFFICULTY ----------
function loadQuestionsForLevel() {
  selectedAnswer = "";
  questionIndex = 0;
  currentPlayer = 0;

  let difficulty = difficulties[difficultyIndex];
  let url =
    "https://the-trivia-api.com/v2/questions?limit=2" +
    "&categories=" + selectedCategory +
    "&difficulties=" + difficulty +
    "&types=text_choice";

  fetch(url)
    .then(response => response.json())
    .then(data => {
      questions = data;
      showQuestion();
      updateScoreBoard();
    });
}

// ---------- SHOW CURRENT QUESTION ----------
function showQuestion() {
  let q = questions[questionIndex];
  selectedAnswer = "";

  document.getElementById("roundNumberDisplay").innerText = "Round: " + roundNumber;
  document.getElementById("categoryDisplay").innerText = "Category: " + selectedCategory;
  document.getElementById("difficultyDisplay").innerText = "Difficulty: " + difficulties[difficultyIndex];
  document.getElementById("playerTurn").innerHTML =
    "Turn: <span class='playerTurnHighlight'>" +
    players[currentPlayer] +
    "</span>";

  document.getElementById("question").innerHTML = decodeHTML(q.question.text);

  let options = q.incorrectAnswers.concat([q.correctAnswer]);
  shuffleArray(options);

  let optionsContainer = document.getElementById("options");
  optionsContainer.innerHTML = "";

  for (let i = 0; i < options.length; i++) {
    let opt = document.createElement("div");
    opt.className = "option";
    opt.innerText = decodeHTML(options[i]);

    opt.addEventListener("click", function () {
      let allOpts = document.getElementsByClassName("option");
      for (let j = 0; j < allOpts.length; j++) {
        allOpts[j].classList.remove("selected");
        allOpts[j].classList.remove("correct");
        allOpts[j].classList.remove("wrong");
      }
      opt.classList.add("selected");
      selectedAnswer = options[i];
    });

    optionsContainer.appendChild(opt);
  }

  // Disable Next button initially
  document.getElementById("nextBtn").disabled = true;
}

// ---------- SELECT ANSWER AND ENABLE NEXT BUTTON ----------
function selectOption(el, answer) {
}

// ---------- NEXT QUESTION BUTTON LOGIC ----------
function nextQuestion() {
  let q = questions[questionIndex];

  if (selectedAnswer == "") {
    alert("Please select an answer before moving next.");
    return;
  }

  // Check answer correctness and update score
  if (selectedAnswer == q.correctAnswer) {
    let points = 0;

    if (difficulties[difficultyIndex] == "easy") {
      points = 10;
    } 
    else if (difficulties[difficultyIndex] == "medium") {
      points = 15;
    } 
    else if (difficulties[difficultyIndex] == "hard") {
      points = 20;
    }

    scores[currentPlayer] += points;
  }

  questionIndex++;
  currentPlayer++;

  if (questionIndex < 2) {
    showQuestion();
    updateScoreBoard();
    document.getElementById("nextBtn").disabled = true;
    return;
  }

  difficultyIndex++;

  if (difficultyIndex >= difficulties.length) {
    showRoundSummary();
  } else {
    loadQuestionsForLevel();
  }
}

// ---------- UPDATE SCOREBOARD ----------
function updateScoreBoard() {
  document.getElementById("scoreBoard").innerText =
    players[0] + ": " + scores[0] + " And " +
    players[1] + ": " + scores[1];
}

// ---------- ROUND SUMMARY SCREEN ----------
function showRoundSummary() {
  document.getElementById("quizScreen").classList.add("hide");
  document.getElementById("roundSummaryScreen").classList.remove("hide");

  document.getElementById("roundScore").innerText =
    players[0] + ": " + scores[0] + "\n" +
    players[1] + ": " + scores[1];

  if (usedCategories.length == categories.length) {
    document.getElementById("nextRoundBtn").disabled = true;
  } else {
    document.getElementById("nextRoundBtn").disabled = false;
  }
}

// ---------- NEXT ROUND BUTTON ----------
function nextRound() {
  roundNumber++;
  selectedCategory = "";

  document.getElementById("roundSummaryScreen").classList.add("hide");
  document.getElementById("categoryScreen").classList.remove("hide");

  fetchCategories();
  updateRoundNumber();
}

// ---------- END GAME BUTTON ----------
function endGame() {
  document.getElementById("roundSummaryScreen").classList.add("hide");
  document.getElementById("finalResultScreen").classList.remove("hide");

  let winnerText = "Draw";
  if (scores[0] > scores[1]) {
    winnerText = players[0] + " Wins!";
  } else if (scores[1] > scores[0]) {
    winnerText = players[1] + " Wins!";
  }

  document.getElementById("finalResultText").innerText =
    players[0] + ": " + scores[0] + "\n" +
    players[1] + ": " + scores[1] + "\n\n" +
    winnerText;
}

// ---------- RESTART GAME ----------
function restartGame() {
  location.reload();
}

// ---------- HELPER TO UPDATE ROUND NUMBER DISPLAY ----------
function updateRoundNumber() {
  let roundDisplay = document.getElementById("roundNumberDisplay");
  if (roundDisplay) {
    roundDisplay.innerText = "Round: " + roundNumber;
  }
}

// ---------- ENABLE NEXT BUTTON ONLY AFTER ANSWER SELECTION ----------
document.getElementById("options").addEventListener("click", function (e) {
  if (e.target && e.target.classList.contains("option")) {
    document.getElementById("nextBtn").disabled = false;
  }
});
