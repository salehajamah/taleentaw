// انتظر حتى يتم تحميل كل محتوى الصفحة
document.addEventListener('DOMContentLoaded', () => {

    // --- تعليق: تحديث التاريخ تلقائياً ---
    const dateDisplay = document.getElementById('date-display');
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    dateDisplay.textContent = today.toLocaleDateString('ar-SA', options);

    // --- تعليق: منطق التبديل بين الوضع الفاتح والداكن ---
    const themeToggle = document.getElementById('theme-toggle');
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggle.checked = true;
    }
    themeToggle.addEventListener('change', () => {
        document.body.classList.toggle('dark-mode');
        if (document.body.classList.contains('dark-mode')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.removeItem('theme');
        }
    });

    // --- تعليق: منطق التنقل بين الدروس ---
    const lessonNav = document.getElementById('lesson-nav');
    const lessonContents = document.querySelectorAll('.lesson-content');
    const navButtons = lessonNav.querySelectorAll('.btn');
    lessonNav.addEventListener('click', (e) => {
        if (e.target.tagName === 'BUTTON') {
            const targetId = e.target.getAttribute('data-target');
            const targetContent = document.getElementById(targetId);
            lessonContents.forEach(content => content.classList.remove('active'));
            navButtons.forEach(btn => btn.classList.remove('active'));
            if (targetContent) {
                targetContent.classList.add('active');
                e.target.classList.add('active');
            }
        }
    });

    // --- تعليق: منطق بطاقات المراجعة ---
    const flashcards = document.querySelectorAll('.flashcard');
    flashcards.forEach(card => {
        card.addEventListener('click', () => {
            card.classList.toggle('is-flipped');
        });
    });

    // --- تعليق: منطق الاختبار (Quiz) ---
    const quizContainer = document.getElementById('quiz-container');
    const startQuizBtn = document.getElementById('start-quiz-btn');

    // عناصر النافذة المنبثقة
    const modal = document.getElementById('result-modal');
    const modalIcon = document.getElementById('modal-icon');
    const modalMessage = document.getElementById('modal-message');
    const modalScoreEl = document.getElementById('modal-score');
    const closeButton = modal.querySelector('.close-button');

    // بنك الأسئلة المعتمد (12 سؤال)
    const questionBank = [
        // الدرس الأول: الإيمان (4 أسئلة)
        { type: 'mcq', question: 'ما هو تعريف الإيمان؟', options: ['القول باللسان فقط', 'اعتقاد وقول وعمل', 'العمل بالجوارح فقط'], answer: 'اعتقاد وقول وعمل' },
        { type: 'tf', question: 'الإيمان يزيد بالطاعة وينقص بالمعصية.', answer: true },
        { type: 'mcq', question: 'عدد أركان الإيمان هو:', options: ['خمسة', 'ستة', 'سبعة'], answer: 'ستة' },
        { type: 'tf', question: 'إنكار ركن واحد من أركان الإيمان يخرج من الإسلام.', answer: true },
        // الدرس الثاني: شُعَب الإيمان (4 أسئلة)
        { type: 'mcq', question: 'خصال الإيمان تسمى:', options: ['شُعَب الإيمان', 'أصول الإيمان', 'فروع الدين'], answer: 'شُعَب الإيمان' },
        { type: 'mcq', question: 'شعب الإيمان تكون:', options: ['اعتقادية فقط', 'قولية وعملية فقط', 'اعتقادية وقولية وعملية'], answer: 'اعتقادية وقولية وعملية' },
        { type: 'tf', question: 'الحياء من شعب الإيمان.', answer: true },
        { type: 'fib', question: 'شعب القلب هي من الشعب الـ...', answer: 'اعتقادية' },
        // الدرس الثالث: نواقض الإيمان ومنقصاته (4 أسئلة)
        { type: 'mcq', question: 'ما الذي يبطل الإيمان ويخرج من الإسلام؟', options: ['منقصات الإيمان', 'نواقض الإيمان', 'الشرك الأصغر'], answer: 'نواقض الإيمان' },
        { type: 'tf', question: 'الشرك الأصغر من منقصات الإيمان وليس من نواقضه.', answer: true },
        { type: 'mcq', question: 'أي من التالي يعتبر من نواقض الإيمان؟', options: ['الشرك الأكبر', 'البدع', 'الرياء'], answer: 'الشرك الأكبر' },
        { type: 'fib', question: 'الرياء يعتبر من... الإيمان.', answer: 'منقصات' }
    ];

    let currentQuizQuestions = [];

    startQuizBtn.addEventListener('click', startQuiz);

    function startQuiz() {
        currentQuizQuestions = questionBank;
        quizContainer.innerHTML = '';
        currentQuizQuestions.forEach((q, index) => {
            const questionBlock = document.createElement('div');
            questionBlock.classList.add('question-block');
            questionBlock.id = `question-${index}`;
            let questionHTML = `<p><strong>السؤال ${index + 1}:</strong> ${q.question}</p>`;
            if (q.type === 'mcq') {
                questionHTML += `<div class="options">`;
                q.options.forEach(option => {
                    questionHTML += `<label><input type="radio" name="q${index}" value="${option}"> ${option}</label>`;
                });
                questionHTML += `</div>`;
            } else if (q.type === 'tf') {
                questionHTML += `<div class="options"><label><input type="radio" name="q${index}" value="true"> صح</label><label><input type="radio" name="q${index}" value="false"> خطأ</label></div>`;
            } else if (q.type === 'fib') {
                questionHTML += `<input type="text" class="fill-in-the-blank-input" name="q${index}" placeholder="أكمل الفراغ">`;
            }
            questionBlock.innerHTML = questionHTML;
            quizContainer.appendChild(questionBlock);
        });
        const submitBtn = document.createElement('button');
        submitBtn.textContent = 'عرض النتيجة';
        submitBtn.classList.add('btn');
        submitBtn.addEventListener('click', showResult);
        quizContainer.appendChild(submitBtn);
    }

    function showResult() {
        let score = 0;
        const inputs = quizContainer.querySelectorAll('input');
        inputs.forEach(input => input.disabled = true); // تعطيل جميع حقول الإدخال

        currentQuizQuestions.forEach((q, index) => {
            const questionBlock = document.getElementById(`question-${index}`);
            let userAnswer;
            if (q.type === 'mcq' || q.type === 'tf') {
                const checkedOption = quizContainer.querySelector(`input[name="q${index}"]:checked`);
                userAnswer = checkedOption ? checkedOption.value : '';
            } else if (q.type === 'fib') {
                const inputField = quizContainer.querySelector(`input[name="q${index}"]`);
                userAnswer = inputField ? inputField.value.trim() : '';
            }
            let isCorrect = false;
            if (q.type === 'tf') {
                isCorrect = (String(q.answer) === userAnswer);
            } else {
                isCorrect = (q.answer.toLowerCase() === userAnswer.toLowerCase());
            }
            if (isCorrect) {
                score++;
                questionBlock.classList.add('correct');
            } else {
                questionBlock.classList.add('incorrect');
                let correctAnswerText = q.answer;
                if (q.type === 'tf') {
                    correctAnswerText = q.answer ? 'صح' : 'خطأ';
                }
                const correctAnswerP = document.createElement('p');
                correctAnswerP.style.marginTop = '10px';
                correctAnswerP.style.fontWeight = 'bold';
                correctAnswerP.innerHTML = `الإجابة الصحيحة: <span style="color: var(--success-color)">${correctAnswerText}</span>`;
                questionBlock.appendChild(correctAnswerP);
            }
        });

        // إزالة زر "عرض النتيجة"
        this.remove();

        // منطق النافذة المنبثقة
        let icon, message;
        if (score >= 10) {
            icon = '🏆';
            message = 'ممتاز! إجاباتك رائعة وتدل على فهم عميق. استمري بهذا التفوق!';
        } else if (score >= 7) {
            icon = '👍';
            message = 'عمل رائع! لديكِ أساس متين ومعرفة جيدة جداً بالدروس. بالقليل من المراجعة ستصلين للعلامة الكاملة.';
        } else {
            icon = '📚';
            message = 'لا بأس، كل خطأ هو فرصة للتعلم. راجعي الدروس مرة أخرى وحاولي مجدداً. أنتِ قادرة على تحقيق الأفضل!';
        }

        modalIcon.textContent = icon;
        modalMessage.textContent = message;
        modalScoreEl.textContent = `نتيجتك: ${score} من ${currentQuizQuestions.length}`;
        modal.classList.add('active');
    }

    function closeModal() {
        modal.classList.remove('active');
        // إعادة الاختبار
        quizContainer.innerHTML = '';
        quizContainer.appendChild(startQuizBtn);
    }

    closeButton.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    // --- تعليق: زر المشاركة عبر واتساب ---
    const shareBtn = document.getElementById('whatsapp-share-btn');
    shareBtn.addEventListener('click', () => {
        const message = "اكتشف هذا التطبيق التعليمي المفيد عن الإيمان:";
        const url = window.location.href;
        const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message + ' ' + url)}`;
        window.open(whatsappUrl, '_blank');
    });
});