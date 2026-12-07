// ===== СОСТОЯНИЕ =====
const state = {
    coins: 0,
    hp: 100, // НОВОЕ: Здоровье
    debt: 0, // НОВОЕ: Долг перед Сидоровичем
    weapon: null,
    monsterDead: false,
    monsterAlly: false,
    upgrades: { fists: 0, shoes: 0, revolver: 0, knife: 0 }
};

const judge = {
    runAway: 0, killedMonster: 0, alliedWithMonster: 0, beatWife: 0,
    wentToVoenkomat: 0, becameSeller: 0, sawPutinEnding: 0, ateLiver: 0,
    revivedFriends: 0, becameChristian: 0, ranFromMonster: 0, wentToShop: 0,
    listendPutin: 0, listendJesus: 0, upgradedItems: 0, casinoPlayed: 0,
    debtDeath: 0 // НОВОЕ: Смерть от долгов
};

// ===== ИИ-АНАЛИЗ =====
let sceneStartTime = Date.now();
let totalClicks = 0;
let fastClicks = 0;
let usedCheat = false;

const cheatCodes = {
    'jesus_mode': () => { state.coins += 9999; usedCheat = true; alert('👼 ЧИТ АКТИВИРОВАН: +9999 МОНЕТ!'); },
    'sidorovich_king': () => { Object.keys(state.upgrades).forEach(k => state.upgrades[k] = 5); usedCheat = true; alert('👑 ЧИТ АКТИВИРОВАН: ВСЕ АПГРЕЙДЫ МАКС!'); },
    'putin_power': () => { Object.keys(achievements.list).forEach(k => achievements.unlock(k)); usedCheat = true; alert('🧔 ЧИТ АКТИВИРОВАН: ВСЕ ДОСТИЖЕНИЯ!'); }
};

function checkCheat(input) {
    if (!input) return false;
    const cmd = input.toLowerCase().trim();
    if (cheatCodes[cmd]) { cheatCodes[cmd](); return true; }
    return false;
}

// ===== ЗВУКИ =====
function playSound(filename) {
    try {
        const audio = new Audio('sounds/' + filename);
        audio.volume = 0.4;
        audio.play().catch(e => console.log("Браузер заблокировал звук"));
    } catch (e) {}
}

// ===== СТАТИСТИКА =====
const stats = {
    startTime: Date.now(),
    totalPlaytime: parseInt(localStorage.getItem('totalPlaytime') || '0'),
    deaths: parseInt(localStorage.getItem('deaths') || '0'),
    wins: parseInt(localStorage.getItem('wins') || '0'),
    endings: JSON.parse(localStorage.getItem('endings') || '{}'),
    bestTime: parseInt(localStorage.getItem('bestTime') || '999999999'),
    totalCoinsCollected: parseInt(localStorage.getItem('totalCoinsCollected') || '0'),
    casino: JSON.parse(localStorage.getItem('casino') || '{"games":0,"wins":0,"losses":0,"totalWon":0,"totalLost":0}'),
    save() {
        localStorage.setItem('totalPlaytime', this.totalPlaytime);
        localStorage.setItem('deaths', this.deaths);
        localStorage.setItem('wins', this.wins);
        localStorage.setItem('endings', JSON.stringify(this.endings));
        localStorage.setItem('bestTime', this.bestTime);
        localStorage.setItem('totalCoinsCollected', this.totalCoinsCollected);
        localStorage.setItem('casino', JSON.stringify(this.casino));
    },
    getSessionTime() { return Math.floor((Date.now() - this.startTime) / 1000); },
    formatTime(s) { if (s >= 999999999) return '—'; return `${Math.floor(s / 60)}м ${s % 60}с`; },
    recordEnding(name) {
        this.endings[name] = (this.endings[name] || 0) + 1;
        this.wins++;
        const st = this.getSessionTime();
        if (st < this.bestTime) this.bestTime = st;
        this.totalPlaytime += st;
        this.save();
    },
    recordDeath() { this.deaths++; this.totalPlaytime += this.getSessionTime(); this.save(); if (this.deaths >= 3) achievements.unlock('secret_suicide'); }
};

