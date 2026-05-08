// マップ・ストーリーデータ

const MAP_STAGES = [
  {
    id: 0,
    name: '清洲城',
    x: 12, y: 70,
    story: '尾張の国、清洲城。信長は天下統一の野望を胸に、初陣へと臨む。',
    preStory: '「尾張のうつけと呼ばれようとも、この天下は余が獲る！」\n──織田信長',
    enemies: ['ashigaru', 'samurai'],
    bossId: null,
    battles: 2,
    nextId: 1,
    hasShop: true,
  },
  {
    id: 1,
    name: '稲葉山城',
    x: 30, y: 50,
    story: '美濃の斎藤道三が支配する稲葉山城。蝮と恐れられた猛将が待ち受ける。',
    preStory: '「蝮の道三め。奇策で天下を狙うとは片腹痛い…」\n──織田信長',
    enemies: ['cavalry', 'ninja'],
    bossId: 'saito',
    battles: 3,
    nextId: 2,
    hasShop: true,
  },
  {
    id: 2,
    name: '長篠',
    x: 50, y: 65,
    story: '甲斐の虎・武田信玄の軍勢が迫る長篠。鉄砲隊で迎え撃つ決戦の地。',
    preStory: '「火縄銃三千挺、騎馬軍団を止めてみせよう」\n──織田信長',
    enemies: ['spearman', 'cavalry'],
    bossId: null,
    battles: 3,
    nextId: 3,
    hasShop: false,
  },
  {
    id: 3,
    name: '甲府',
    x: 62, y: 45,
    story: '武田信玄の本拠地・甲府。疾如風の猛攻が信長を試す。',
    preStory: '「風林火山…その旗を今こそ打ち砕く！」\n──織田信長',
    enemies: ['warlord', 'cavalry'],
    bossId: 'takeda',
    battles: 3,
    nextId: 4,
    hasShop: true,
  },
  {
    id: 4,
    name: '春日山城',
    x: 50, y: 25,
    story: '越後の龍・上杉謙信が守る春日山城。毘沙門天の化身と恐れられる武将との戦い。',
    preStory: '「毘沙門天の加護があろうとも、鉄砲の前には敵うまい」\n──織田信長',
    enemies: ['warlord', 'ninja'],
    bossId: 'uesugi',
    battles: 3,
    nextId: 5,
    hasShop: true,
  },
  {
    id: 5,
    name: '京都',
    x: 30, y: 15,
    story: '天下の中心・京都。謎の覇者が最後の壁として立ちはだかる。',
    preStory: '「ここが最後の戦場。天下統一はすぐそこだ！」\n──織田信長',
    enemies: ['warlord', 'warlord'],
    bossId: 'nobunagaFinal',
    battles: 3,
    nextId: null,
    hasShop: false,
  },
];

function renderMap(currentStageId, clearedIds) {
  const visual = document.getElementById('map-visual');
  visual.innerHTML = '';

  const w = visual.clientWidth  || 600;
  const h = visual.clientHeight || 400;

  // ルートライン
  for (let i = 0; i < MAP_STAGES.length - 1; i++) {
    const s = MAP_STAGES[i];
    const t = MAP_STAGES[i + 1];
    const x1 = s.x / 100 * w;
    const y1 = s.y / 100 * h;
    const x2 = t.x / 100 * w;
    const y2 = t.y / 100 * h;
    const len = Math.hypot(x2 - x1, y2 - y1);
    const angle = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI;
    const line = document.createElement('div');
    line.className = 'map-line';
    line.style.cssText = `left:${x1}px;top:${y1}px;width:${len}px;transform:rotate(${angle}deg);`;
    visual.appendChild(line);
  }

  // ノード
  MAP_STAGES.forEach(stage => {
    const node = document.createElement('div');
    node.className = 'map-node';
    if (stage.id === currentStageId) node.classList.add('current');
    if (clearedIds.includes(stage.id)) node.classList.add('cleared');

    const px = stage.x / 100 * w;
    const py = stage.y / 100 * h;
    node.style.cssText = `left:${px - 24}px;top:${py - 24}px;`;

    node.innerHTML = `
      <div class="node-dot"></div>
      <div class="node-name">${stage.name}</div>
    `;
    visual.appendChild(node);
  });
}
