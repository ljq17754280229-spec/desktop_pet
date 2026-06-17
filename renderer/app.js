/**
 * 桌面萌妹 - Desktop Pet Application
 * ===================================
 * 主渲染进程逻辑
 */

// ============================================
// 状态管理
// ============================================
const PetState = {
  mood: 'idle',           // idle, happy, sleepy, love, thinking, walk
  isWalking: false,
  walkDirection: 1,       // 1 = right, -1 = left
  isDragging: false,
  affection: 100,          // 好感度 0-100
  hunger: 100,            // 饱腹度 0-100
  energy: 100,            // 精力 0-100
  lastInteraction: Date.now(),
  settings: {
    alwaysOnTop: true,
    petSize: 1,
    walkSpeed: 2,
    chatFrequency: 30000,  // 自动说话频率（毫秒）
  },
};

// ============================================
// 对话内容库
// ============================================
const dialogues = {
  idle: [
    '今天天气真好呀~',
    '小宝在忙什么呢？',
    '要一起玩吗？♡',
    '小宝想吃芋圆啵啵！',
    '宝宝好想你啊~',
    '小宝是不是又在偷偷卷了！',
    '宝宝想出去散步~',
    '♪ 啦啦啦~',
    '今天也要加油哦！',
    '休息一下吧~',
  ],
  happy: [
    '好开心呀！✨',
    '嘿嘿嘿~最喜欢小宝了！',
    '耶！！(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧',
    '开心到转圈圈~',
    '哇，太棒啦！',
    '今天是最棒的一天！',
    '和小宝在一起最开心了！',
    '♡♡♡ 幸福~',
    '宝宝好爱你',
  ],
  sleepy: [
    'zzZ...宝宝好困呀...',
    '嗯...让宝宝再睡五分钟...',
    '(つ﹏⊂) 困困...',
    '呼...呼...',
    '宝宝想睡觉觉...',
    '小宝...晚安...',
    '眼皮好重呀...',
  ],
  love: [
    '最喜欢小宝了！💕',
    '心跳好快...♡',
    '(⁄ ⁄•⁄ω⁄•⁄ ⁄) 好害羞',
    '我喜欢你...',
    '你笑起来好好看~',
    '想一直陪在你身边♡',
    '♡ doki doki ♡',
    '芋圆啵啵是世界上最好的小宝！',
    'mua mua~',
  ],
  thinking: [
    '嗯...让我想想...',
    '这个问题好难呀🤔',
    '如果是这样的话...',
    '要认真思考一下呢~',
    '小宝觉得呢？',
    '啊！我想到了！',
    '嗯嗯...原来如此',
    '让我看看...',
  ],
  bored: [
    '一个人好无聊哦...',
    '小宝是不是把我忘了呀...',
    '唉...',
    '好想找点事做',
    '盯着屏幕发呆...',
  ],
  sad: [
    '哼，再也不理你了！',
    '坏小宝，这么久不理我...',
    '我生气了！(╯▔皿▔)╯',
    '别理我...',
    '你是不是不喜欢我了...',
  ],
  pet: [
    '嘿嘿~好舒服♡',
    '再摸摸嘛~',
    '喵~ (虽然我不是猫)',
    '头顶暖暖的~',
    '(≧▽≦) 好喜欢！',
    '摸摸头最幸福了~',
  ],
  feed: [
    '好好吃！谢谢小宝！',
    '嗷呜~ 真美味！',
    '还要还要！(*´﹃`*)',
    '小宝喂的最好吃了！',
    '好幸福~ 吃饱啦！',
    '好甜呀~',
  ],
  play: [
    '贴贴~',
    '举高高！',
    '好好玩呀~',
    '再来一次嘛！',
    '哈哈哈~太开心啦',
    '最喜欢小宝了！',
  ],
  greeting: [
    '宝宝！你回来啦！',
    '欢迎回来~ ♡',
    '好想你呀小宝！',
    '等你好久了呢~',
  ],
  hungry: [
    '肚子好饿呀...',
    '小宝...有吃的吗...',
    '咕噜噜~',
    '想吃蛋糕！',
  ],
  tired: [
    '好累呀...想休息',
    '今天好辛苦呢',
    '让我休息一下吧~',
    '精力不够了...',
  ],
};

