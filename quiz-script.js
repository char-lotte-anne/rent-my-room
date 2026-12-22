/* ===== QUIZ STATE ===== */
let currentQuestion = 0;
const totalQuestions = 8;
const answers = {};
const quizForm = document.getElementById('quizForm');
const nextBtn = document.getElementById('nextBtn');
const prevBtn = document.getElementById('prevBtn');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const quizSection = document.getElementById('quizSection');
const resultsSection = document.getElementById('resultsSection');
const resultCard = document.getElementById('resultCard');

/* ===== INIT ===== */
nextBtn.addEventListener('click', nextQuestion);
prevBtn.addEventListener('click', prevQuestion);
updateProgress();

function updateProgress() {
    const progress = ((currentQuestion + 1) / totalQuestions) * 100;
    progressFill.style.width = progress + '%';
    progressText.textContent = `Question ${currentQuestion + 1} of ${totalQuestions}`;
    prevBtn.style.display = currentQuestion > 0 ? 'block' : 'none';
    nextBtn.textContent = currentQuestion === totalQuestions - 1 ? 'See my results' : 'Next';
}

function showQuestion(index) {
    document.querySelectorAll('.question-card').forEach(card => card.style.display = 'none');
    document.getElementById(`question-${index}`).style.display = 'block';
    updateProgress();
    document.querySelector('.quiz-section').scrollIntoView({ behavior: 'smooth' });
}

function nextQuestion(e) {
    e.preventDefault();
    const qNum = currentQuestion + 1;
    const selected = document.querySelector(`input[name="q${qNum}"]:checked`);
    if (!selected) { alert('Please pick an answer first.'); return; }
    
    answers[`q${qNum}`] = selected.value;
    if (currentQuestion === totalQuestions - 1) { showResults(); return; }
    
    currentQuestion++;
    showQuestion(currentQuestion);
}

function prevQuestion(e) {
    e.preventDefault();
    if (currentQuestion > 0) { currentQuestion--; showQuestion(currentQuestion); }
}

/* ===== SCORING ===== */
function calculateScore() {
    const scoreValues = { 'great': 2, 'good': 1, 'okay': -1, 'bad': -2 };
    let score = Object.values(answers).reduce((sum, ans) => sum + (scoreValues[ans] || 0), 0);
    const normalized = Math.max(0, Math.min(100, ((score / (totalQuestions * 2)) * 50) + 50));
    return Math.round(normalized);
}

function getResultType() {
    const score = calculateScore();
    if (score >= 80) return 'perfect';
    if (score >= 65) return 'great';
    if (score >= 50) return 'okay';
    return 'bad';
}

function getAnalysis() {
    const concerns = [], strengths = [];
    
    if (answers.q1 === 'bad') concerns.push('We usually sleep from around 10pm-1am to 9-11am, so an unpredictable schedule might be hard');
    else if (answers.q1 === 'okay') concerns.push('You stay up later than we do');
    else strengths.push('Your sleep schedule works with ours');

    if (answers.q2 !== 'great') concerns.push('We should talk about how often your partner would be over');
    else strengths.push('You wouldn\'t have a partner staying over');

    if (answers.q3 === 'bad' || answers.q3 === 'okay') concerns.push('You have people over more than we do');
    else strengths.push('You have people over about as much as we do');

    if (answers.q4 === 'okay' || answers.q4 === 'bad') concerns.push('We do dishes every day');
    else strengths.push('You keep up with your dishes');

    if (answers.q5 === 'okay' || answers.q5 === 'bad') concerns.push('We rotate chores every week and need everyone to do theirs');
    else strengths.push('You do your chores');

    if (answers.q6 !== 'great' && answers.q6 !== 'good') concerns.push('We like to talk about problems directly');
    else strengths.push('You talk about problems when they come up');

    if (answers.q7 !== 'great') concerns.push('Rent has to be paid on time');
    else strengths.push('You pay rent on time');

    if (answers.q8 === 'bad') concerns.push('You can\'t smoke in the apartment');
    else strengths.push('You\'re fine with no smoking in the apartment');

    return { strengths, concerns };
}

