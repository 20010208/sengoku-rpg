// キャラクター・アイテム・敵データ

const ITEMS = {
  potion:    { id: 'potion',    name: '傷薬',     desc: 'HP 80回復',          price: 50,  type: 'heal',    value: 80 },
  elixir:    { id: 'elixir',    name: '大回復薬', desc: 'HP 200回復',         price: 150, type: 'heal',    value: 200 },
  revive:    { id: 'revive',    name: '蘇生丹',   desc: '戦闘不能を復活',     price: 300, type: 'revive',  value: 50 },
  mpDrink:   { id: 'mpDrink',   name: '霊薬',     desc: 'MP 30回復',          price: 80,  type: 'mp',      value: 30 },
  ironSword: { id: 'ironSword', name: '鉄刀',     desc: '攻撃力 +15',         price: 200, type: 'weapon',  stat: 'atk', value: 15 },
  steelArmor:{ id: 'steelArmor',name: '鎧',       desc: '防御力 +10',         price: 180, type: 'armor',   stat: 'def', value: 10 },
  goldSword: { id: 'goldSword', name: '黄金刀',   desc: '攻撃力 +30',         price: 500, type: 'weapon',  stat: 'atk', value: 30 },
};

const SHOP_STAGES = {
  0: ['potion', 'mpDrink', 'ironSword'],
  1: ['potion', 'elixir', 'mpDrink', 'steelArmor'],
  2: ['elixir', 'revive', 'mpDrink', 'goldSword'],
  3: ['elixir', 'revive', 'goldSword', 'steelArmor'],
};

function createParty() {
  return [
    {
      id: 'nobunaga',
      name: '織田信長',
      icon: '⚔️',
      spriteId: 'nobunaga',
      img: 'images/nobunaga.png',
      lv: 1, exp: 0, expNext: 100,
      maxHp: 150, hp: 150,
      maxMp: 40,  mp: 40,
      baseAtk: 35, baseDef: 15,
      atkBonus: 0, defBonus: 0,
      weapon: null, armor: null,
      get atk() { return this.baseAtk + this.atkBonus; },
      get def() { return this.baseDef + this.defBonus; },
      skills: [
        { name: '天下布武', mpCost: 20, desc: '全体に大ダメージ', type: 'allAtk', power: 1.8 },
        { name: '鉄砲斉射', mpCost: 12, desc: '敵に強力な攻撃',   type: 'singleAtk', power: 2.0 },
      ],
    },
    {
      id: 'hideyoshi',
      name: '豊臣秀吉',
      icon: '🌟',
      spriteId: 'hideyoshi',
      img: 'images/hideyoshi.png',
      lv: 1, exp: 0, expNext: 100,
      maxHp: 120, hp: 120,
      maxMp: 60,  mp: 60,
      baseAtk: 25, baseDef: 12,
      atkBonus: 0, defBonus: 0,
      weapon: null, armor: null,
      get atk() { return this.baseAtk + this.atkBonus; },
      get def() { return this.baseDef + this.defBonus; },
      skills: [
        { name: '千成瓢箪', mpCost: 18, desc: '全体HP回復',       type: 'healAll', power: 60 },
        { name: '知略の策', mpCost: 10, desc: '1人のHP大回復',     type: 'healOne', power: 100 },
      ],
    },
    {
      id: 'ieyasu',
      name: '徳川家康',
      icon: '🛡️',
      spriteId: 'ieyasu',
      img: 'images/ieyasu.png',
      lv: 1, exp: 0, expNext: 100,
      maxHp: 180, hp: 180,
      maxMp: 30,  mp: 30,
      baseAtk: 28, baseDef: 22,
      atkBonus: 0, defBonus: 0,
      weapon: null, armor: null,
      get atk() { return this.baseAtk + this.atkBonus; },
      get def() { return this.baseDef + this.defBonus; },
      skills: [
        { name: '鉄壁の守り', mpCost: 15, desc: '全体の被ダメを半減（2ターン）', type: 'defend', power: 2 },
        { name: '堅忍不抜',   mpCost: 12, desc: '自身HP大回復 + 攻撃',           type: 'selfHealAtk', power: 1.0 },
      ],
    },
  ];
}

const ENEMY_DATA = [
  // ステージ0 清洲城（雑魚）
  { id: 'ashigaru',  name: '足軽',     icon: '🗡️', spriteId: 'soldier', maxHp: 60,  atk: 14, def: 4,  exp: 20,  gold: 15 },
  { id: 'samurai',   name: '武者',     icon: '⚔️', spriteId: 'soldier', maxHp: 90,  atk: 20, def: 8,  exp: 35,  gold: 25 },
  { id: 'cavalry',   name: '騎馬武者', icon: '🐴', spriteId: 'soldier', maxHp: 120, atk: 28, def: 10, exp: 50,  gold: 35 },
  { id: 'ninja',     name: '忍者',     icon: '🌑', spriteId: 'soldier', maxHp: 80,  atk: 35, def: 6,  exp: 55,  gold: 40 },
  { id: 'spearman',  name: '槍足軽',   icon: '🏴', spriteId: 'soldier', maxHp: 150, atk: 32, def: 14, exp: 70,  gold: 50 },
  { id: 'warlord',   name: '勇将',     icon: '🔱', spriteId: 'boss',    maxHp: 200, atk: 40, def: 18, exp: 100, gold: 70 },
  // ボス
  { id: 'saito',     name: '斎藤道三', icon: '👺', spriteId: 'boss', maxHp: 350, atk: 38, def: 16, exp: 200, gold: 150, isBoss: true,
    skills: [{ name: '蝮の毒牙', power: 1.8 }] },
  { id: 'takeda',    name: '武田信玄', icon: '🦅', spriteId: 'boss', maxHp: 500, atk: 50, def: 22, exp: 350, gold: 250, isBoss: true,
    skills: [{ name: '疾如風', power: 2.0 }, { name: '侵略如火', power: 1.5 }] },
  { id: 'uesugi',    name: '上杉謙信', icon: '⚡', spriteId: 'boss', maxHp: 480, atk: 55, def: 20, exp: 400, gold: 300, isBoss: true,
    skills: [{ name: '毘沙門天の怒り', power: 2.2 }] },
  { id: 'nobunagaFinal', name: '謎の武将', icon: '🌋', maxHp: 700, atk: 65, def: 28, exp: 600, gold: 500, isBoss: true,
    skills: [{ name: '覇王の剣', power: 2.5 }, { name: '天魔覇道', power: 1.8 }] },
];

function getEnemy(id) {
  const base = ENEMY_DATA.find(e => e.id === id);
  return Object.assign({}, base, { hp: base.maxHp });
}

function levelUp(char) {
  const msgs = [];
  while (char.exp >= char.expNext) {
    char.exp -= char.expNext;
    char.lv++;
    char.expNext = Math.floor(char.expNext * 1.4);
    char.maxHp    = Math.floor(char.maxHp * 1.12) + 10;
    char.hp       = char.maxHp;
    char.maxMp    = Math.floor(char.maxMp * 1.1) + 5;
    char.mp       = char.maxMp;
    char.baseAtk += 4;
    char.baseDef += 2;
    msgs.push(`${char.name} がLv${char.lv}になった！`);
  }
  return msgs;
}
