document.addEventListener('DOMContentLoaded', function () {
    // Элементы
    const timerElement = document.getElementById('timer');
    const achievementTitle = document.getElementById('achievementTitle');
    const achievementDesc = document.getElementById('achievementDesc');
    const achievementsList = document.getElementById('achievementsList');
    const slippedBtn = document.getElementById('slippedBtn');
    const reasonsBtn = document.getElementById('reasonsBtn');
    const setupModal = document.getElementById('setupModal');
    const slippedModal = document.getElementById('slippedModal');
    const reasonsModal = document.getElementById('reasonsModal');
    const reasonText = document.getElementById('reasonText');
    const saveReasonBtn = document.getElementById('saveReasonBtn');
    const cancelBtn = document.getElementById('cancelBtn');
    const closeReasonsBtn = document.getElementById('closeReasonsBtn');
    const reasonsList = document.getElementById('reasonsList');

    // Элементы настройки даты
    const currentDateEl = document.getElementById('currentDate');
    const currentTimeEl = document.getElementById('currentTime');
    const startNowBtn = document.getElementById('startNowBtn');
    const startCustomBtn = document.getElementById('startCustomBtn');

    // Кнопки управления датой/временем
    const prevDayBtn = document.getElementById('prevDayBtn');
    const nextDayBtn = document.getElementById('nextDayBtn');
    const prevHourBtn = document.getElementById('prevHourBtn');
    const nextHourBtn = document.getElementById('nextHourBtn');
    const prevMinuteBtn = document.getElementById('prevMinuteBtn');
    const nextMinuteBtn = document.getElementById('nextMinuteBtn');

    // Начальная дата
    let targetDate = new Date(2026, 0, 11, 20, 0, 0);
    let setupDate = new Date(); // Дата для настройки

    // Загружаем сохраненную дату из LocalStorage
    const savedDate = localStorage.getItem('soberStartDate');
    if (savedDate) {
        targetDate = new Date(savedDate);
        // Скрываем модалку настройки, если дата уже есть
        setupModal.style.display = 'none';
    } else {
        // Показываем модалку настройки, если нет сохраненной даты
        setupModal.style.display = 'flex';
        setupDate = new Date(); // Устанавливаем текущую дату
        updateSetupDateTime();
    }

    // Загружаем причины срывов
    let slipReasons = JSON.parse(localStorage.getItem('slipReasons')) || [];

    // Показываем кнопку "Причины срыва", если есть сохраненные причины
    if (slipReasons.length > 0) {
        reasonsBtn.style.display = 'block';
    }

    // Достижения
    const achievements = [
        { days: 0, title: "🍾 Начало положено", desc: "Посмотрим, сколько продержишься))" },
        { days: 1, title: "🎯 Первый день", desc: "Самое сложное уже позади... или нет?" },
        { days: 3, title: "💪 Три дня", desc: "Три дня без бутылки - ты уже молодец!" },
        { days: 7, title: "⭐ Неделя трезвости", desc: "Целая неделя! Печень благодарит тебя." },
        { days: 10, title: "🔟 Десяточка", desc: "10 дней без похмелья. Утро стало добрее!" },
        { days: 14, title: "📈 Две недели", desc: "Твой кошелек стал толще, а голова - светлее!" },
        { days: 21, title: "📊 Привычка", desc: "21 день - срок формирования привычки. Ты на верном пути!" },
        { days: 30, title: "🏆 Месяц без бухла", desc: "Целый месяц! Теперь ты можешь купить на сэкономленные деньги что-то приятное!" },
        { days: 60, title: "🚀 Два месяца", desc: "60 дней трезвости! Ты уже не помнишь вкус дешевого пива!" },
        { days: 90, title: "👑 Квартал победителя", desc: "90 дней! Тебя можно позвать в рекламу минералки!" },
        { days: 180, title: "💎 Полгода силы", desc: "180 дней без алкоголя! Теперь ты официально круче 80% знакомых!" },
        { days: 365, title: "🏅 Год без бутылки", desc: "ГОД! Ты сэкономил кучу денег и обрел суперсилу - трезвое мышление!" }
    ];

    let currentDays = 0;
    let highestAchievement = 0;

    // Функция для обновления даты/времени в настройках
    function updateSetupDateTime() {
        const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        const timeFormatter = new Intl.DateTimeFormat('ru-RU', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
        });

        currentDateEl.textContent = dateFormatter.format(setupDate);
        currentTimeEl.textContent = timeFormatter.format(setupDate);
    }

    // Функция для обновления достижений
    function updateAchievements(days) {
        currentDays = days;

        let currentAchievement = achievements[0];
        for (let i = achievements.length - 1; i >= 0; i--) {
            if (days >= achievements[i].days) {
                currentAchievement = achievements[i];
                if (achievements[i].days > highestAchievement) {
                    highestAchievement = achievements[i].days;
                    achievementTitle.style.animation = 'none';
                    setTimeout(() => {
                        achievementTitle.style.animation = 'glow 0.5s ease-in-out';
                    }, 10);
                }
                break;
            }
        }

        achievementTitle.textContent = currentAchievement.title;
        achievementDesc.textContent = currentAchievement.desc;

        achievementsList.innerHTML = '';
        achievements.forEach(achievement => {
            const achievementItem = document.createElement('div');
            achievementItem.className = `achievement-item ${days >= achievement.days ? 'unlocked' : 'locked'}`;

            const achievementName = document.createElement('div');
            achievementName.className = 'achievement-name';
            achievementName.textContent = achievement.title;

            const achievementDays = document.createElement('div');
            achievementDays.className = 'achievement-days';
            achievementDays.textContent = `${achievement.days} дней`;

            achievementItem.appendChild(achievementName);
            achievementItem.appendChild(achievementDays);
            achievementsList.appendChild(achievementItem);
        });
    }

    // Функция для обновления таймера
    function updateTimer() {
        const now = new Date();
        const timeDiff = now - targetDate;

        if (timeDiff < 0) {
            timerElement.textContent = "Дата еще не наступила";
            updateAchievements(0);
            return;
        }

        const minutes = Math.floor(timeDiff / (1000 * 60));
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        const remainingHours = hours % 24;
        const remainingMinutes = minutes % 60;

        const timerText = `${days}д ${remainingHours}ч ${remainingMinutes}м`;
        timerElement.textContent = timerText;

        updateAchievements(days);
    }

    // Функция для установки даты начала
    function setStartDate(date) {
        targetDate = date;
        localStorage.setItem('soberStartDate', targetDate.toISOString());
        setupModal.style.display = 'none';
        updateTimer();
    }

    // Функция для сброса таймера (при срыве)
    function resetTimer() {
        targetDate = new Date(); // Устанавливаем текущую дату
        localStorage.setItem('soberStartDate', targetDate.toISOString());
        updateTimer();
    }

    // Функция для сохранения причины срыва
    function saveSlipReason() {
        const reason = reasonText.value.trim();
        if (!reason) {
            alert('Ну и че случилось, рассказывай');
            return;
        }

        const slipReason = {
            id: Date.now(),
            date: new Date().toLocaleString('ru-RU'),
            text: reason
        };

        slipReasons.push(slipReason);
        localStorage.setItem('slipReasons', JSON.stringify(slipReasons));

        // Сбрасываем таймер
        resetTimer();

        // Скрываем модальное окно
        slippedModal.style.display = 'none';
        reasonText.value = '';

        // Показываем кнопку "Причины срыва"
        reasonsBtn.style.display = 'block';
    }

    // Функция для отображения причин срывов
    function showSlipReasons() {
        reasonsList.innerHTML = '';

        if (slipReasons.length === 0) {
            reasonsList.innerHTML = '<div class="no-reasons">Пока нет записей о срывах</div>';
            return;
        }

        // Сортируем по дате (сначала новые)
        slipReasons.sort((a, b) => b.id - a.id);

        slipReasons.forEach(reason => {
            const reasonItem = document.createElement('div');
            reasonItem.className = 'reason-item';

            const reasonDate = document.createElement('div');
            reasonDate.className = 'reason-date';
            reasonDate.textContent = reason.date;

            const reasonText = document.createElement('div');
            reasonText.className = 'reason-text';
            reasonText.textContent = reason.text;

            reasonItem.appendChild(reasonDate);
            reasonItem.appendChild(reasonText);
            reasonsList.appendChild(reasonItem);
        });

        reasonsModal.style.display = 'flex';
    }

    // Инициализация (если дата уже есть)
    if (savedDate) {
        updateTimer();
    }

    // Обновляем таймер каждую минуту
    setInterval(updateTimer, 60000);

    // События для кнопок управления датой/временем
    prevDayBtn.addEventListener('click', () => {
        setupDate.setDate(setupDate.getDate() - 1);
        updateSetupDateTime();
    });

    nextDayBtn.addEventListener('click', () => {
        setupDate.setDate(setupDate.getDate() + 1);
        updateSetupDateTime();
    });

    prevHourBtn.addEventListener('click', () => {
        setupDate.setHours(setupDate.getHours() - 1);
        updateSetupDateTime();
    });

    nextHourBtn.addEventListener('click', () => {
        setupDate.setHours(setupDate.getHours() + 1);
        updateSetupDateTime();
    });

    prevMinuteBtn.addEventListener('click', () => {
        setupDate.setMinutes(setupDate.getMinutes() - 1);
        updateSetupDateTime();
    });

    nextMinuteBtn.addEventListener('click', () => {
        setupDate.setMinutes(setupDate.getMinutes() + 1);
        updateSetupDateTime();
    });

    // Кнопка "С этого момента"
    startNowBtn.addEventListener('click', () => {
        setStartDate(new Date()); // Устанавливаем текущую дату и время
    });

    // Кнопка "Начать" (с выбранной датой)
    startCustomBtn.addEventListener('click', () => {
        setStartDate(new Date(setupDate));
    });

    // События для кнопок срыва
    slippedBtn.addEventListener('click', () => {
        slippedModal.style.display = 'flex';
        reasonText.focus();
    });

    reasonsBtn.addEventListener('click', showSlipReasons);

    saveReasonBtn.addEventListener('click', saveSlipReason);

    cancelBtn.addEventListener('click', () => {
        slippedModal.style.display = 'none';
        reasonText.value = '';
    });

    closeReasonsBtn.addEventListener('click', () => {
        reasonsModal.style.display = 'none';
    });

    // Закрытие модальных окон при клике на оверлей
    setupModal.addEventListener('click', (e) => {

    });

    slippedModal.addEventListener('click', (e) => {
        if (e.target === slippedModal) {
            slippedModal.style.display = 'none';
            reasonText.value = '';
        }
    });

    reasonsModal.addEventListener('click', (e) => {
        if (e.target === reasonsModal) {
            reasonsModal.style.display = 'none';
        }
    });

    // Закрытие модальных окон при нажатии Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            slippedModal.style.display = 'none';
            reasonsModal.style.display = 'none';
            reasonText.value = '';
        }
    });

    // Добавляем анимацию для заголовка достижения
    const style = document.createElement('style');
    style.textContent = `
                @keyframes glow {
                    0% { transform: scale(1); }
                    50% { transform: scale(1.1); text-shadow: 0 0 30px rgba(76, 201, 240, 0.9); }
                    100% { transform: scale(1); }
                }
            `;
    document.head.appendChild(style);
});