// ===== ДОСТИЖЕНИЯ =====
const achievements = {
    unlocked: new Set(),
    list: {
        'first_step': { icon: '🚪', name: 'ЗАШЁЛ В ДОМ', desc: 'Смельчак' },
        'sucker': { icon: '🐔', name: 'СЫКЛО', desc: 'Убежал' },
        'woman_yell': { icon: '📢', name: 'ТЁТЯ ОРЁТ', desc: 'Крик в уши' },
        'sad_boi': { icon: '😢', name: 'ГРУСТНЫЙ ПЕЛЬМЕНЬ', desc: 'Пострадал' },
        'putin_meet': { icon: '🧔', name: 'ДЕД ПОЯВИЛСЯ', desc: 'Путин из ниоткуда' },
        'throw_putin': { icon: '🪟', name: 'ВЫКИНУЛ ДЕДА', desc: 'В окно' },
        'beat_woman': { icon: '👊', name: 'АБЬЮЗЕР 228', desc: 'Не по-мужски' },
        'hall_enter': { icon: '🏚️', name: 'В ХОЛЛЕ', desc: 'Стоишь' },
        'kitchen_enter': { icon: '🍳', name: 'НА КУХНЕ', desc: 'Борщ и смерть' },
        'weapon_revolver': { icon: '🔫', name: 'КОВБОЙ ИЗ ЛИДЛА', desc: 'Револьвер' },
        'weapon_knife': { icon: '🔪', name: 'МАНЬЯК-ЛЮБИТЕЛЬ', desc: 'Нож' },
        'weapon_shoes': { icon: '👠', name: 'ТУФЛИ ЖЕНЫ', desc: 'Запах измены' },
        'weapon_fists': { icon: '🥊', name: 'РУКОБЛУД', desc: 'Голыми руками' },
        'monster_meet': { icon: '👹', name: 'ЗДАРОВА', desc: 'Монстр' },
        'first_hit': { icon: '💥', name: 'ПЕРВЫЙ УДАР', desc: 'Хлопнул' },
        'shoes_hit': { icon: '👞', name: 'УДАР ТУФЛЕЙ', desc: 'Туфля в деле' },
        'phone_wife': { icon: '📱', name: 'ЗВОНОК ЖЕНЕ', desc: 'Изменщица' },
        'monster_dead': { icon: '💀', name: 'УБИЛ МОНСТРА', desc: 'Красава' },
        'liver_found': { icon: '🥩', name: 'СТРАННАЯ ПЕЧЁНКА', desc: 'Херня' },
        'liver_smell': { icon: '👃', name: 'ПОНЮХАЛ', desc: 'Воняет' },
        'liver_eat': { icon: '🤢', name: 'ТУХЛЯТИНА', desc: 'Ебанутый' },
        'liver_throw': { icon: '🤾', name: 'В ТРУП', desc: 'Кинул' },
        'jesus_meet': { icon: '✝️', name: 'ИИСУС', desc: 'Сын божий' },
        'ally_monster': { icon: '🤝', name: 'СОЮЗ', desc: 'С нечистью' },
        'shop_enter': { icon: '🏪', name: 'В МАГАЗИНЕ', desc: 'Грибы' },
        'sidorovich_meet': { icon: '👴', name: 'СИДОРОВИЧ', desc: 'Дед' },
        'ally_sidorovich': { icon: '🤜🤛', name: 'КОМАНДА', desc: 'С дедом' },
        'trio': { icon: '👨‍👩‍👦', name: 'ВТРОЁМ', desc: 'Ты и друзья' },
        'juice_drink': { icon: '🥤', name: 'СОК', desc: 'Алкаш' },
        'ivanych_come': { icon: '🎭', name: 'ИВАН ГРОЗНЫЙ', desc: 'Целует' },
        'kill_sidorovich': { icon: '📞', name: 'ТЕЛЕФОН-ОРУЖИЕ', desc: 'Убил деда' },
        'kill_both': { icon: '📞📞', name: 'ДВОЙНОЕ УБИЙСТВО', desc: 'Обоих' },
        'revive_friends': { icon: '🔄', name: 'НЕКРОМАНТ', desc: 'Воскресил' },
        'run_natural': { icon: '🏃', name: 'Я НАТУРАЛ', desc: 'Крикнул' },
        'shovel': { icon: '⛏️', name: 'ЛОПАТА', desc: 'Использовал' },
        'jump_pit': { icon: '🕳️', name: 'В ЯМУ', desc: 'Прыгнул' },
        'voenkomat': { icon: '🎖️', name: 'ВОЕНКОМАТ', desc: 'Призыв' },
        'psyho': { icon: '🤪', name: 'ПСИХ', desc: 'Ведёшь себя' },
        'table_gopnik': { icon: '🕺', name: 'ГОПАРЬ НА СТОЛЕ', desc: 'Уважение' },
        'seller_pyaterochka': { icon: '🛒', name: 'ПРОДАВЕЦ', desc: 'Пятёрочка' },
        'live_house': { icon: '🏠', name: 'НОВЫЙ ДОМ', desc: 'Живёшь' },
        'putin_philosophy': { icon: '🧠', name: 'ФИЛОСОФ', desc: 'С Путиным' },
        'wife_murder': { icon: '💀💀', name: 'МСТИТЕЛЬ', desc: 'Отомстил' },
        'wife_murder_twice': { icon: '💀💀💀', name: 'СЕРИЙНЫЙ', desc: 'Дважды' },
        'suck_everyone': { icon: '😵', name: 'ВСЕ ПРОТИВ', desc: 'Пиздят' },
        'monster_corner': { icon: '👁️', name: 'МОНСТР В УГЛУ', desc: 'Смотрит' },
        'wakeup_39': { icon: '🌡️', name: '39.9°C', desc: 'Температура' },
        'full_playthrough': { icon: '🏆', name: 'ПОЛНОЕ', desc: 'Финал' },
        'rich_guy': { icon: '💰', name: 'БОГАЧ', desc: '50+ монет' },
        'shoes_story': { icon: '💔', name: 'ИЗМЕНА', desc: 'Узнал' },
        'upgrade_first': { icon: '🔧', name: 'ПЕРВЫЙ АПГРЕЙД', desc: 'Купил у деда' },
        'upgrade_all': { icon: '⚙️', name: 'ПРОКАЧАЛ', desc: 'Всё куплено' },
        'upgrade_ludoman': { icon: '🎰', name: 'ЛУДОМАН', desc: 'Всё слил' },
        'upgrade_max': { icon: '💎', name: 'МАКС АПГРЕЙД', desc: 'Ур. 5' },
        'casino_first': { icon: '🎲', name: 'ПЕРВАЯ СТАВКА', desc: 'Зайди в казино' },
        'casino_win': { icon: '🎉', name: 'ВЫИГРАЛ', desc: 'Первая победа' },
        'casino_lose': { icon: '😭', name: 'ПРОИГРАЛ', desc: 'Первый слив' },
        'casino_big_win': { icon: '💎', name: 'БОЛЬШОЙ КУШ', desc: 'Выиграл 100+' },
        'casino_all_in': { icon: '🔥', name: 'ВА-БАНК', desc: 'Поставил всё' },
        'casino_broke': { icon: '💸', name: 'БАНКРОТ', desc: 'Потерял всё' },
        'casino_lucky': { icon: '🍀', name: 'СЧАСТЛИВЧИК', desc: '5 побед подряд' },
        'casino_unlucky': { icon: '☠️', name: 'НЕВЕЗУЧИЙ', desc: '5 проигрышей' },
        'casino_addict': { icon: '🎰', name: 'ЛУДОМАН 2.0', desc: 'Сыграл 10+' },
        'casino_king': { icon: '👑', name: 'КОРОЛЬ КАЗИНО', desc: 'Баланс 500+' },
        // НОВЫЕ ДОСТИЖЕНИЯ ЗА КРЕДИТЫ
        'debt_first': { icon: '💳', name: 'КРЕДИТНЫЙ РАБ', desc: 'Взял первый займ у Сидоровича' },
        'debt_max': { icon: '🏦', name: 'МИКРОЗАЙМ', desc: 'Взял 500 монет под грабительский процент' },
        'debt_death': { icon: '⚰️', name: 'СМЕРТЬ КОЛЛЕКТОРАМ', desc: 'Умер от побоев Сидоровича' },
        'secret_salto': { icon: '🤸', name: 'САЛЬТО-МАСТЕР', desc: 'Сальто на кухне', secret: true },
        'secret_liver_double': { icon: '🤮', name: 'ДВОЙНАЯ ТУХЛЯТИНА', desc: 'Печёнку дважды', secret: true },
        'secret_phone_three': { icon: '☎️', name: 'МАНЬЯК С ТЕЛЕФОНОМ', desc: 'Убил 3+', secret: true },
        'secret_shoes_only': { icon: '👟', name: 'ТУФЕЛЬНЫЙ ВОИН', desc: 'Только туфлями', secret: true },
        'secret_putin_lover': { icon: '❤️', name: 'ЛЮБИМЧИК ПУТИНА', desc: '3 раза послушал', secret: true },
        'secret_jesus_fan': { icon: '🙏', name: 'ФАНАТ ИИСУСА', desc: '5 раз', secret: true },
        'secret_skinny': { icon: '🦴', name: 'ДИЕТА СИДОРОВИЧА', desc: '0 апгрейдов', secret: true },
        'secret_hacker': { icon: '💻', name: 'ХАКЕР', desc: 'Нашёл секрет', secret: true },
        'secret_ludoman': { icon: '🎰', name: 'ЛУДОМАН', desc: 'Всё слил', secret: true },
        'secret_suicide': { icon: '⚰️', name: 'СУИЦИДНИК', desc: 'Умер 3 раза', secret: true },
        'secret_rich_lord': { icon: '👑', name: 'КОРОЛЬ МОНЕТ', desc: '200+ монет', secret: true },
        'secret_fast': { icon: '⚡', name: 'СПИДРАН', desc: '2 минуты', secret: true },
        'secret_slow': { icon: '🐌', name: 'УЛИТКА', desc: '15+ минут', secret: true },
        'secret_idiot': { icon: '🤡', name: 'КЛОУН', desc: 'Убежал 5+', secret: true },
        'secret_all_endings': { icon: '🎬', name: 'РЕЖИССЁР', desc: 'Все концовки', secret: true }
    },
    levels: {
        'monster_killer': { icon: '🗡️', name: 'УБИЙЦА МОНСТРОВ', bronze: 1, silver: 5, gold: 15 },
        'wife_beater': { icon: '👊', name: 'ГРОЗА ЖЁН', bronze: 1, silver: 3, gold: 7 },
        'liver_lover': { icon: '🥩', name: 'ПОЖИРАТЕЛЬ', bronze: 1, silver: 2, gold: 5 },
        'rich_boy': { icon: '💰', name: 'КОПИЛКА', bronze: 20, silver: 50, gold: 100 },
        'shop_lover': { icon: '🛒', name: 'КЛИЕНТ', bronze: 3, silver: 7, gold: 15 },
        'casino_player': { icon: '🎲', name: 'ИГРОК', bronze: 5, silver: 20, gold: 50 }
    },
    unlock(id) {
        if (this.unlocked.has(id)) return;
        if (!this.list[id]) return;
        this.unlocked.add(id);
        try { localStorage.setItem('achievements', JSON.stringify([...this.unlocked])); } catch(e) {}
        this.show(this.list[id]);
    },
    levelUp(statName, value) {
        if (!this.levels[statName]) return;
        const lv = this.levels[statName];
        let tier = null;
        if (value >= lv.gold) tier = '🥇 GOLD';
        else if (value >= lv.silver) tier = '🥈 SILVER';
        else if (value >= lv.bronze) tier = '🥉 BRONZE';
        if (!tier) return;
        const key = statName + '_' + tier;
        if (this.unlocked.has(key)) return;
        this.unlocked.add(key);
        try { localStorage.setItem('achievements', JSON.stringify([...this.unlocked])); } catch(e) {}
        this.show({ icon: lv.icon, name: `${lv.name} — ${tier}`, desc: `Значение: ${value}` });
    },
    show(ach) {
        const el = document.createElement('div');
        el.style.cssText = 'position:fixed;top:20px;right:20px;background:linear-gradient(135deg,#2a0a0a,#1a1a1a);border:2px solid #ffd700;border-radius:8px;padding:12px 16px;color:#fff;font-family:Courier New,monospace;z-index:9999;box-shadow:0 0 25px rgba(255,215,0,0.8);display:flex;align-items:center;gap:12px;max-width:300px;transform:translateX(400px);transition:transform 0.4s ease-out,opacity 0.4s;opacity:0;';
        el.innerHTML = `<div style="font-size:36px;">${ach.icon}</div><div style="flex:1;"><div style="font-size:10px;color:#ffd700;letter-spacing:1px;">${ach.secret?'🔒 СЕКРЕТНОЕ':'🏆 ДОСТИЖЕНИЕ'}</div><div style="font-size:14px;font-weight:bold;margin-top:3px;">${ach.name}</div><div style="font-size:10px;color:#999;margin-top:2px;">${ach.desc}</div></div>`;
        document.body.appendChild(el);
        setTimeout(() => { el.style.transform = 'translateX(0)'; el.style.opacity = '1'; }, 50);
        setTimeout(() => { el.style.transform = 'translateX(400px)'; el.style.opacity = '0'; setTimeout(() => el.remove(), 500); }, 4000);
    }
};

