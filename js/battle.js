// バトルシステム（フィールド型UI）

const Battle = (() => {
  let state = null;
  let onEnd = null;
  let defendActive = false;
  let selectedCharIdx = 0;
  let waitingSkillTarget = false;

  function init(party, enemy, callback) {
    state = {
      party,
      enemy: Object.assign({}, enemy),
      turn: 0,
      phase: 'playerTurn',
    };
    onEnd = callback;
    defendActive = false;
    selectedCharIdx = party.findIndex(c => c.hp > 0);
    waitingSkillTarget = false;
    document.getElementById('battle-log').innerHTML = '';
    renderBattlefield();
    addLog(`⚔ ${enemy.name} が現れた！`, '');
    renderSkillBar();
    updateCharLabel();
  }

  // ===== フィールド描画 =====

  function renderBattlefield() {
    renderFieldParty();
    renderFieldEnemy();
  }

  function renderFieldParty() {
    const side = document.getElementById('bf-party');
    side.innerHTML = '';
    state.party.forEach((c, i) => {
      const hpPct = Math.max(0, c.hp / c.maxHp * 100);
      const isLow = c.hp / c.maxHp < 0.3;
      const isSelected = i === selectedCharIdx;
      const isDead = c.hp <= 0;

      const unit = document.createElement('div');
      unit.className = 'char-unit' + (isSelected ? ' selected' : '') + (isDead ? ' dead' : '');
      unit.dataset.idx = i;

      const spriteHTML = SPRITES.svgHTML(c.spriteId || c.id, 7);

      unit.innerHTML = `
        <div class="char-unit-info">
          <div class="char-unit-name-tag">${c.name} Lv${c.lv}</div>
          <div class="char-unit-hp-bar">
            <div class="char-unit-hp-fill ${isLow ? 'low' : ''}" style="width:${hpPct}%"></div>
          </div>
        </div>
        <div class="char-unit-sprite">${spriteHTML || c.icon}</div>
        ${isSelected ? '<div class="char-unit-glow"></div>' : ''}
      `;

      if (!isDead) unit.addEventListener('click', () => selectChar(i));
      side.appendChild(unit);
    });
  }

  function renderFieldEnemy() {
    const side = document.getElementById('bf-enemy');
    side.innerHTML = '';
    const e = state.enemy;
    const hpPct = Math.max(0, e.hp / e.maxHp * 100);
    const ps = e.isBoss ? 12 : 9;
    const spriteHTML = SPRITES.svgHTML(e.spriteId || 'soldier', ps);

    const unit = document.createElement('div');
    unit.className = 'enemy-unit' + (e.isBoss ? ' boss' : '');
    unit.innerHTML = `
      <div class="enemy-unit-name-tag">${e.name}${e.isBoss ? ' 【大将】' : ''}</div>
      <div class="enemy-unit-sprite" id="enemy-sprite-el">${spriteHTML || `<span style="font-size:5rem">${e.icon}</span>`}</div>
      <div class="enemy-unit-hp-wrap">
        <div class="enemy-unit-hp-bar">
          <div class="enemy-unit-hp-fill" style="width:${hpPct}%"></div>
        </div>
        <div class="enemy-unit-hp-text">HP ${e.hp} / ${e.maxHp}</div>
      </div>
    `;
    side.appendChild(unit);
  }

  // ===== キャラ選択 =====

  function selectChar(idx) {
    if (state.phase !== 'playerTurn') return;
    if (state.party[idx].hp <= 0) return;
    if (waitingSkillTarget) {
      executeSkillOnTarget(idx);
      return;
    }
    selectedCharIdx = idx;
    renderFieldParty();
    renderSkillBar();
    updateCharLabel();
  }

  function updateCharLabel() {
    const el = document.getElementById('bf-char-name');
    if (!el) return;
    const c = state.party[selectedCharIdx];
    if (c) el.textContent = `行動: ${c.name}  HP ${c.hp}/${c.maxHp}  MP ${c.mp}/${c.maxMp}`;
  }

  // ===== スキルバー =====

  function renderSkillBar() {
    const area = document.getElementById('battle-commands');
    area.innerHTML = '';
    if (state.phase !== 'playerTurn') return;
    const char = state.party[selectedCharIdx];
    if (!char || char.hp <= 0) return;

    [
      { icon: '⚔', label: '攻撃',     fn: cmdAttack },
      { icon: '✨', label: '必殺技',   fn: cmdSkill },
      { icon: '🧪', label: 'アイテム', fn: cmdItem },
      { icon: '🛡', label: '防御',     fn: cmdDefend },
    ].forEach(({ icon, label, fn }) => {
      area.appendChild(makeSkillBtn(icon, label, fn));
    });
  }

  function makeSkillBtn(icon, label, fn, disabled = false) {
    const btn = document.createElement('button');
    btn.className = 'skill-btn';
    btn.disabled = disabled;
    btn.innerHTML = `
      <div class="skill-btn-circle">${icon}</div>
      <div class="skill-btn-label">${label}</div>
    `;
    if (!disabled) btn.addEventListener('click', fn);
    return btn;
  }

  // ===== コマンド =====

  function cmdAttack() {
    if (state.phase !== 'playerTurn') return;
    const char = state.party[selectedCharIdx];
    const dmg = calcDamage(char.atk, state.enemy.def);
    state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
    addLog(`${char.name} の攻撃！ ${state.enemy.name} に ${dmg} ダメージ！`, 'damage');
    animateEnemy();
    showDmgFloat(dmg, 'enemy', 'damage');
    renderFieldEnemy();
    if (state.enemy.hp <= 0) { endBattle(true); return; }
    nextTurn();
  }

  function cmdSkill() {
    if (state.phase !== 'playerTurn') return;
    const char = state.party[selectedCharIdx];
    const area = document.getElementById('battle-commands');
    area.innerHTML = '';

    char.skills.forEach(sk => {
      const canUse = char.mp >= sk.mpCost;
      area.appendChild(makeSkillBtn('✨', `${sk.name} MP${sk.mpCost}`, () => useSkill(sk), !canUse));
    });
    area.appendChild(makeSkillBtn('↩', '戻る', renderSkillBar));
  }

  function useSkill(skill) {
    const char = state.party[selectedCharIdx];
    if (char.mp < skill.mpCost) return;
    char.mp -= skill.mpCost;
    addLog(`✨ ${char.name} の ${skill.name}！`, 'skill');

    if (skill.type === 'allAtk' || skill.type === 'singleAtk') {
      const dmg = Math.floor(calcDamage(char.atk, state.enemy.def) * skill.power);
      state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
      addLog(`${state.enemy.name} に ${dmg} ダメージ！`, 'damage');
      animateEnemy();
      showDmgFloat(dmg, 'enemy', 'skill');
    } else if (skill.type === 'healAll') {
      state.party.forEach(c => {
        if (c.hp > 0) {
          const heal = skill.power + Math.floor(Math.random() * 20);
          c.hp = Math.min(c.maxHp, c.hp + heal);
          addLog(`${c.name} のHP が ${heal} 回復！`, 'heal');
          showDmgFloat(heal, 'party', 'heal', c);
        }
      });
    } else if (skill.type === 'healOne') {
      waitingSkillTarget = { skill };
      addLog('回復対象の武将を選んでください', '');
      document.getElementById('battle-commands').innerHTML =
        '<div style="color:var(--gold);font-size:0.85rem;padding:10px;text-align:center">武将をタップ</div>';
      return;
    } else if (skill.type === 'defend') {
      defendActive = true;
      addLog(`${char.name} が守りを固めた！（被ダメ半減）`, 'skill');
    } else if (skill.type === 'selfHealAtk') {
      const heal = Math.floor(char.maxHp * 0.3);
      char.hp = Math.min(char.maxHp, char.hp + heal);
      addLog(`${char.name} のHP が ${heal} 回復！`, 'heal');
      showDmgFloat(heal, 'party', 'heal', char);
      const dmg = Math.floor(calcDamage(char.atk, state.enemy.def) * skill.power);
      state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
      addLog(`${state.enemy.name} に ${dmg} ダメージ！`, 'damage');
      animateEnemy();
      showDmgFloat(dmg, 'enemy', 'damage');
    }

    renderBattlefield();
    if (state.enemy.hp <= 0) { endBattle(true); return; }
    nextTurn();
  }

  function executeSkillOnTarget(idx) {
    const { skill } = waitingSkillTarget;
    const target = state.party[idx];
    if (target.hp <= 0) { addLog('その武将は戦闘不能です', ''); return; }
    const heal = skill.power + Math.floor(Math.random() * 30);
    target.hp = Math.min(target.maxHp, target.hp + heal);
    addLog(`${target.name} のHP が ${heal} 回復！`, 'heal');
    showDmgFloat(heal, 'party', 'heal', target);
    waitingSkillTarget = false;
    renderBattlefield();
    nextTurn();
  }

  function cmdItem() {
    if (state.phase !== 'playerTurn') return;
    const inv = Game.getInventory();
    const keys = Object.keys(inv).filter(k => inv[k] > 0 && ITEMS[k].type !== 'weapon' && ITEMS[k].type !== 'armor');
    const area = document.getElementById('battle-commands');
    area.innerHTML = '';

    if (keys.length === 0) {
      addLog('使えるアイテムがない', '');
      renderSkillBar();
      return;
    }

    keys.forEach(k => {
      const item = ITEMS[k];
      area.appendChild(makeSkillBtn('💊', `${item.name} x${inv[k]}`, () => {
        if (item.type === 'heal') {
          const t = state.party.find(c => c.hp > 0 && c.hp < c.maxHp) || state.party.find(c => c.hp > 0);
          if (!t) return;
          t.hp = Math.min(t.maxHp, t.hp + item.value);
          addLog(`${t.name} のHP が ${item.value} 回復！`, 'heal');
          showDmgFloat(item.value, 'party', 'heal', t);
          Game.useItem(k);
        } else if (item.type === 'mp') {
          const t = state.party.find(c => c.hp > 0);
          if (!t) return;
          t.mp = Math.min(t.maxMp, t.mp + item.value);
          addLog(`${t.name} のMP が ${item.value} 回復！`, 'skill');
          Game.useItem(k);
        } else if (item.type === 'revive') {
          const dead = state.party.find(c => c.hp <= 0);
          if (!dead) { addLog('戦闘不能の武将がいない', ''); return; }
          dead.hp = Math.floor(dead.maxHp * 0.5);
          addLog(`${dead.name} が復活！`, 'heal');
          Game.useItem(k);
        }
        renderBattlefield();
        nextTurn();
      }));
    });
    area.appendChild(makeSkillBtn('↩', '戻る', renderSkillBar));
  }

  function cmdDefend() {
    if (state.phase !== 'playerTurn') return;
    const char = state.party[selectedCharIdx];
    defendActive = true;
    addLog(`${char.name} が守りを固めた！（このターン被ダメ半減）`, 'skill');
    nextTurn();
  }

  // ===== ターン管理 =====

  function nextTurn() {
    state.phase = 'enemyTurn';
    document.getElementById('battle-commands').innerHTML =
      '<div style="color:var(--text-dim);font-size:0.82rem;padding:10px;text-align:center">敵のターン…</div>';
    setTimeout(enemyTurn, 750);
  }

  function enemyTurn() {
    const e = state.enemy;
    const alive = state.party.filter(c => c.hp > 0);
    if (alive.length === 0) { endBattle(false); return; }

    const target = alive[Math.floor(Math.random() * alive.length)];
    let dmg, logMsg;

    if (e.skills && e.skills.length > 0 && Math.random() < 0.3) {
      const sk = e.skills[Math.floor(Math.random() * e.skills.length)];
      dmg = Math.floor(calcDamage(e.atk, target.def) * sk.power);
      logMsg = `👺 ${e.name} の ${sk.name}！`;
    } else {
      dmg = calcDamage(e.atk, target.def);
      logMsg = `👺 ${e.name} の攻撃！`;
    }

    if (defendActive) dmg = Math.floor(dmg / 2);
    target.hp = Math.max(0, target.hp - dmg);
    addLog(`${logMsg} ${target.name} に ${dmg} ダメージ！`, 'enemy');
    animateParty(target);
    showDmgFloat(dmg, 'party', 'damage', target);

    defendActive = false;
    renderBattlefield();

    if (state.party.every(c => c.hp <= 0)) {
      setTimeout(() => endBattle(false), 600);
      return;
    }

    selectedCharIdx = state.party.findIndex(c => c.hp > 0);
    state.phase = 'playerTurn';
    updateCharLabel();
    renderSkillBar();
  }

  function endBattle(won) {
    state.phase = 'end';
    document.getElementById('battle-commands').innerHTML = '';
    if (won) {
      addLog(`🎉 ${state.enemy.name} を倒した！`, 'skill');
      addLog(`経験値 ${state.enemy.exp} 獲得！  金 ${state.enemy.gold} 獲得！`, 'heal');
      setTimeout(() => onEnd({ won: true, exp: state.enemy.exp, gold: state.enemy.gold }), 1000);
    } else {
      addLog('……武将たちは力尽きた', 'enemy');
      setTimeout(() => onEnd({ won: false }), 1200);
    }
  }

  // ===== ユーティリティ =====

  function calcDamage(atk, def) {
    const base = Math.max(1, atk - Math.floor(def * 0.6));
    return base + Math.floor(Math.random() * Math.floor(base * 0.3));
  }

  function addLog(msg, cls) {
    const log = document.getElementById('battle-log');
    const line = document.createElement('div');
    line.className = 'log-line ' + cls;
    line.textContent = msg;
    log.appendChild(line);
    log.scrollTop = log.scrollHeight;
  }

  function animateEnemy() {
    const el = document.getElementById('enemy-sprite-el');
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  function animateParty(char) {
    const idx = state.party.indexOf(char);
    const units = document.querySelectorAll('.char-unit');
    if (units[idx]) {
      units[idx].classList.remove('flash');
      void units[idx].offsetWidth;
      units[idx].classList.add('flash');
    }
  }

  function showDmgFloat(value, targetType, cls, charRef) {
    const field = document.getElementById('bf-field');
    if (!field) return;

    let targetEl;
    if (targetType === 'enemy') {
      targetEl = document.querySelector('.enemy-unit-sprite') || document.querySelector('.enemy-unit');
    } else {
      const idx = charRef ? state.party.indexOf(charRef) : selectedCharIdx;
      const units = document.querySelectorAll('.char-unit');
      targetEl = units[idx] || units[0];
    }
    if (!targetEl) return;

    const fieldRect = field.getBoundingClientRect();
    const tRect = targetEl.getBoundingClientRect();

    const el = document.createElement('div');
    el.className = `dmg-float ${cls}`;
    el.textContent = cls === 'heal' ? `+${value}` : `-${value}`;
    el.style.left = (tRect.left - fieldRect.left + tRect.width * 0.3 + Math.random() * 20 - 10) + 'px';
    el.style.top  = (tRect.top - fieldRect.top + 10) + 'px';

    field.appendChild(el);
    setTimeout(() => el.remove(), 1200);
  }

  return { init };
})();