// ============================================
// DOM 元素引用
// ============================================
const elements = {
  petImage: document.getElementById('pet-image'),
  character: document.getElementById('character'),
  characterWrapper: document.getElementById('character-wrapper'),
  speechBubble: document.getElementById('speech-bubble'),
  speechText: document.getElementById('speech-text'),
  contextMenu: document.getElementById('context-menu'),
  moodIndicator: document.getElementById('mood-indicator'),
  moodEmoji: document.getElementById('mood-emoji'),
  particlesContainer: document.getElementById('particles-container'),
  clickEffect: document.getElementById('click-effect'),

  energyFill: document.getElementById('energy-fill'),
  hungerFill: document.getElementById('hunger-fill'),
  affectionFill: document.getElementById('affection-fill'),
  hungerIndicator: document.getElementById('hunger-indicator'),
  affectionIndicator: document.getElementById('affection-indicator'),
};

// ============================================
// 图片资源管理
// ============================================
const images = {
  idle: '../assets/pet_idle.png',
  happy: '../assets/pet_happy.png',
  sleepy: '../assets/pet_sleepy.png',
  walk: '../assets/pet_walk.png',
  love: '../assets/pet_love.png',
  thinking: '../assets/pet_thinking.png',
  bored: '../assets/pet_bored.png',
  sad: '../assets/pet_sad.png',
  point: '../assets/pet_pointing.png',
  tell: '../assets/pet_fortune_teller.png',
};

// 预加载所有图片
function preloadImages() {
  Object.values(images).forEach(src => {
    const img = new Image();
    img.src = src;
  });
}

// ============================================
// 拖拽系统
// ============================================
let dragStartX = 0;
let dragStartY = 0;

elements.characterWrapper.addEventListener('mousedown', (e) => {
  if (e.button === 0) { // 左键
    PetState.isDragging = true;
    dragStartX = e.screenX;
    dragStartY = e.screenY;

    // 停止散步
    if (PetState.isWalking) {
      stopWalking();
    }
  }
});

document.addEventListener('mousemove', (e) => {
  if (PetState.isDragging) {
    const deltaX = e.screenX - dragStartX;
    const deltaY = e.screenY - dragStartY;
    dragStartX = e.screenX;
    dragStartY = e.screenY;
    window.petAPI.dragWindow(deltaX, deltaY);
  }
});

document.addEventListener('mouseup', () => {
  if (PetState.isDragging) {
    PetState.isDragging = false;
  }
});

// ============================================
// 点击互动
// ============================================
let clickCount = 0;
let clickTimer = null;

elements.characterWrapper.addEventListener('click', (e) => {
  if (e.button !== 0) return;

  clickCount++;
  PetState.lastInteraction = Date.now();

  // 增加好感度
  PetState.affection = Math.min(100, PetState.affection + 2);
  updateEnergyDisplay();

  // 单击 - 摸摸头
  if (clickTimer) clearTimeout(clickTimer);
  clickTimer = setTimeout(() => {
    if (clickCount === 1) {
      petAction('pet');
    } else if (clickCount >= 2) {
      // 双击 - 特殊互动
      petAction('play');
    }
    clickCount = 0;
  }, 300);
});

// ============================================
// 右键菜单
// ============================================
elements.characterWrapper.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  window.petAPI.showContextMenu();
});

// (移除旧的 HTML 菜单事件监听)