let skipRequested = false;
const imgEl = document.getElementById('scene-img');
const textEl = document.getElementById('text');
const choicesEl = document.getElementById('choices');

const skipBtn = document.createElement('button');
skipBtn.textContent = '⏩';
skipBtn.style.cssText = 'position:fixed;bottom:20px;right:20px;background:#222;color:#0f0;border:2px solid #0f0;width:50px;height:50px;border-radius:50%;font-size:22px;font-family:monospace;cursor:pointer;display:none;z-index:999;padding:0;line-height:1;';
skipBtn.onclick = () => { skipRequested = true; };
document.body.appendChild(skipBtn);

function showImg(filename) { imgEl.src = 'horror/' + filename; imgEl.style.display = 'block'; }
function clearScreen() { textEl.innerHTML = ''; choicesEl.innerHTML = ''; skipRequested = false; }
function say(text) { const p = document.createElement('p'); p.textContent = text; textEl.appendChild(p); }

function showChoices(options) {
    choicesEl.innerHTML = '';
    sceneStartTime = Date.now(); 
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.textContent = opt.label;
        btn.onclick = () => {
            const reactionTime = Date.now() - sceneStartTime;
            totalClicks++;
            if (reactionTime < 300) fastClicks++; 
            if (checkCheat(opt.label)) return;
            opt.action();
        };
        choicesEl.appendChild(btn);
    });
}
function showScene({ img, text, choices }) {
    clearScreen();
    if (img) showImg(img);
    text.forEach(t => say(t));
    showChoices(choices);
}
function wait(ms, callback) {
    skipBtn.style.display = 'block';
    const start = Date.now();
    const check = setInterval(() => {
        if (skipRequested || Date.now() - start >= ms) {
            clearInterval(check);
            skipRequested = false;
            skipBtn.style.display = 'none';
            callback();
        }
    }, 50);
}