/* ===== RESULTS ===== */
function showResults() {
    const score = calculateScore();
    const resultType = getResultType();
    const { strengths, concerns } = getAnalysis();
    
    // Randomly select from 3 image variants for each result type
    const randomVariant = Math.floor(Math.random() * 3) + 1; // 1, 2, or 3
    const variantSuffix = randomVariant === 1 ? '' : `-${randomVariant}`; // First one has no suffix
    
    let imageSrc = `images/quiz-images/bad-quiz-result${variantSuffix}.jpg`;
    if (resultType === 'perfect' || resultType === 'great') {
        imageSrc = `images/quiz-images/good-quiz-result${variantSuffix}.jpg`;
    } else if (resultType === 'okay') {
        imageSrc = `images/quiz-images/okay-quiz-result${variantSuffix}.jpg`;
    }

    // Clear result card
    resultCard.innerHTML = '';

    // Create image element
    const img = document.createElement('img');
    img.src = imageSrc;
    img.alt = 'Quiz result';
    img.className = `result-badge ${resultType}`;
    console.log('Creating image with src:', imageSrc);
    img.onerror = function() { console.error('Image failed to load:', imageSrc); };
    img.onload = function() { console.log('Image loaded successfully:', imageSrc); };
    resultCard.appendChild(img);

    // Create title and description
    let titleText = '', descText = '';
    if (resultType === 'perfect') {
        titleText = 'We\'d Be Great Roommates';
        descText = 'Your answers are almost the same as mine. Please DM me.';
    } else if (resultType === 'great') {
        titleText = 'We\'d Probably Get Along';
        descText = 'You live a lot like we do, with a few small differences. DM me and we can talk.';
    } else if (resultType === 'okay') {
        titleText = 'It Could Work';
        descText = 'We do some things differently, but I\'m open to talking about it.';
    } else {
        titleText = 'Probably Not a Good Fit';
        descText = 'Thanks for taking the quiz. We live pretty differently and I want everyone to be happy here. Good luck with your search.';
    }

    const title = document.createElement('h2');
    title.className = 'result-title';
    title.textContent = titleText;
    resultCard.appendChild(title);

    const desc = document.createElement('p');
    desc.className = 'result-description';
    desc.textContent = descText;
    resultCard.appendChild(desc);

    // Score
    const scoreLabel = document.createElement('div');
    scoreLabel.className = 'result-score-label';
    scoreLabel.textContent = 'Your score';
    resultCard.appendChild(scoreLabel);

    const scoreValue = document.createElement('div');
    scoreValue.className = 'result-score';
    scoreValue.textContent = score + '%';
    resultCard.appendChild(scoreValue);

    // Details
    if (strengths.length > 0 || concerns.length > 0) {
        const details = document.createElement('div');
        details.className = 'result-details';

        if (strengths.length > 0) {
            const strengthsHeader = document.createElement('h3');
            strengthsHeader.textContent = 'What matches:';
            details.appendChild(strengthsHeader);

            const strengthsList = document.createElement('ul');
            strengths.forEach(s => {
                const li = document.createElement('li');
                li.textContent = s;
                strengthsList.appendChild(li);
            });
            details.appendChild(strengthsList);
        }

        if (concerns.length > 0) {
            const concernsHeader = document.createElement('h3');
            concernsHeader.textContent = 'What we should talk about:';
            details.appendChild(concernsHeader);

            const concernsList = document.createElement('ul');
            const topConcerns = concerns.slice(0, 3);
            topConcerns.forEach(c => {
                const li = document.createElement('li');
                li.className = 'concern';
                li.textContent = c;
                concernsList.appendChild(li);
            });
            details.appendChild(concernsList);
        }

        resultCard.appendChild(details);
    }

    // Share section
    const shareDiv = document.createElement('div');
    shareDiv.style.marginTop = '40px';
    shareDiv.style.paddingTop = '30px';
    shareDiv.style.borderTop = '2px solid var(--border-color)';

    const shareTitle = document.createElement('h3');
    shareTitle.style.fontSize = '1.1rem';
    shareTitle.style.marginBottom = '20px';
    shareTitle.style.color = 'var(--text-dark)';
    shareTitle.textContent = 'Send me your results';
    shareDiv.appendChild(shareTitle);

    const buttonContainer = document.createElement('div');
    buttonContainer.style.display = 'flex';
    buttonContainer.style.gap = '15px';
    buttonContainer.style.justifyContent = 'center';
    buttonContainer.style.flexWrap = 'wrap';

    const dmLink = document.createElement('a');
    dmLink.href = 'https://instagram.com/char.lotte.anne';
    dmLink.target = '_blank';
    dmLink.className = 'cta-button cta-secondary';
    dmLink.style.background = '#E1306C';
    dmLink.style.borderColor = '#E1306C';
    dmLink.style.color = 'white';
    dmLink.textContent = 'DM me on Instagram';

    buttonContainer.appendChild(dmLink);
    shareDiv.appendChild(buttonContainer);

    const shareNote = document.createElement('p');
    shareNote.style.fontSize = '0.85rem';
    shareNote.style.color = 'var(--text-light)';
    shareNote.style.marginTop = '12px';
    shareNote.style.textAlign = 'center';
    shareNote.textContent = 'Tell me your score when you reach out.';
    shareDiv.appendChild(shareNote);

    resultCard.appendChild(shareDiv);

    // Back button
    const backDiv = document.createElement('div');
    backDiv.style.marginTop = '30px';

    const backLink = document.createElement('a');
    backLink.href = 'index.html';
    backLink.className = 'cta-button';
    backLink.style.backgroundColor = 'var(--bg-light)';
    backLink.style.color = 'var(--primary)';
    backLink.style.border = '2px solid var(--primary)';
    backLink.style.display = 'inline-block';
    backLink.textContent = 'Back to the main page';

    backDiv.appendChild(backLink);
    resultCard.appendChild(backDiv);

    quizSection.style.display = 'none';
    resultsSection.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

showQuestion(0);

//public