// ============================================
// 互动动作
// ============================================
function petAction(action, data) {
  PetState.lastInteraction = Date.now();
  if (PetState.isWalking) stopWalking(true);

  let apologySpoken = false;

  // 如果原本是不开心或无聊，交互可以解除负面情绪
  if (PetState.mood === 'sad' || PetState.mood === 'bored') {
    if (action === 'pet') {
      speak('哼，现在知道来找宝宝啦？');
      setMood('idle');
      return;
    } else if (action === 'feed' || action === 'play') {
      speak('看在这个的份上，原谅小宝了~');
      setMood('happy');
      apologySpoken = true;
    } else if (action === 'walk') {
      setMood('idle');
    }
  }

  switch (action) {
    case 'pet':
      // 摸摸头
      if (PetState.energy < 20) {
        setMood('sleepy');
        speak('宝宝现在太累啦，一点力气都没有了...需要休息一下~');
        break;
      }
      const currentHourPet = new Date().getHours();
      if (currentHourPet >= 22 || currentHourPet < 6) {
        setMood('sleepy');
        speak('最爱小宝了，宝宝要睡觉叭~');
        break;
      }

      PetState.affection = Math.min(100, PetState.affection + 5);
      updateEnergyDisplay();
      playAnimation('shaking');
      if (!apologySpoken) {
        if (PetState.mood === 'idle' || PetState.mood === 'happy' || PetState.mood === 'love') {
          speak(getRandomDialogue('pet'));
        } else {
          // 在其他心情（思考、无聊、困等）下点击，只说对应心情的话
          speak(getRandomDialogue(PetState.mood));
        }
      }
      spawnParticles('heart', 3);
      break;

    case 'feed':
      // 喂食
      const currentHourFeed = new Date().getHours();
      if (currentHourFeed >= 22 || currentHourFeed < 6) {
        setMood('sleepy');
        const foodName = data || '好吃的';
        speak(`哇是${foodName}！好想吃哦...但是太晚啦小宝,我要乖乖睡觉不吃啦,mua~`);
        break;
      }
      if (PetState.mood === 'sleepy') {
        speak('zzZ... 吧唧吧唧... 睡着了，吃不下啦...');
        break;
      }

      PetState.hunger = Math.min(100, PetState.hunger + 30);
      PetState.affection = Math.min(100, PetState.affection + 5);
      PetState.energy = Math.min(100, PetState.energy + 10);
      updateEnergyDisplay();

      let foodEmoji = '🍰';
      let foodSpeech = '好耶！最喜欢吃东西啦~';

      if (data === '小蛋糕') { foodEmoji = '🍰'; foodSpeech = '哇！甜甜的小蛋糕，最爱小宝啦！'; }
      else if (data === '火鸡面') { foodEmoji = '🍝'; foodSpeech = '好辣好辣！但是好好吃！嘶哈~'; }
      else if (data === '辣条') { foodEmoji = '🌶️'; foodSpeech = '辣条宝宝好喜欢！'; }
      else if (data === '奶茶') { foodEmoji = '🧋'; foodSpeech = '吨吨吨...奶茶续命成功！'; }
      else if (data === '螺蛳粉') { foodEmoji = '🍜'; foodSpeech = '小宝怎么知道宝宝想吃螺蛳粉'; }
      else if (data === '雪糕') { foodEmoji = '🍦'; foodSpeech = '谢谢小宝的雪糕，开心~'; }

      if (!apologySpoken) speak(foodSpeech);
      spawnParticles('customFood', 5, foodEmoji);

      if (PetState.energy < 20) {
        playAnimation('breathing');
      } else {
        playAnimation('jump');
      }
      break;

    case 'play':
      // 玩耍
      if (PetState.mood === 'sleepy') {
        speak('zzZ... 宝宝困困，现在不想玩...');
        break;
      }
      if (PetState.energy < 20) {
        setMood('sleepy');
        speak('宝宝现在太累啦，一点力气都没有了...需要休息一下~');
        break;
      }
      const currentHourPlay = new Date().getHours();
      if (currentHourPlay >= 22 || currentHourPlay < 6) {
        setMood('sleepy');
        speak('今天好晚了小宝，宝宝好累想休息一下');
        break;
      }

      PetState.energy = Math.max(0, PetState.energy - 10);
      PetState.affection = Math.min(100, PetState.affection + 5);
      updateEnergyDisplay();
      setMood('happy');
      playAnimation('happy-jump');
      if (!apologySpoken) speak(getRandomDialogue('play'));
      spawnParticles('star', 5);
      break;
  }

  updateMoodIndicator();
}

// ============================================
// 心情系统
// ============================================
function setMood(mood, silent = false) {
  PetState.mood = mood;

  // 更新角色图片
  elements.petImage.src = images[mood] || images.idle;

  // 更新动画类
  const character = elements.character;
  character.className = 'character';

  switch (mood) {
    case 'idle':
      character.classList.add('breathing');
      break;
    case 'happy':
      character.classList.add('happy-jump');
      setTimeout(() => {
        character.classList.remove('happy-jump');
        character.classList.add('breathing');
      }, 800);
      break;
    case 'sleepy':
      character.classList.add('sleepy-sway');
      spawnParticles('zzz', 1);
      break;
    case 'love':
      character.classList.add('breathing');
      spawnParticles('heart', 5);
      break;
    case 'thinking':
      character.classList.add('breathing');
      break;
    case 'bored':
      character.classList.add('sleepy-sway');
      break;
    case 'sad':
      character.classList.add('shaking');
      setTimeout(() => {
        character.classList.remove('shaking');
        character.classList.add('breathing');
      }, 1000);
      break;
  }

  updateMoodIndicator();
  if (!silent) {
    speak(getRandomDialogue(mood));
  }
}