// ===== СЦЕНЫ =====
function sceneHouse() {
    showScene({
        img: 'house.jpg', text: ["Ты стоишь перед заброшенным домом."],
        choices: [
            { label: "1. Зайти", action: () => { achievements.unlock('first_step'); sceneEnterHouse(); } },
            { label: "2. Убежать", action: () => { achievements.unlock('sucker'); sceneRunHome(); } }
        ]
    });
}

function sceneEnterHouse() {
    playSound('step.mp3');
    if (state.monsterDead) {
        showScene({
            img: 'scene_hall.jpg', text: ["Ты в холле. Монстр мёртв."],
            choices: [
                { label: "1. В магазин", action: sceneShop },
                { label: "2. Казино", action: openCasino },
                { label: "3. Выйти", action: sceneOutsideFinal }
            ]
        });
        return;
    }
    showScene({
        img: 'scene_hall.jpg', text: ["Тёмный холл."],
        choices: [
            { label: "1. На кухню", action: sceneKitchen },
            { label: "2. В магазин", action: sceneShop }
        ]
    });
}

// ===== МАГАЗИН И КРЕДИТЫ =====
function sceneShop() {
    playSound('step.mp3');
    
    // ПРОВЕРКА ДОЛГА ПРИ ВХОДЕ
    if (state.debt > 0) {
        collectDebt();
        return;
    }

    let priceMultiplier = 1;
    let difficultyMsg = "";

    if (stats.deaths >= 3) {
        priceMultiplier = 0.7; 
        difficultyMsg = "😢 Слышал, ты часто умираешь. Держи скидку 30%!";
    } else if (judge.killedMonster >= 10) {
        priceMultiplier = 1.5; 
        difficultyMsg = "🤬 Ты слишком много фармишь! Цены выросли на 50%!";
    }

    const buyPrice = Math.floor(15 * priceMultiplier);

    showScene({
        img: 'shop.jpg',
        text: [`💰 Монет: ${state.coins}`, `❤️ HP: ${state.hp}/100`, `[Сидорович]: 'Что надо?'`, difficultyMsg],
        choices: [
            { label: `1. Купить грибы (${buyPrice}💰)`, action: () => {
                if (state.coins >= buyPrice) {
                    state.coins -= buyPrice;
                    playSound('buy.mp3');
                    clearScreen();
                    showImg('shop_success.jpg');
                    say("✅ Куплено!");
                    wait(4000, sceneOutsideFinal);
                } else { say("❌ Мало монет!"); wait(3000, sceneShop); }
            }},
            { label: "2. ⚙️ АПГРЕЙДЫ", action: () => openUpgradeShop(priceMultiplier) },
            { label: "3. 🎰 КАЗИНО", action: openCasino },
            { label: "4. 💳 КРЕДИТЫ И МИКРОЗАЙМЫ", action: openLoanMenu }, // НОВАЯ КНОПКА
            { label: "5. 💬 НАПИСАТЬ СИДОРОВИЧУ", action: chatWithSidorovich }
        ]
    });
}

