const container = document.getElementById('game-container');
const scoreSpan = document.getElementById('score');

let score = 0;
let items = [];
let gameActive = true;
let lastTime = performance.now();
const GAME_DURATION = 20000; // 20 seconds
const GAME_START_TIME = performance.now();

// Item types
const ITEM_TYPES = [
  { emoji: '💰', type: 'coin', speed: 3, prob: 0.6 },
  { emoji: '🍰', type: 'cake', speed: 2, prob: 0.2 },
  { emoji: '💣', type: 'bomb', speed: 4, prob: 0.2 }
];

function spawnItem() {
  if (!gameActive) return;
  
  const rand = Math.random();
  let selectedType = ITEM_TYPES[0];
  let probSum = 0;
  for (const t of ITEM_TYPES) {
    probSum += t.prob;
    if (rand <= probSum) {
      selectedType = t;
      break;
    }
  }

  const el = document.createElement('div');
  el.className = 'falling-item';
  el.textContent = selectedType.emoji;
  
  const x = Math.random() * (window.innerWidth - 40);
  const y = -50;
  
  el.style.transform = `translate(${x}px, ${y}px)`;
  container.appendChild(el);

  items.push({
    el,
    x,
    y,
    type: selectedType.type,
    speed: selectedType.speed + Math.random() * 2 // slight random speed
  });

  // Schedule next spawn
  const nextSpawnTime = 300 + Math.random() * 500;
  setTimeout(spawnItem, nextSpawnTime);
}

function checkCollision(itemRect, petBounds) {
  if (!petBounds) return false;
  
  // petBounds has {x, y, width, height}
  // Let's create a smaller hitbox in the center of the pet window (assumed 200x200)
  const hitBox = {
    x: petBounds.x + 60,
    y: petBounds.y + 60,
    width: petBounds.width - 120,
    height: petBounds.height - 80
  };

  return (
    itemRect.x < hitBox.x + hitBox.width &&
    itemRect.x + itemRect.width > hitBox.x &&
    itemRect.y < hitBox.y + hitBox.height &&
    itemRect.y + itemRect.height > hitBox.y
  );
}

function gameLoop(time) {
  if (!gameActive) return;

  const deltaTime = time - lastTime;
  lastTime = time;

  const petBounds = window.petAPI.getPetBounds();

  for (let i = items.length - 1; i >= 0; i--) {
    const item = items[i];
    item.y += item.speed * (deltaTime / 16); // normalize speed
    
    item.el.style.transform = `translate(${item.x}px, ${item.y}px)`;

    // Simple bounds for the item (roughly 32x32)
    const itemRect = { x: item.x, y: item.y, width: 32, height: 32 };

    if (checkCollision(itemRect, petBounds)) {
      // Hit!
      if (item.type === 'coin' || item.type === 'cake') {
        score += 10;
        window.petAPI.sendCatchEvent({ type: 'good', score });
      } else if (item.type === 'bomb') {
        score -= 5;
        window.petAPI.sendCatchEvent({ type: 'bad', score });
      }
      
      scoreSpan.textContent = score;
      item.el.remove();
      items.splice(i, 1);
    } else if (item.y > window.innerHeight) {
      // Out of bounds
      item.el.remove();
      items.splice(i, 1);
    }
  }

  if (time - GAME_START_TIME >= GAME_DURATION) {
    endGame();
  } else {
    requestAnimationFrame(gameLoop);
  }
}

function endGame() {
  gameActive = false;
  window.petAPI.sendCatchEvent({ type: 'end', score });
  
  // Show end text
  const endText = document.createElement('div');
  endText.style.position = 'absolute';
  endText.style.top = '50%';
  endText.style.left = '50%';
  endText.style.transform = 'translate(-50%, -50%)';
  endText.style.fontSize = '48px';
  endText.style.color = '#ff69b4';
  endText.style.fontWeight = 'bold';
  endText.style.textShadow = '2px 2px 4px rgba(0,0,0,0.3)';
  endText.textContent = `游戏结束！得分: ${score}`;
  container.appendChild(endText);

  setTimeout(() => {
    window.petAPI.closeOverlay();
  }, 3000);
}

// Start
setTimeout(spawnItem, 1000);
requestAnimationFrame(gameLoop);