function updateMoodIndicator() {
  const emojiMap = {
    idle: '😊',
    happy: '🥰',
    sleepy: '😴',
    love: '💕',
    thinking: '🤔',
    walk: '🚶',
    bored: '😑',
    sad: '😠',
  };

  elements.moodEmoji.textContent = emojiMap[PetState.mood] || '😊';
}

// 情绪指示器点击 - 循环切换心情
elements.moodIndicator.addEventListener('click', () => {
  const currentHour = new Date().getHours();
  if (currentHour >= 22 || currentHour < 6) {
    if (PetState.mood !== 'sleepy') setMood('sleepy');
    return;
  }

  const moods = ['idle', 'happy', 'sleepy', 'love', 'thinking', 'bored', 'sad'];
  const currentIndex = moods.indexOf(PetState.mood);
  const nextMood = moods[(currentIndex + 1) % moods.length];
  setMood(nextMood);
});

// ============================================
// 对话系统
// ============================================
let speechTimeout = null;
let typewriterInterval = null;

function speak(text) {
  // 清除之前的对话
  if (speechTimeout) clearTimeout(speechTimeout);
  if (typewriterInterval) clearInterval(typewriterInterval);

  const bubble = elements.speechBubble;
  const textEl = elements.speechText;

  textEl.textContent = '';
  bubble.classList.remove('hidden');

  // 打字机效果
  let index = 0;
  typewriterInterval = setInterval(() => {
    if (index < text.length) {
      textEl.textContent += text[index];
      index++;
    } else {
      clearInterval(typewriterInterval);
    }
  }, 60);

  // 自动隐藏
  speechTimeout = setTimeout(() => {
    bubble.classList.add('hidden');
  }, Math.max(3000, text.length * 150));
}

function getRandomDialogue(category) {
  const pool = dialogues[category] || dialogues.idle;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ============================================
// 动画系统
// ============================================
function playAnimation(animClass) {
  const character = elements.character;

  // 移除之前的动画
  character.classList.remove('breathing', 'bouncing', 'shaking', 'happy-jump', 'sleepy-sway');

  // 强制重绘
  void character.offsetWidth;

  character.classList.add(animClass);

  // 动画结束后恢复呼吸动画
  setTimeout(() => {
    character.classList.remove(animClass);
    if (PetState.mood === 'sleepy') {
      character.classList.add('sleepy-sway');
    } else {
      character.classList.add('breathing');
    }
  }, 1000);
}

// ============================================
// 粒子系统
// ============================================
function spawnParticles(type, count, customEmoji) {
  const container = elements.particlesContainer;

  const emojis = {
    heart: ['♡', '♥', '💕', '💗', '💖'],
    star: ['✨', '⭐', '🌟', '💫', '✧'],
    food: ['🍰', '🍩', '🍪', '🍬', '🍭', '🧁'],
    zzz: ['Z', 'z', 'Z'],
    music: ['♪', '♫', '♬', '🎵'],
  };

  const particleEmojis = emojis[type] || emojis.star;

  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const particle = document.createElement('div');
      particle.className = `particle ${type === 'customFood' ? 'food' : type}`;

      if (type === 'customFood' && customEmoji) {
        particle.textContent = customEmoji;
      } else {
        particle.textContent = particleEmojis[Math.floor(Math.random() * particleEmojis.length)];
      }

      // 随机位置
      const x = 60 + Math.random() * 160;
      const y = 80 + Math.random() * 100;
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;

      // 随机大小
      const size = 14 + Math.random() * 12;
      particle.style.fontSize = `${size}px`;

      // 随机动画延迟
      particle.style.animationDelay = `${Math.random() * 0.3}s`;

      container.appendChild(particle);

      // 清理
      setTimeout(() => {
        particle.remove();
      }, 3000);
    }, i * 200);
  }
}

// ============================================
// 散步系统
// ============================================
let walkInterval = null;