// ===== КРЕДИТНЫЙ ОТДЕЛ =====
function openLoanMenu() {
    showScene({
        img: 'sidorovich.jpg',
        text: [
            `💰 Монет: ${state.coins} | ❤️ HP: ${state.hp}/100`,
            `💳 Текущий долг: ${state.debt}💰`,
            "[Сидорович]: 'Бери кредит, брат! Всего под 200% годовых!'"
        ],
        choices: [
            { label: "1. Взять 50 (Долг 80)", action: () => takeLoan(50, 80) },
            { label: "2. Взять 100 (Долг 180)", action: () => takeLoan(100, 180) },
            { label: "3. Взять 500 (Долг 1000)", action: () => takeLoan(500, 1000) },
            { label: "4. Оплатить долг", action: payDebt },
            { label: "5. ⬅ Назад", action: sceneShop }
        ]
    });
}

function takeLoan(amount, totalDebt) {
    if (state.debt > 0) {
        alert("Сначала отдай прошлый долг!");
        return openLoanMenu();
    }
    state.coins += amount;
    state.debt = totalDebt;
    achievements.unlock('debt_first');
    if (amount >= 500) achievements.unlock('debt_max');
    playSound('buy.mp3');
    alert(`💳 Ты взял ${amount} монет. Теперь должен ${totalDebt}💰!`);
    sceneShop();
}

function payDebt() {
    if (state.coins >= state.debt) {
        state.coins -= state.debt;
        alert(`✅ Ты отдал долг в ${state.debt}💰. Сидорович доволен.`);
        state.debt = 0;
        playSound('buy.mp3');
    } else {
        alert(`❌ У тебя нет ${state.debt} монет! Иди зарабатывай!`);
    }
    sceneShop();
}

