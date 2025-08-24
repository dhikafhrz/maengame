const choices = ['gunting', 'batu', 'kertas'];
const emoji = { gunting: '✌️', batu: '✊', kertas: '🖐️' };
let playerScore = 0;
let computerScore = 0;

const playerScoreSpan = document.getElementById('playerScore');
const computerScoreSpan = document.getElementById('computerScore');
const resultDiv = document.getElementById('result');
const choiceButtons = document.querySelectorAll('.choice');
const resetBtn = document.getElementById('resetBtn');

choiceButtons.forEach(btn => {
    btn.addEventListener('click', function() {
        choiceButtons.forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        play(btn.dataset.choice);
    });
});

resetBtn.addEventListener('click', function() {
    playerScore = 0;
    computerScore = 0;
    updateScore();
    resultDiv.textContent = '';
    choiceButtons.forEach(b => b.classList.remove('selected'));
});

function play(playerChoice) {
    const computerChoice = choices[Math.floor(Math.random() * 3)];
    let resultText = `Kamu: ${emoji[playerChoice]} &nbsp; Komputer: ${emoji[computerChoice]}<br>`;
    if (playerChoice === computerChoice) {
        resultText += "<span style='color:#1976d2'>Seri!</span>";
    } else if (
        (playerChoice === 'gunting' && computerChoice === 'kertas') ||
        (playerChoice === 'batu' && computerChoice === 'gunting') ||
        (playerChoice === 'kertas' && computerChoice === 'batu')
    ) {
        resultText += "<span style='color:#388e3c'>Kamu Menang!</span>";
        playerScore++;
    } else {
        resultText += "<span style='color:#d81b60'>Komputer Menang!</span>";
        computerScore++;
    }
    resultDiv.innerHTML = resultText;
    updateScore();
}

function updateScore() {
    playerScoreSpan.textContent = playerScore;
    computerScoreSpan.textContent = computerScore;
}