function toggleWalking() {
  const currentHour = new Date().getHours();
  if (!PetState.isWalking && (currentHour >= 22 || currentHour < 6)) {
    setMood('sleepy');
    speak('今天好晚了小宝，我好累想休息一下');
    return;
  }

  if (PetState.isWalking) {
    stopWalking(false);
  } else {
    startWalking();
  }
}

function startWalking() {
  PetState.isWalking = true;
  PetState.mood = 'walk';

  elements.petImage.src = images.walk;
  elements.character.className = 'character walking';

  speak('出发散步啦~ ♪');
  updateMoodIndicator();

  // 散步体力消耗及奖励
  PetState.affection = Math.min(100, PetState.affection + 5);
  PetState.hunger = Math.max(0, PetState.hunger - 5);
  PetState.energy = Math.max(0, PetState.energy - 5);
  updateEnergyDisplay();

  const speed = PetState.settings.walkSpeed;

  walkInterval = setInterval(() => {
    const pos = window.petAPI.getWindowPosition();
    const screen = window.petAPI.getScreenSize();

    let newX = pos.x + (speed * PetState.walkDirection);

    // 到达边界时转向
    if (newX >= screen.width - 280) {
      PetState.walkDirection = -1;
      elements.character.classList.add('flip');
    } else if (newX <= 0) {
      PetState.walkDirection = 1;
      elements.character.classList.remove('flip');
    }

    window.petAPI.setWindowPosition(newX, pos.y);
  }, 30);
}

function stopWalking(silent = false) {
  PetState.isWalking = false;
  if (walkInterval) {
    clearInterval(walkInterval);
    walkInterval = null;
  }

  elements.character.classList.remove('walking', 'flip');
  setMood('idle');
  if (!silent) {
    speak('散步好累~宝宝要休息一下');
  }
}

// ============================================
// 自动行为系统
// ============================================

// 自动说话
function startAutoChat() {
  setInterval(() => {
    // 只在没有拖拽、没有显示气泡时自动说话
    if (PetState.isDragging) return;
    if (!elements.speechBubble.classList.contains('hidden')) return;

    // 睡觉时只说睡觉的话
    if (PetState.mood === 'sleepy') {
      speak(getRandomDialogue('sleepy'));
      return;
    }

    const timeSinceInteraction = Date.now() - PetState.lastInteraction;

    // 根据时间决定说什么
    if (timeSinceInteraction > 300000) { // 5分钟没互动
      speak(getRandomDialogue('idle'));
    } else if (PetState.hunger < 30) {
      speak(getRandomDialogue('hungry'));
    } else if (PetState.energy < 30) {
      speak(getRandomDialogue('tired'));
    } else {
      speak(getRandomDialogue(PetState.mood === 'walk' ? 'idle' : PetState.mood));
    }
  }, PetState.settings.chatFrequency);
}