// ===== КОЛЛЕКТОРЫ (ВЫБИВАНИЕ ДОЛГА) =====
function collectDebt() {
    clearScreen();
    showImg('sidorovich.jpg'); // Можно заменить на злую картинку, если есть
    
    let damage = state.debt - state.coins;
    let lostCoins = state.coins;
    
    say("😡 [Сидорович]: 'ГДЕ МОИ ДЕНЬГИ, ПАДАЛЬ?!'");
    
    if (lostCoins > 0) {
        state.coins = 0;
        say(`💸 Сидорович забирает все твои монеты (-${lostCoins}💰).`);
    }
    
    if (damage > 0) {
        state.hp -= damage;
        say(`👊 Сидорович бьет тебя за оставшийся долг! (-${damage} ❤️ HP)`);
        wait(3000, () => {
            if (state.hp <= 0) {
                sceneDebtDeath();
            } else {
                state.debt = 0; // Долг выбит
                say("💀 [Сидорович]: 'Считай, что мы квиты. Вали отсюда.'");
                wait(3000, sceneShop);
            }
        });
    } else {
        state.debt = 0;
        say("✅ Сидорович забирает свои деньги. Долг закрыт.");
        wait(3000, sceneShop);
    }
}

// ===== КОНЦОВКА: СМЕРТЬ ОТ КОЛЛЕКТОРОВ =====
function sceneDebtDeath() {
    judge.debtDeath = 1;
    stats.recordDeath();
    clearScreen();
    showImg('beat_everyone.jpg'); // Используем картинку избиения
    say("Сидорович забивает тебя насмерть из-за долгов...");
    say("Твоя кредитная история окончена.");
    wait(4000, () => {
        showVerdict();
    });
}

// ===== ОСТАЛЬНЫЕ СЦЕНЫ =====
function chatWithSidorovich() {
    let msg = prompt("Напиши сообщение Сидоровичу:");
    if (msg === null) return sceneShop();
    if (checkCheat(msg)) return sceneShop();

    let reply = "Я тебя не понимаю.";
    msg = msg.toLowerCase();
    if (msg.includes("долг") || msg.includes("кредит")) reply = "Кредит? Ты уже должен мне 1000 монет!";
    else if (msg.includes("жена")) reply = "Твоя жена? Да она мне сама предлагала! Хе-хе.";
    else if (msg.includes("монстр")) reply = "Монстр на кухне. Иди дерись, чё пристал?";
    else if (msg.includes("туфли")) reply = "Туфли — страшная сила. Бей ими монстра!";
    
    alert(`Сидорович: "${reply}"`);
    sceneShop();
}

function openUpgradeShop(priceMultiplier = 1) {
    const up = state.upgrades;
    showScene({
        img: 'sidorovich.jpg',
        text: [
            `💰 Монет: ${state.coins} | ❤️ HP: ${state.hp}`,
            `🔫 Револьвер ур.${up.revolver} — ${Math.floor((20 + up.revolver * 20) * priceMultiplier)}💰`,
            `🔪 Нож ур.${up.knife} — ${Math.floor((15 + up.knife * 15) * priceMultiplier)}💰`,
            `👠 Туфли ур.${up.shoes} — ${Math.floor((25 + up.shoes * 25) * priceMultiplier)}💰`,
            `🥊 Кулаки ур.${up.fists} — ${Math.floor((10 + up.fists * 10) * priceMultiplier)}💰`
        ],
        choices: [
            { label: `1. Револьвер`, action: () => buyUpgrade('revolver', Math.floor((20 + up.revolver * 20) * priceMultiplier)) },
            { label: `2. Нож`, action: () => buyUpgrade('knife', Math.floor((15 + up.knife * 15) * priceMultiplier)) },
            { label: `3. Туфли`, action: () => buyUpgrade('shoes', Math.floor((25 + up.shoes * 25) * priceMultiplier)) },
            { label: `4. Кулаки`, action: () => buyUpgrade('fists', Math.floor((10 + up.fists * 10) * priceMultiplier)) },
            { label: "5. ⬅ Назад", action: sceneShop }
        ]
    });
}

function buyUpgrade(item, cost) {
    if (state.coins < cost) { say("❌ Мало монет!"); setTimeout(() => openUpgradeShop(), 1500); return; }
    if (state.upgrades[item] >= 5) { say("⚠️ Максимум 5 ур.!"); setTimeout(() => openUpgradeShop(), 1500); return; }
    state.coins -= cost;
    state.upgrades[item]++;
    playSound('buy.mp3');
    judge.upgradedItems++;
    say(`✅ Апгрейд ${item} до ур. ${state.upgrades[item]}!`);
    setTimeout(() => openUpgradeShop(), 2000);
}

