const translations = {
    ru: { play: "▶ ИГРАТЬ", settings: "⚙ НАСТРОЙКИ", achievements: "🏆 ДОСТИЖЕНИЯ", stats: "📊 СТАТИСТИКА", back: "⬅ НАЗАД", backToMenu: "⬅ МЕНЮ", reset: "🗑 Сбросить достижения", lang: "🌐 ЯЗЫК:", achProgress: "Открыто:", achTitle: "🏆 ДОСТИЖЕНИЯ", settingsTitle: "⚙ НАСТРОЙКИ", statsTitle: "📊 СТАТИСТИКА", subtitle: "Хоррор-квест с ИИСУС-судьёй" },
    uk: { play: "▶ ГРАТИ", settings: "⚙ НАЛАШТУВАННЯ", achievements: "🏆 ДОСЯГНЕННЯ", stats: "📊 СТАТИСТИКА", back: "⬅ НАЗАД", backToMenu: "⬅ МЕНЮ", reset: "🗑 Скинути", lang: "🌐 МОВА:", achProgress: "Відкрито:", achTitle: "🏆 ДОСЯГНЕННЯ", settingsTitle: "⚙ НАЛАШТУВАННЯ", statsTitle: "📊 СТАТИСТИКА", subtitle: "Хорор-квест з ІСУС-суддею" },
    kk: { play: "▶ ОЙНАУ", settings: "⚙ БАПТАУЛАР", achievements: "🏆 ЖЕТІСТІКТЕР", stats: "📊 СТАТИСТИКА", back: "⬅ АРТҚА", backToMenu: "⬅ МӘЗІР", reset: "🗑 Тазалау", lang: "🌐 ТІЛ:", achProgress: "Ашылды:", achTitle: "🏆 ЖЕТІСТІКТЕР", settingsTitle: "⚙ БАПТАУЛАР", statsTitle: "📊 СТАТИСТИКА", subtitle: "ИСУС-судьямен қорқынышты квест" },
    hy: { play: "▶ ԽԱՂԱԼ", settings: "⚙ ԿԱՐԳԱՎՈՐՈՒՄՆԵՐ", achievements: "🏆 ՆՎԱՃՈՒՄՆԵՐ", stats: "📊 ՎԻՃԱԿ", back: "⬅ ՀԵՏ", backToMenu: "⬅ ՄԵՆՅՈՒ", reset: "🗑 Մաքրել", lang: "🌐 ԼԵԶՈՒ:", achProgress: "Բացված:", achTitle: "🏆 ՆՎԱՃՈՒՄՆԵՐ", settingsTitle: "⚙ ԿԱՐԳ", statsTitle: "📊 ՎԻՃԱԿ", subtitle: "Սարսափ-քվեստ ՀԻՍՈՒՍ դատավորի հետ" },
    tg: { play: "▶ БОЗӢ", settings: "⚙ ТАНЗИМОТ", achievements: "🏆 ДАСТОВАРДҲО", stats: "📊 ОМОР", back: "⬅ БОЗГАШТ", backToMenu: "⬅ МЕНЮ", reset: "🗑 Тоза", lang: "🌐 ЗАБОН:", achProgress: "Кушода:", achTitle: "🏆 ДАСТОВАРДҲО", settingsTitle: "⚙ ТАНЗИМОТ", statsTitle: "📊 ОМОР", subtitle: "Квести даҳшатовар бо ИСУС-довар" },
    en: { play: "▶ PLAY", settings: "⚙ SETTINGS", achievements: "🏆 ACHIEVEMENTS", stats: "📊 STATS", back: "⬅ BACK", backToMenu: "⬅ MENU", reset: "🗑 Reset", lang: "🌐 LANGUAGE:", achProgress: "Unlocked:", achTitle: "🏆 ACHIEVEMENTS", settingsTitle: "⚙ SETTINGS", statsTitle: "📊 STATS", subtitle: "Horror quest with JESUS judge" },
    zh: { play: "▶ 开始", settings: "⚙ 设置", achievements: "🏆 成就", stats: "📊 统计", back: "⬅ 返回", backToMenu: "⬅ 菜单", reset: "🗑 重置", lang: "🌐 语言:", achProgress: "已解锁:", achTitle: "🏆 成就", settingsTitle: "⚙ 设置", statsTitle: "📊 统计", subtitle: "与耶稣裁判的恐怖任务" },
    ja: { play: "▶ プレイ", settings: "⚙ 設定", achievements: "🏆 実績", stats: "📊 統計", back: "⬅ 戻る", backToMenu: "⬅ メニュー", reset: "🗑 リセット", lang: "🌐 言語:", achProgress: "解除:", achTitle: "🏆 実績", settingsTitle: "⚙ 設定", statsTitle: "📊 統計", subtitle: "イエス審判とのホラークエスト" }
};