// 自动状态变化
function startAutoStatus() {
  setInterval(() => {
    // 处理长时间未交互导致的心情下降
    const timeSinceInteraction = Date.now() - PetState.lastInteraction;
    const minutesIgnored = timeSinceInteraction / 60000;

    const currentHour = new Date().getHours();
    const isNight = currentHour >= 22 || currentHour < 6;
    const isDaytimeSleep = PetState.mood === 'sleepy' && !isNight;
    const isPlayingGame = window.GameLogic && window.GameLogic.isPlaying;

    // 如果不是正在拖拽/散步/睡觉/玩游戏，则应用冷落逻辑
    if (!PetState.isDragging && !PetState.isWalking && PetState.mood !== 'sleepy' && !isPlayingGame) {
      if (minutesIgnored >= 60 && PetState.mood !== 'sad') {
        setMood('sad');
        PetState.affection = Math.max(0, PetState.affection - 5);
      } else if (minutesIgnored >= 30 && minutesIgnored < 60 && PetState.mood !== 'bored' && PetState.mood !== 'sad') {
        setMood('bored');
        PetState.affection = Math.max(0, PetState.affection - 2);
      }
    }

    // 饱腹度、精力和好感度变化
    if (isDaytimeSleep) {
      PetState.hunger = Math.min(100, PetState.hunger + 5);
      PetState.energy = Math.min(100, PetState.energy + 5);
    } else if (isNight && PetState.mood === 'sleepy') {
      // 夜晚睡觉期间各项参数稳步恢复
      PetState.hunger = Math.min(100, PetState.hunger + 1);
      PetState.energy = Math.min(100, PetState.energy + 1);
      PetState.affection = Math.min(100, PetState.affection + 1);
    } else {
      PetState.hunger = Math.max(0, PetState.hunger - 1);

      if (PetState.isWalking) {
        PetState.energy = Math.max(0, PetState.energy - 2);
      } else if (PetState.mood === 'sad') {
        PetState.energy = Math.max(0, PetState.energy - 3);
      } else if (PetState.mood === 'bored') {
        PetState.energy = Math.max(0, PetState.energy - 2);
      } else {
        PetState.energy = Math.min(100, PetState.energy + 1);
      }
    }

    // 饥饿惩罚逻辑 (如果处于夜晚睡觉状态则不惩罚)
    if (!(isNight && PetState.mood === 'sleepy')) {
      if (PetState.hunger < 30) {
        PetState.energy = Math.max(0, PetState.energy - 5);
      }
      if (PetState.hunger < 10) {
        PetState.affection = Math.max(0, PetState.affection - 10);
      }
    }

    // 精力太低自动变困
    if (PetState.energy < 20 && PetState.mood !== 'sleepy') {
      setMood('sleepy');
    }

    // 到了晚上自动强制变困
    if (isNight && PetState.mood !== 'sleepy') {
      setMood('sleepy');
    }

    // 精力恢复后自动变回正常 (但如果是晚上就继续睡)
    if (PetState.energy > 50 && PetState.mood === 'sleepy' && !isNight) {
      setMood('idle');
    }

    // 走路时精力太低自动停止
    if (PetState.isWalking && PetState.energy < 10) {
      stopWalking(true);
      speak('宝宝太累了...走不动了...');
    }

    // 更新能量电池显示
    updateEnergyDisplay();
  }, 60000); // 每分钟更新
}

// 更新情绪圈与能量环UI
function updateEnergyDisplay() {
  const percent = PetState.energy;
  if (elements.moodIndicator) {
    elements.moodIndicator.setAttribute('data-value', percent);
  }
  if (elements.hungerIndicator) {
    elements.hungerIndicator.setAttribute('data-value', PetState.hunger);
  }
  if (elements.affectionIndicator) {
    elements.affectionIndicator.setAttribute('data-value', PetState.affection);
  }

  // 更新填充圆环进度（通过 offset 控制，从最上方顺时针减少）
  if (elements.energyFill) {
    const offset = -(100 - percent); // 负数偏移量使得圆环从头部（顺时针）开始缩减
    elements.energyFill.setAttribute('stroke-dashoffset', offset);

    // 根据电量变色：绿 → 黄 → 红
    let color;
    if (percent > 50) {
      color = '#34c759'; // 绿色
    } else if (percent > 20) {
      color = '#ffcc00'; // 黄色
    } else {
      color = '#ff3b30'; // 红色
    }
    elements.energyFill.style.stroke = color;
  }

  if (elements.hungerFill) {
    const hungerPercent = PetState.hunger;
    const hungerOffset = -(100 - hungerPercent);
    elements.hungerFill.setAttribute('stroke-dashoffset', hungerOffset);

    // 根据饱腹度变色：橙 → 绿 → 红
    let hungerColor;
    if (hungerPercent > 50) {
      hungerColor = '#ffcc00'; // 较高饱食度用黄色
    } else if (hungerPercent > 20) {
      hungerColor = '#ff9500'; // 中等用橙色
    } else {
      hungerColor = '#ff3b30'; // 危险用红色
    }
    elements.hungerFill.style.stroke = hungerColor;
  }

  if (elements.affectionFill) {
    const affectionPercent = PetState.affection;
    const affectionOffset = -(100 - affectionPercent);
    elements.affectionFill.setAttribute('stroke-dashoffset', affectionOffset);
  }
}

// 自动困觉粒子
function startSleepParticles() {
  setInterval(() => {
    if (PetState.mood === 'sleepy') {
      spawnParticles('zzz', 1);
    }
  }, 4000);
}

// 自动随机小动作
function startRandomActions() {
  setInterval(() => {
    if (PetState.isDragging || PetState.isWalking || PetState.mood === 'sleepy') return;

    const rand = Math.random();

    if (rand < 0.15) {
      // 小弹跳
      playAnimation('bouncing');
    } else if (rand < 0.25) {
      // 小摇晃
      playAnimation('shaking');
    }
  }, 15000);
}