// ===== КАЗИНО =====
function openCasino() {
    // Если есть долг, Сидорович забирает выигрыш!
    if (state.debt > 0 && state.coins > 0) {
        alert("Сидорович стоит у входа в казино и забирает твои монеты в счет долга!");
        collectDebt();
        return;
    }

    judge.casinoPlayed++;
    achievements.unlock('casino_first');
    showScene({
        img: 'casino.jpg',
        text: [`🎰 КАЗИНО!`, `💰 Монет: ${state.coins}`],
        choices: [
            { label: "1. 🎲 Сделать ставку", action: casinoBet },
            { label: "2. ⬅ Выйти", action: sceneShop }
        ]
    });
}

function casinoBet() {
    if (state.coins < 5) { showScene({ img: 'casino_lose.jpg', text: ["❌ Меньше 5 монет."], choices: [{ label: "Выйти", action: sceneShop }] }); return; }
    playSound('slot.mp3');
    showScene({
        img: 'casino.jpg', text: [`💰 Монет: ${state.coins}`],
        choices: [
            { label: "1. 5 монет", action: () => playCasino(5) },
            { label: "2. 10 монет", action: () => playCasino(10) },
            { label: "3. 25 монет", action: () => playCasino(25) },
            { label: "4. 🔥 ВА-БАНК", action: () => playCasino(state.coins) },
            { label: "5. ⬅ Назад", action: openCasino }
        ]
    });
}

function playCasino(bet) {
    if (bet > state.coins) bet = state.coins;
    if (bet === state.coins && bet > 0) achievements.unlock('casino_all_in');
    const win = Math.random() < 0.45;
    const winAmount = win ? Math.floor(bet * (1.5 + Math.random() * 2)) : 0;
    
    if (win) {
        playSound('win.mp3');
        state.coins += winAmount;
        clearScreen();
        showImg('casino_win.jpg');
        say(`🎉 ВЫИГРЫШ! +${winAmount} монет!`);
    } else {
        playSound('lose.mp3');
        state.coins -= bet;
        clearScreen();
        showImg('casino_lose.jpg');
        say(`😭 ПРОИГРЫШ! -${bet} монет.`);
    }
    wait(3000, () => {
        showChoices([{ label: "1. 🎲 Ещё раз", action: casinoBet }, { label: "2. ⬅ Выйти", action: openCasino }]);
    });
}

function sceneKitchen() {
    achievements.unlock('kitchen_enter'); playSound('step.mp3');
    if (state.monsterDead) { showScene({ img: 'kitchen.jpg', text: ["Пусто."], choices: [{ label: "В холл", action: sceneEnterHouse }] }); return; }
    showScene({
        img: 'kitchen.jpg', text: ["Три предмета."],
        choices: [
            { label: "1. Револьвер", action: () => pickWeapon('revolver', 'revolver.jpg', 'Берёшь револьвер.') },
            { label: "2. Нож", action: () => pickWeapon('knife', 'knife.jpg', 'Берёшь нож.') },
            { label: "3. Туфли", action: () => pickWeapon('shoes', 'shoes.jpg', 'Берёшь туфли.') },
            { label: "4. Кулаки", action: () => pickWeapon('fists', 'fist.jpg', 'Кулаки.') }
        ]
    });
}

function pickWeapon(weapon, img, text) {
    state.weapon = weapon; clearScreen(); showImg(img); say(text);
    wait(3000, sceneMonster);
}

function sceneMonster() {
    achievements.unlock('monster_meet');
    showScene({
        img: 'monster.jpg', text: ["Монстр!"],
        choices: [
            { label: "1. Бить", action: () => { achievements.unlock('first_hit'); fightMonster(); } },
            { label: "2. Убежать", action: sceneOutsideFinal }
        ]
    });
}

function fightMonster() {
    if (state.weapon === 'revolver') playSound('shot.mp3');
    else if (state.weapon === 'knife') playSound('knife.mp3');
    else playSound('punch.mp3');

    const reward = ({ revolver: 3, knife: 2, shoes: 6, fists: 1 }[state.weapon] || 1) + (state.upgrades[state.weapon] || 0) * 2;
    state.coins += reward;
    stats.totalCoinsCollected += reward;
    if (state.coins >= 50) achievements.unlock('rich_guy');
    stats.save();

    clearScreen(); showImg('monster_red.jpg');
    say(`Бьёшь! +${reward} монет!`);
    if (state.coins < 15) {
        showChoices([{ label: "1. Ударить ещё", action: fightMonster }, { label: "2. В магазин", action: sceneShop }]);
    } else {
        judge.killedMonster++; state.monsterDead = true;
        achievements.unlock('monster_dead');
        say("Монстр падает!");
        wait(4000, () => {
            showChoices([
                { label: "1. 💰 К Сидоровичу", action: sceneShop },
                { label: "2. 🚪 В холл", action: sceneEnterHouse }
            ]);
        });
    }
}

