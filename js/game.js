// メインゲーム制御

const Game = (() => {
  let party = [];
  let inventory = {};
  let gold = 100;
  let currentStageId = 0;
  let clearedStageIds = [];
  let stageBattlesDone = 0;

  // ---------- 画面切替 ----------
  function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('screen-' + id).classList.add('active');
  }

  // ---------- ゲーム開始 ----------
  function startGame() {
    party = createParty();
    inventory = { potion: 3 };
    gold = 100;
    currentStageId = 0;
    clearedStageIds = [];
    stageBattlesDone = 0;
    showHome();
  }

  // ---------- ホーム ----------
  function showHome() {
    showScreen('home');
    updateHomeGold();
    updateHomePower();
    renderHomeStage();
  }

  function updateHomeGold() {
    const el = document.getElementById('home-gold-val');
    if (el) el.textContent = gold;
  }

  function updateHomePower() {
    const el = document.getElementById('home-power');
    if (!el) return;
    const power = party.reduce((sum, c) => sum + c.atk + c.def + Math.floor(c.maxHp / 10), 0);
    el.textContent = power;
  }

  function renderHomeStage() {
    const area = document.getElementById('home-stage');
    if (!area) return;
    area.innerHTML = '';
    party.forEach(c => {
      const wrap = document.createElement('div');
      wrap.className = 'home-char';
      const sprite = SPRITES.svgHTML(c.spriteId || c.id, 12);
      wrap.innerHTML = `
        ${sprite || `<span style="font-size:4rem">${c.icon}</span>`}
        <div class="home-char-name">${c.name}</div>
      `;
      area.appendChild(wrap);
    });
  }

  // ---------- マップ ----------
  function showMap() {
    showScreen('map');
    const stage = MAP_STAGES[currentStageId];
    document.getElementById('map-location-name').textContent = `現在地：${stage.name}`;
    renderMap(currentStageId, clearedStageIds);
    renderPartyStatus();

    const story = document.getElementById('story-box');
    story.textContent = stage.story;

    renderMapButtons();
  }

  function renderMapButtons() {
    const stage = MAP_STAGES[currentStageId];
    const btns = document.getElementById('map-buttons');
    btns.innerHTML = '';

    const battlesLeft = stage.battles - stageBattlesDone;
    const bossCleared = !stage.bossId || clearedStageIds.includes(currentStageId);

    if (battlesLeft > 0) {
      const btn = makeBtn(`⚔️ 戦闘（残り${battlesLeft}戦）`, startRandomBattle);
      btns.appendChild(btn);
    }

    if (battlesLeft === 0 && stage.bossId && !bossCleared) {
      const btn = makeBtn(`👺 大将戦：${getEnemy(stage.bossId).name}`, startBossBattle);
      btn.style.background = 'linear-gradient(135deg, #5a0000, #8b0000)';
      btn.style.borderColor = '#e74c3c';
      btns.appendChild(btn);
    }

    if (stage.hasShop) {
      const btn = makeBtn('🏪 市場へ', openShop);
      btns.appendChild(btn);
    }

    if (bossCleared && stage.nextId !== null) {
      const nextStage = MAP_STAGES[stage.nextId];
      const btn = makeBtn(`➡️ ${nextStage.name}へ進む`, () => advanceStage(stage.nextId));
      btn.style.borderColor = '#f0a500';
      btns.appendChild(btn);
    }

    if (stage.nextId === null && bossCleared) {
      const btn = makeBtn('🎉 天下統一！', showEnding);
      btns.appendChild(btn);
    }
  }

  function makeBtn(label, fn) {
    const btn = document.createElement('button');
    btn.className = 'btn-sub';
    btn.style.width = '100%';
    btn.style.padding = '10px';
    btn.style.fontSize = '0.95rem';
    btn.textContent = label;
    btn.addEventListener('click', fn);
    return btn;
  }

  function advanceStage(nextId) {
    currentStageId = nextId;
    stageBattlesDone = 0;
    const stage = MAP_STAGES[nextId];
    const story = document.getElementById('story-box');
    story.textContent = stage.preStory;
    setTimeout(showMap, 1800);
  }

  function renderPartyStatus() {
    const area = document.getElementById('party-status');
    area.innerHTML = '';
    party.forEach(c => {
      const isLow = c.hp / c.maxHp < 0.3;
      const div = document.createElement('div');
      div.className = 'party-member-status';
      div.innerHTML = `
        <span class="name">${c.name}</span>
        <span class="hp ${isLow ? 'low' : ''}"> HP ${c.hp}/${c.maxHp}</span>
        <span style="color:#5b9bd5"> MP ${c.mp}/${c.maxMp}</span>
        <span style="color:#f0a500"> Lv${c.lv}</span>
      `;
      area.appendChild(div);
    });
    const goldDiv = document.createElement('div');
    goldDiv.className = 'party-member-status';
    goldDiv.innerHTML = `<span style="color:#f0a500">💰 ${gold}</span>`;
    area.appendChild(goldDiv);
  }

  // ---------- バトル ----------
  function startRandomBattle() {
    const stage = MAP_STAGES[currentStageId];
    const enemyId = stage.enemies[Math.floor(Math.random() * stage.enemies.length)];
    startBattleWith(enemyId, false);
  }

  function startBossBattle() {
    const stage = MAP_STAGES[currentStageId];
    const story = document.getElementById('story-box');
    story.textContent = stage.preStory;
    setTimeout(() => startBattleWith(stage.bossId, true), 1500);
  }

  function startBattleWith(enemyId, isBoss) {
    showScreen('battle');
    document.getElementById('battle-log').innerHTML = '';
    const enemy = getEnemy(enemyId);
    Battle.init(party, enemy, (result) => onBattleEnd(result, isBoss));
  }

  function onBattleEnd(result, isBoss) {
    if (!result.won) {
      showScreen('gameover');
      return;
    }

    party.forEach(c => {
      if (c.hp > 0) {
        c.exp += result.exp;
        const msgs = levelUp(c);
        if (msgs.length > 0) {
          setTimeout(() => {
            const story = document.getElementById('story-box');
            story.textContent = msgs.join('\n');
          }, 100);
        }
      }
    });
    gold += result.gold;
    updateHomeGold();

    if (isBoss) {
      clearedStageIds.push(currentStageId);
    } else {
      stageBattlesDone++;
    }

    showMap();
  }

  // ---------- ショップ ----------
  function openShop() {
    showScreen('shop');
    document.getElementById('shop-gold').textContent = `所持金：${gold} 両`;
    const itemsEl = document.getElementById('shop-items');
    itemsEl.innerHTML = '';

    const shopIdx = Math.min(currentStageId, Object.keys(SHOP_STAGES).length - 1);
    const ids = SHOP_STAGES[shopIdx] || SHOP_STAGES[0];

    ids.forEach(id => {
      const item = ITEMS[id];
      const row = document.createElement('div');
      row.className = 'shop-item';

      const info = document.createElement('div');
      info.className = 'shop-item-info';
      info.innerHTML = `<div class="item-name">${item.name}</div><div class="item-desc">${item.desc}</div>`;

      const right = document.createElement('div');
      right.style.display = 'flex';
      right.style.alignItems = 'center';
      right.style.gap = '8px';

      const price = document.createElement('span');
      price.className = 'shop-item-price';
      price.textContent = `${item.price} 両`;

      const btn = document.createElement('button');
      btn.className = 'btn-sub';
      btn.textContent = '購入';
      btn.addEventListener('click', () => buyItem(id, btn));

      right.appendChild(price);
      right.appendChild(btn);
      row.appendChild(info);
      row.appendChild(right);
      itemsEl.appendChild(row);
    });
  }

  function buyItem(id, btn) {
    const item = ITEMS[id];
    if (gold < item.price) {
      btn.textContent = '所持金不足';
      setTimeout(() => { btn.textContent = '購入'; }, 1200);
      return;
    }
    gold -= item.price;
    document.getElementById('shop-gold').textContent = `所持金：${gold} 両`;
    updateHomeGold();

    if (item.type === 'weapon') {
      party.forEach(c => { c.atkBonus += item.value; });
      btn.textContent = '装備済';
    } else if (item.type === 'armor') {
      party.forEach(c => { c.defBonus += item.value; });
      btn.textContent = '装備済';
    } else {
      inventory[id] = (inventory[id] || 0) + 1;
      btn.textContent = `購入(${inventory[id]})`;
    }
  }

  function closeShop() {
    showHome();
  }

  // ---------- エンディング ----------
  function showEnding() {
    showScreen('ending');
    document.getElementById('ending-text').textContent =
      '信長は京都に入り、天下に号令した。\n長き戦の末、ついに戦国の世に終止符が打たれた。\n\n「天下布武」──その夢、ここに成就せり。';
  }

  // ---------- 公開API ----------
  function getInventory() { return inventory; }
  function useItem(id) {
    if (inventory[id] > 0) inventory[id]--;
  }

  // ---------- イベント ----------
  document.getElementById('btn-start').addEventListener('click', startGame);
  document.getElementById('btn-retry').addEventListener('click', startGame);
  document.getElementById('btn-shop-close').addEventListener('click', closeShop);
  document.getElementById('btn-ending-title').addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-home-map').addEventListener('click', showMap);
  document.getElementById('btn-home-shop').addEventListener('click', openShop);
  document.getElementById('btn-home-title').addEventListener('click', () => showScreen('title'));
  document.getElementById('btn-map-home').addEventListener('click', showHome);

  return { getInventory, useItem };
})();