// 喝水提醒（整点触发）
function startWaterReminder() {
  function triggerReminder() {
    // 晚上不提醒
    const currentHour = new Date().getHours();
    if (currentHour >= 22 || currentHour < 6) return;

    // 如果没有显示气泡，就提醒
    if (elements.speechBubble.classList.contains('hidden')) {
      speak(`已经 ${currentHour} 点整啦，小宝提醒您要记得喝水哦~`);
      setMood('point', true); // 确保不会被随机覆盖
    }
  }

  // 计算距离下一个整点还有多少毫秒
  const now = new Date();
  const nextHour = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0, 0);
  const delay = nextHour.getTime() - now.getTime();

  // 延迟到整点后，开始循环
  setTimeout(() => {
    triggerReminder();
    setInterval(triggerReminder, 3600000); // 之后每1小时触发
  }, delay);
}

// ============================================
// 位置重置
// ============================================
function resetPosition() {
  const screen = window.petAPI.getScreenSize();
  window.petAPI.setWindowPosition(screen.width - 350, screen.height - 370);
  speak('回来啦~');
}

// ============================================
// 时间感知
// ============================================
function checkTimeGreeting() {
  const hour = new Date().getHours();
  let greeting = '';

  if (hour >= 6 && hour < 9) {
    greeting = '早上好呀小宝！新的一天开始了~';
  } else if (hour >= 12 && hour < 14) {
    greeting = '中午好~宝宝记得吃午饭哦！';
  } else if (hour >= 18 && hour < 20) {
    greeting = '宝宝辛苦了一天了！';
  } else if (hour >= 22 || hour < 2) {
    greeting = '好晚了呢...小宝早点休息吧~';
    setMood('sleepy');
  } else if (hour >= 2 && hour < 6) {
    greeting = '小宝还没睡吗...要注意身体哦！';
    setMood('sleepy');
  }

  if (greeting) {
    setTimeout(() => speak(greeting), 2000);
  }
}

// ============================================
// 行为检查拦截器
// ============================================
function canDoAction() {
  if (PetState.isWalking) stopWalking(true);

  if (PetState.energy < 20) {
    setMood('sleepy');
    speak('宝宝现在太累啦，一点力气都没有了...需要休息一下~');
    return false;
  }
  const currentHour = new Date().getHours();
  if (currentHour >= 22 || currentHour < 6) {
    setMood('sleepy');
    speak('今天好晚了小宝，宝宝好累想休息一下');
    return false;
  }
  if (PetState.mood === 'sleepy') {
    speak('zzZ... 宝宝睡着啦，现在不能做这个哦~');
    return false;
  }
  return true;
}

// ============================================
// IPC 事件监听
// ============================================
window.petAPI.onSetMood((mood) => {
  if (!canDoAction()) return;
  setMood(mood);
});

window.petAPI.onToggleWalk(() => {
  toggleWalking();
});

window.petAPI.onSettingsUpdated((settings) => {
  Object.assign(PetState.settings, settings);
  applyPetSize();
});

window.petAPI.onActionPet(() => {
  petAction('pet');
});

window.petAPI.onActionFeed((foodName) => {
  petAction('feed', foodName);
});

window.petAPI.onActionPlay(() => {
  petAction('play');
});

function updateAffection(amount) {
  PetState.affection = Math.max(0, Math.min(100, PetState.affection + amount));
}

function consumeGameStats() {
  PetState.hunger = Math.max(0, PetState.hunger - 5);
  PetState.energy = Math.max(0, PetState.energy - 5);
  updateEnergyDisplay();
}

window.petAPI.onActionGameRPS(() => {
  if (!canDoAction()) return;
  if (window.GameLogic && window.GameLogic.isPlaying) return;
  PetState.lastInteraction = Date.now();
  consumeGameStats();
  const container = document.getElementById('game-ui-container');
  if (window.GameLogic) {
    window.GameLogic.startRPS(container, speak, setMood, updateAffection);
  }
});

window.petAPI.onActionGameFortune(() => {
  if (!canDoAction()) return;
  if (window.GameLogic && window.GameLogic.isPlaying) return;
  PetState.lastInteraction = Date.now();
  consumeGameStats();
  if (window.GameLogic) {
    window.GameLogic.playFortune(speak, setMood, updateAffection);
  }
});