function sceneOutsideFinal() {
    playSound('step.mp3');
    showScene({
        img: 'house.jpg', text: ["Вышли."],
        choices: [
            { label: "1. Обратно", action: sceneEnterHouse },
            { label: "2. Пиздить жену", action: sceneBeatWife }
        ]
    });
}

function sceneBeatWife() {
    judge.beatWife++; playSound('punch.mp3');
    clearScreen(); showImg('wife_beat.jpg');
    say("Пиздишь жену.");
    wait(5000, () => { textEl.innerHTML = ''; say("🏆 ОТОМСТИЛ 🏆"); showVerdict(); });
}

// ===== ДИНАМИЧЕСКИЙ ПРИГОВОР ИИ =====
function showVerdict() {
    achievements.unlock('full_playthrough');
    if (usedCheat) achievements.unlock('secret_hacker');
    stats.recordEnding('final');
    
    let speedText = ""; let isSpeedrunner = false;
    if (fastClicks > 5 && (fastClicks / totalClicks) > 0.5) {
        speedText = "Ты кликал быстрее, чем читал! Спидранер-дебил?";
        isSpeedrunner = true;
    }

    const starts = ["Сын мой", "Жалкий смертный", "О, юный герой", "Проклятая душа"];
    const ends = ["Я всё равно тебя благословляю.", "Но это тебя не спасёт.", "Гори в аду.", "Воистину, ты долбоёб."];
    const rStart = starts[Math.floor(Math.random() * starts.length)];
    const rEnd = ends[Math.floor(Math.random() * ends.length)];
    
    let dynamicText = `${rStart}, ты ${judge.killedMonster > 0 ? "убил монстра" : "убегал от монстра"} ${judge.beatWife > 0 ? "и избил жену" : ""}. ${rEnd}`;
    
    // СПЕЦИАЛЬНЫЙ ПРИГОВОР ЗА СМЕРТЬ ОТ ДОЛГОВ
    if (judge.debtDeath) {
        dynamicText = "Сын мой, ты реально умер из-за микрозайма у Сидоровича? Серьёзно? Даже я в ахуе с твоей финансовой безграмотности. Гори в аду, кредитный раб.";
        achievements.unlock('debt_death');
    } else if (usedCheat) {
        dynamicText = "Ты использовал читы... Я ВСЁ ВИДЕЛ. Отправляйся в ад читеров.";
    }

    textEl.innerHTML = '';
    say("=".repeat(40));
    say("✝️ ИИСУС ВЫНОСИТ ПРИГОВОР:");
    say("=".repeat(40));

    const verdictEl = document.createElement('div');
    verdictEl.className = 'verdict';
    verdictEl.textContent = isSpeedrunner ? "⚡ СПИДРАНЕР" : (judge.debtDeath ? "💳 КРЕДИТНЫЙ РАБ" : "СУДЬБА РЕШЕНА");
    textEl.appendChild(verdictEl);

    say(dynamicText);
    if (speedText) say(`\n🕵️ Анализ ИИ: ${speedText}`);
    say(`\n❤️ Остаток HP: ${Math.max(0, state.hp)}/100`);
    say(`⏱️ Время: ${stats.formatTime(stats.getSessionTime())}`);
    say(`🏆 Достижений: ${achievements.unlocked.size}`);

    showChoices([{ label: "🔁 ПЕРЕЗАЙТИ В КРЕДИТ", action: resetGame }]);
}

function resetGame() {
    state.coins = 0; state.hp = 100; state.debt = 0; state.weapon = null; state.monsterDead = false;
    state.upgrades = { fists: 0, shoes: 0, revolver: 0, knife: 0 };
    Object.keys(judge).forEach(k => judge[k] = 0);
    fastClicks = 0; totalClicks = 0; usedCheat = false;
    stats.startTime = Date.now();
    sceneHouse();
}

// Загрузка
try { const saved = localStorage.getItem('achievements'); if (saved) JSON.parse(saved).forEach(id => achievements.unlocked.add(id)); } catch(e) {}

// ================= ИИ-АССИСТЕНТ (RAG) =================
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
        // Стучимся на наш Python-сервер (порт 8000)
        const response = await fetch('http://127.0.0.1:8000/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text, mode: currentAIMode })
        });
        const data = await response.json();
        
        document.getElementById(loadingId).remove();
        
        const color = currentAIMode === 'book' ? '#0f0' : '#ff3333';
        chatBox.innerHTML += `<div style="margin-bottom: 10px; text-align: left;"><span style="background: #1a1a1a; border: 1px solid ${color}; color: ${color}; padding: 5px 10px; border-radius: 10px; display: inline-block; max-width: 80%;">${data.answer}</span></div>`;
        
    } catch (e) {
        document.getElementById(loadingId).innerHTML = "<span style='color:red;'>Ошибка: сервер Python не запущен!</span>";
    }
    chatBox.scrollTop = chatBox.scrollHeight;
}