let currentLang = localStorage.getItem('lang') || 'ru';

function startGame() {
    ['main-menu', 'settings-screen', 'achievements-screen', 'stats-screen', 'ai-screen'].forEach(id => document.getElementById(id).style.display = 'none');
    document.getElementById('game').style.display = 'block';
    sceneHouse();
}

function backToMenu() {
    ['settings-screen', 'achievements-screen', 'stats-screen', 'game', 'ai-screen'].forEach(id => document.getElementById(id).style.display = 'none');
    document.getElementById('main-menu').style.display = 'block';
    updateMenuText();
}

function openSettings() {
    document.getElementById('main-menu').style.display = 'none';
    document.getElementById('settings-screen').style.display = 'block';
    document.getElementById('lang-select').value = currentLang;
}

function openAchievements() {
    document.getElementById('main-menu').style.display = 'none';
    document.getElementById('achievements-screen').style.display = 'block';
    renderAchievements();
}

function openStats() {
    document.getElementById('main-menu').style.display = 'none';
    document.getElementById('stats-screen').style.display = 'block';
    const content = document.getElementById('stats-content');
    const endingsList = Object.entries(stats.endings).map(([name, count]) => `<p>• ${name}: ${count} раз</p>`).join('') || '<p>Пока ничего не пройдено</p>';
    content.innerHTML = `
        <p><b>⏱️ Всего сыграно:</b> ${stats.formatTime(stats.totalPlaytime)}</p>
        <p><b>🏆 Лучшее время:</b> ${stats.formatTime(stats.bestTime)}</p>
        <p><b>💀 Смертей:</b> ${stats.deaths}</p>
        <p><b>🎉 Побед:</b> ${stats.wins}</p>
        <p><b>💰 Всего монет:</b> ${stats.totalCoinsCollected}</p>
        <p><b>🏆 Достижений:</b> ${achievements.unlocked.size}</p>
        <hr style="margin: 15px 0; border-color: #333;">
        <p><b>🎰 КАЗИНО:</b></p>
        <p>• Игр: ${stats.casino.games} | Побед: ${stats.casino.wins} | Проигрышей: ${stats.casino.losses}</p>
        <p>• Баланс: ${stats.casino.totalWon - stats.casino.totalLost}💰</p>
        <hr style="margin: 15px 0; border-color: #333;">
        <p><b>Концовки:</b></p>
        ${endingsList}
    `;
}

function changeLang(lang) { currentLang = lang; localStorage.setItem('lang', lang); updateMenuText(); }
function t(key) { return translations[currentLang][key] || translations.ru[key] || key; }

function updateMenuText() {
    const btns = document.querySelectorAll('#main-menu .menu-btn');
    if (btns[0]) btns[0].textContent = t('play');
    if (btns[1]) btns[1].textContent = t('settings');
    if (btns[2]) btns[2].textContent = t('achievements');
    if (btns[3]) btns[3].textContent = t('stats');
    document.querySelector('#main-menu .subtitle').textContent = t('subtitle');
    const sBtns = document.querySelectorAll('#settings-screen .menu-btn');
    if (sBtns[0]) sBtns[0].textContent = t('reset');
    if (sBtns[1]) sBtns[1].textContent = t('back');
    document.querySelector('#settings-screen h2').textContent = t('settingsTitle');
    document.querySelector('#settings-screen label').textContent = t('lang');
    document.querySelector('#achievements-screen h2').textContent = t('achTitle');
    document.querySelector('#achievements-screen .menu-btn').textContent = t('back');
    document.querySelector('#stats-screen h2').textContent = t('statsTitle');
    document.querySelector('#stats-screen .menu-btn').textContent = t('back');
    renderAchievements();
}