window.petAPI.onActionGameChase(() => {
  if (!canDoAction()) return;
  if (window.GameLogic && window.GameLogic.isPlaying) return;
  PetState.lastInteraction = Date.now();
  consumeGameStats();
  if (window.GameLogic) {
    window.GameLogic.startChaseMouse(speak, setMood, updateAffection);
  }
});

window.petAPI.onActionGameCatch(() => {
  if (!canDoAction()) return;
  if (window.GameLogic && window.GameLogic.isPlaying) return;
  PetState.lastInteraction = Date.now();
  consumeGameStats();
  if (window.GameLogic) {
    window.GameLogic.startCatchGame(speak, setMood);
  }
});

// 唱歌功能
window.petAPI.onActionSing((songFile) => {
  if (!canDoAction()) return;
  if (window.AudioManager && window.AudioManager.isPlaying) return;
  PetState.lastInteraction = Date.now();
  if (window.AudioManager) {
    PetState.energy = Math.max(0, PetState.energy - 10);
    updateEnergyDisplay();
    window.AudioManager.play(songFile, speak, setMood);
  }
});

window.petAPI.onActionStopSing(() => {
  if (window.AudioManager) {
    window.AudioManager.stop();
    setMood('idle');
    speak('好吧，不唱了~');
  }
});

window.petAPI.onCatchEvent((data) => {
  if (data.type === 'good') {
    setMood('happy', true); // 静默改变心情，不说话
    playAnimation('bouncing');
    return; // 不说话
  }

  if (data.type === 'bad') {
    setMood('sad', true); // 静默改变心情，不说话
    playAnimation('shaking');
    return; // 不说话
  }

  if (data.type === 'end') {
    if (data.score > 0) {
      speak(`游戏结束啦！你接到了 ${data.score} 个金币，小宝好棒，好厉害❤`);
      setMood('happy', true);
    } else {
      speak(`游戏结束啦！下次也要加油哦~`);
      setMood('idle', true);
    }

    if (window.GameLogic) {
      window.GameLogic.isPlaying = false;
      if (window.GameLogic._catchTimeout) {
        clearTimeout(window.GameLogic._catchTimeout);
        window.GameLogic._catchTimeout = null;
      }
    }
    updateAffection(5);
  }
});

window.petAPI.onActionWalk(() => {
  if (!PetState.isWalking && !canDoAction()) return;
  toggleWalking();
});

window.petAPI.onActionMood((mood) => {
  if (!canDoAction()) return;
  setMood(mood);
});

window.petAPI.onActionResetPosition(() => {
  resetPosition();
});

// ============================================
// 鼠标悬停特效
// ============================================
elements.characterWrapper.addEventListener('mouseenter', () => {
  if (PetState.mood !== 'sleepy') {
    // 悬停时偶尔发出可爱的声音
    if (Math.random() < 0.3) {
      const sounds = ['嗯？', '~♡', '呀！', '嘿~'];
      speak(sounds[Math.floor(Math.random() * sounds.length)]);
    }
  }
});

// ============================================
// 初始化
// ============================================
function applyPetSize() {
  if (elements.characterWrapper) {
    elements.characterWrapper.style.transform = `scale(${PetState.settings.petSize || 1})`;
    elements.characterWrapper.style.transformOrigin = 'bottom center';
  }
}

function init() {
  preloadImages();

  // 获取全局设置
  const initialSettings = window.petAPI.getSettings();
  Object.assign(PetState.settings, initialSettings);
  applyPetSize();

  // 设置初始状态
  elements.character.classList.add('breathing');
  updateMoodIndicator();
  updateEnergyDisplay();

  // 启动自动系统
  startAutoChat();
  startAutoStatus();
  startSleepParticles();
  startRandomActions();
  startWaterReminder();

  // 时间问候
  checkTimeGreeting();

  // 初始问候
  setTimeout(() => {
    if (!elements.speechBubble.classList.contains('hidden')) return;
    const currentHour = new Date().getHours();
    if (currentHour >= 22 || currentHour < 6) return; // 晚上不进行打扰

    speak(getRandomDialogue('greeting'));
    spawnParticles('heart', 3);
  }, 1500);
}

// 启动！
init();
