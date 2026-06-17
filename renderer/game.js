window.GameLogic = {
  fortunes: [
    { text: "大吉：宜学习或者出去玩 💻", mood: "happy" },
    { text: "大吉：今天会有好事发生哦！✨", mood: "happy" },
    { text: "中吉：宜摸鱼 🐟", mood: "idle" },
    { text: "中吉：平平安安就是福 🍵", mood: "idle" },
    { text: "小吉：喝杯奶茶奖励一下自己吧 🧋", mood: "happy" },
    { text: "小凶：忌点外卖，可能会踩雷 💣", mood: "sad" },
    { text: "大凶：今天可能不太顺🐛", mood: "sad" }
  ],

  isPlaying: false,

  playFortune: function (speakFn, setMoodFn, updateAffectionFn) {
    if (this.isPlaying) return;
    this.isPlaying = true;

    // 开始施法
    setMoodFn('tell'); // 切换成专属算卦图片
    speakFn('让本小宝来为你算一卦...');

    setTimeout(() => {
      const fortune = this.fortunes[Math.floor(Math.random() * this.fortunes.length)];
      setMoodFn(fortune.mood);
      speakFn(fortune.text);
      updateAffectionFn(5); // 算卦送 5 点好感度
      this.isPlaying = false;
    }, 2500);
  },

  startRPS: function (container, speakFn, setMoodFn, updateAffectionFn) {
    if (this.isPlaying) return;
    this.isPlaying = true;

    speakFn('石头剪刀布！你要出什么？');
    setMoodFn('idle');

    container.innerHTML = `
      <div class="rps-buttons">
        <button class="game-btn" data-choice="rock">👊</button>
        <button class="game-btn" data-choice="scissors">✌</button>
        <button class="game-btn" data-choice="paper">🖐</button>
      </div>
    `;
    container.classList.remove('hidden');

    const buttons = container.querySelectorAll('.game-btn');
    buttons.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const playerChoice = e.target.getAttribute('data-choice');
        this.resolveRPS(playerChoice, container, speakFn, setMoodFn, updateAffectionFn);
      });
    });
  },

  resolveRPS: function (playerChoice, container, speakFn, setMoodFn, updateAffectionFn) {
    const choices = ['rock', 'paper', 'scissors'];
    const emojis = { 'rock': '👊', 'paper': '🖐', 'scissors': '✌' };
    const petChoice = choices[Math.floor(Math.random() * choices.length)];

    container.innerHTML = `
      <div class="rps-result">
        <span>你: ${emojis[playerChoice]}</span>
        <span>VS</span>
        <span>我: ${emojis[petChoice]}</span>
      </div>
    `;

    setTimeout(() => {
      container.classList.add('hidden');
      container.innerHTML = '';
      this.isPlaying = false;
    }, 2500);

    let result = '';
    if (playerChoice === petChoice) {
      result = 'tie';
      setMoodFn('idle');
      speakFn('嘿嘿，平局！再来一次吗？');
      updateAffectionFn(5);
    } else if (
      (playerChoice === 'rock' && petChoice === 'scissors') ||
      (playerChoice === 'paper' && petChoice === 'rock') ||
      (playerChoice === 'scissors' && petChoice === 'paper')
    ) {
      result = 'win';
      setMoodFn('happy');
      speakFn('可恶，输给你了！');
      updateAffectionFn(5);
    } else {
      result = 'lose';
      setMoodFn('happy');
      speakFn('哈哈哈，我赢啦！');
      updateAffectionFn(5);
    }
  },

  startChaseMouse: function (speakFn, setMoodFn, updateAffectionFn) {
    if (this.isPlaying) return;
    this.isPlaying = true;

    setMoodFn('walk');
    speakFn('抓抓乐开始！别跑！');

    const duration = 10000;
    const startTime = Date.now();

    const interval = setInterval(() => {
      const now = Date.now();
      if (now - startTime > duration) {
        clearInterval(interval);
        this.isPlaying = false;
        setMoodFn('happy');
        speakFn('呼...累死我了，算你赢啦！');
        updateAffectionFn(5);
        return;
      }

      const cursor = window.petAPI.getCursorPosition();
      const petPos = window.petAPI.getWindowPosition();
      // Assuming pet window is 200x200, center is petPos + 100
      const petCenterX = petPos.x + 100;
      const petCenterY = petPos.y + 100;

      const dx = cursor.x - petCenterX;
      const dy = cursor.y - petCenterY;
      const dist = Math.sqrt(dx * dx + dy * dy);

      // If distance < 60, caught!
      if (dist < 60) {
        clearInterval(interval);
        this.isPlaying = false;
        setMoodFn('happy');
        speakFn('抓住你啦！嘿嘿！(好感度+5)');
        updateAffectionFn(5);
        return;
      }

      // Move towards cursor
      const speed = 8;
      const moveX = (dx / dist) * speed;
      const moveY = (dy / dist) * speed;

      // Update position
      window.petAPI.setWindowPosition(petPos.x + moveX, petPos.y + moveY);

    }, 30);
  },

  startCatchGame: function (speakFn, setMoodFn) {
    if (this.isPlaying) return;
    this.isPlaying = true;

    setMoodFn('happy');
    speakFn('接金币游戏开始！拖动我去接好东西哦！');
    window.petAPI.createOverlay();

    // 安全保底：20秒后如果还没收到结束事件，自动解锁
    this._catchTimeout = setTimeout(() => {
      if (this.isPlaying) {
        this.isPlaying = false;
        setMoodFn('idle');
      }
    }, 20000);
  }
};