function renderAchievements() {
    const list = document.getElementById('ach-list');
    if (!list || typeof achievements === 'undefined') return;
    list.innerHTML = '';
    const total = Object.keys(achievements.list).length;
    document.getElementById('ach-progress').textContent = `${t('achProgress')} ${achievements.unlocked.size} / ${total}`;
    for (const [id, ach] of Object.entries(achievements.list)) {
        if (ach.secret && !achievements.unlocked.has(id)) continue;
        const isUnlocked = achievements.unlocked.has(id);
        const item = document.createElement('div');
        item.className = 'ach-item ' + (isUnlocked ? 'unlocked' : 'locked');
        item.innerHTML = `<div class="ach-icon">${isUnlocked ? ach.icon : '🔒'}</div><div class="ach-info"><div class="ach-name">${ach.name}${ach.secret ? ' 🔒' : ''}</div><div class="ach-desc">${ach.desc}</div></div>`;
        list.appendChild(item);
    }
}

function resetAchievements() {
    if (confirm('Точно сбросить?')) {
        achievements.unlocked.clear();
        localStorage.removeItem('achievements');
        renderAchievements();
        alert('✅ Сброшено!');
    }
}

window.addEventListener('DOMContentLoaded', () => updateMenuText());

// ===== ИИ-АССИСТЕНТ (RAG) =====
let currentAIMode = 'book';

function openAI(mode) {
    currentAIMode = mode;
    ['main-menu', 'settings-screen', 'achievements-screen', 'stats-screen', 'game'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });
    document.getElementById('ai-screen').style.display = 'block';
    
    const title = document.getElementById('ai-title');
    if (mode === 'book') {
        title.textContent = "📖 Чат по учебнику информатики";
        title.style.color = "#0f0"; // Зеленый
    } else {
        title.textContent = "🤣 Черный юмор (по анекдотам)";
        title.style.color = "#ff3333"; // Красный для юмора
    }
    
    document.getElementById('chat-box').innerHTML = '<p style="color:#666; text-align:center;">Задай свой вопрос...</p>';
}

async function sendToAI() {
    const input = document.getElementById('ai-input');
    const text = input.value.trim();
    if (!text) return;
    
    const chatBox = document.getElementById('chat-box');
    if (chatBox.innerHTML.includes('Задай свой вопрос')) chatBox.innerHTML = '';
    
    // Выводим сообщение пользователя
    chatBox.innerHTML += `<div style="margin-bottom: 10px; text-align: right;"><span style="background: #333; color: #fff; padding: 5px 10px; border-radius: 10px; display: inline-block;">${text}</span></div>`;
    input.value = '';
    chatBox.scrollTop = chatBox.scrollHeight;
    
    // Выводим "печатает..."
    const loadingId = 'load_' + Date.now();
    chatBox.innerHTML += `<div id="${loadingId}" style="margin-bottom: 10px; color: #0f0;">ИИ думает...</div>`;
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        // СТУЧИМСЯ НА СЕРВЕР RENDER
        const response = await fetch('https://ai-backend-4lja.onrender.com/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, mode: currentAIMode })
        });
        const data = await response.json();
        
        document.getElementById(loadingId).remove();
        
        const color = currentAIMode === 'book' ? '#0f0' : '#ff3333';
        chatBox.innerHTML += `<div style="margin-bottom: 10px; text-align: left;"><span style="background: #1a1a1a; border: 1px solid ${color}; color: ${color}; padding: 5px 10px; border-radius: 10px; display: inline-block; max-width: 80%;">${data.answer}</span></div>`;
        
    } catch (e) {
        document.getElementById(loadingId).innerHTML = "<span style='color:red;'>Ошибка: сервер спит или недоступен. Подождите минуту и попробуйте снова!</span>";
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}