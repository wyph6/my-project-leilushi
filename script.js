function svgPortrait({ emoji = "🀄", top = "#38425a", bottom = "#151a27", label = "角色" }) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'>
  <defs>
    <linearGradient id='g' x1='0' x2='0' y1='0' y2='1'>
      <stop offset='0%' stop-color='${top}'/>
      <stop offset='100%' stop-color='${bottom}'/>
    </linearGradient>
  </defs>
  <rect width='120' height='120' fill='url(#g)'/>
  <circle cx='60' cy='46' r='28' fill='rgba(255,255,255,0.08)'/>
  <text x='60' y='58' font-size='34' text-anchor='middle'>${emoji}</text>
  <rect x='8' y='86' width='104' height='24' rx='6' fill='rgba(0,0,0,0.35)'/>
  <text x='60' y='102' font-size='12' fill='#f9e6b1' text-anchor='middle'>${label}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function arenaTexture(c1, c2, mark = "秘境") {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1000 220'>
    <defs>
      <linearGradient id='bg' x1='0' x2='1' y1='0' y2='1'>
        <stop offset='0%' stop-color='${c1}'/>
        <stop offset='100%' stop-color='${c2}'/>
      </linearGradient>
    </defs>
    <rect width='1000' height='220' fill='url(#bg)'/>
    <g opacity='0.22' fill='none' stroke='#fff1c7' stroke-width='3'>
      <path d='M40,170 C150,20 270,20 380,170'/>
      <path d='M330,170 C440,20 560,20 670,170'/>
      <path d='M620,170 C730,20 850,20 960,170'/>
    </g>
    <text x='500' y='136' text-anchor='middle' font-size='68' fill='rgba(255,244,206,0.25)'>${mark}</text>
  </svg>`;
  return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}")`;
}

const player = {
  name: "云游侠客",
  portrait: svgPortrait({ emoji: "🗡️", top: "#2f4f75", bottom: "#152131", label: "云游侠客" }),
};

const cardPool = [
  { name: "墨剑·断潮", cost: 1, school: "墨", text: "造成4伤害；若本回合已打出木系牌，额外+2。", art: "⚔️", play: (s) => { let d = 4; if (s.turnSchools.has("木")) d += 2; damageEnemy(s, d, "墨锋斩潮"); s.turnSchools.add("墨"); } },
  { name: "青囊·回春", cost: 1, school: "木", text: "恢复4生命并抽1张牌。", art: "🍃", play: (s) => { s.player.hp = Math.min(s.player.maxHp, s.player.hp + 4); drawCard(s, 1); log(s, "青囊流转，生机复苏。", "win"); s.turnSchools.add("木"); } },
  { name: "鎏金符炮", cost: 2, school: "金", text: "造成7伤害；若上一张为墨系，费用-1。", art: "💥", getDynamicCost: (s) => (s.lastSchool === "墨" ? 1 : 2), play: (s) => { damageEnemy(s, 7, "鎏金符炮轰鸣"); s.turnSchools.add("金"); } },
  { name: "山海契灵", cost: 2, school: "木", text: "获得4护甲，下回合额外+1法力。", art: "🦌", play: (s) => { s.player.armor += 4; s.player.nextTurnBonusMana += 1; log(s, "契灵护体，灵气汇聚。", "win"); s.turnSchools.add("木"); } },
  { name: "龙脉激荡", cost: 3, school: "金", text: "造成10伤害；若本回合已打出3系牌，改为14。", art: "🐉", play: (s) => { const d = s.turnSchools.size >= 3 ? 14 : 10; damageEnemy(s, d, "龙脉激荡"); s.turnSchools.add("金"); } },
  { name: "玄冰诀", cost: 2, school: "水", text: "造成5伤害，并使敌方下次技能伤害-2。", art: "❄️", play: (s) => { damageEnemy(s, 5, "寒潮封脉"); s.enemy.debuffAttack = (s.enemy.debuffAttack || 0) + 2; s.turnSchools.add("水"); } },
  { name: "离火印", cost: 2, school: "火", text: "造成6伤害；若目标已受伤，改为8。", art: "🔥", play: (s) => { const d = s.enemy.hp < s.enemy.maxHp ? 8 : 6; damageEnemy(s, d, "离火焚印"); s.turnSchools.add("火"); } },
  { name: "百工机巧", cost: 1, school: "金", text: "抽2张牌，弃1张随机手牌。", art: "⚙️", play: (s) => { drawCard(s, 2); if (s.hand.length > 0) { const i = Math.floor(Math.random() * s.hand.length); const dropped = s.hand.splice(i, 1)[0]; s.discardPile.push(dropped); log(s, `机巧失衡，弃掉【${dropped.name}】。`, "lose"); } s.turnSchools.add("金"); } },
  { name: "潮生符", cost: 1, school: "水", text: "获得2护甲并抽1张牌。", art: "🌊", play: (s) => { s.player.armor += 2; drawCard(s, 1); s.turnSchools.add("水"); } },
  { name: "赤羽箭阵", cost: 3, school: "火", text: "造成11伤害。", art: "🏹", play: (s) => { damageEnemy(s, 11, "赤羽齐发"); s.turnSchools.add("火"); } },
];

const bossNamePool = [
  "河西盗首", "敦煌怨灵", "楼兰机关将", "昆仑雪魈", "祁连狼王", "大漠祭司", "玄沙蛊母", "龙门石像鬼", "蜀山叛徒", "赤水火灵",
  "九黎战傀", "幽都摆渡人", "太行魇虎", "青城剑癫", "五毒巫君", "寒渊夜叉", "雷泽狂将", "百越蛇祖", "北境骨将", "长安幻戏师",
  "苗疆蛊皇", "蓬莱镜妖", "罗浮云僧", "岷江水伯", "泰岳石灵", "白山魈母", "江南画皮", "赤壁亡魂", "沙海巡天隼", "阴山夜王",
  "终南墨傀", "西陵兵主", "海国鲛将", "星陨术师", "终焉·蚩尤残影",
];

const bossArchetypes = [
  {
    title: "血怒型",
    colors: ["#5b1f1f", "#2a0f0f"],
    emoji: "🩸",
    skillName: "狂血怒斩",
    skill: (s, b) => {
      const dmg = 5 + Math.floor((b.maxHp - b.hp) / 8);
      enemyStrike(s, dmg, `${b.name}施展【狂血怒斩】`);
    },
  },
  {
    title: "御甲型",
    colors: ["#2f3f63", "#182035"],
    emoji: "🛡️",
    skillName: "玄甲壁垒",
    skill: (s, b) => {
      b.armor += 5;
      log(s, `${b.name}施展【玄甲壁垒】，获得5点护甲。`);
    },
  },
  {
    title: "咒术型",
    colors: ["#4a2c68", "#1b1130"],
    emoji: "🔮",
    skillName: "噬灵咒",
    skill: (s, b) => {
      const dmg = 4;
      enemyStrike(s, dmg, `${b.name}施展【噬灵咒】`);
      b.hp = Math.min(b.maxHp, b.hp + 3);
      log(s, `${b.name}吸取灵机，恢复3生命。`);
    },
  },
  {
    title: "连击型",
    colors: ["#5a4b19", "#29200d"],
    emoji: "⚡",
    skillName: "疾风连突",
    skill: (s, b) => {
      enemyStrike(s, 3, `${b.name}第一击命中`);
      if (!s.gameOver) enemyStrike(s, 3, `${b.name}第二击追身`);
    },
  },
  {
    title: "寒潮型",
    colors: ["#22526d", "#112633"],
    emoji: "🧊",
    skillName: "寒霜缚脉",
    skill: (s, b) => {
      enemyStrike(s, 4, `${b.name}施展【寒霜缚脉】`);
      s.player.maxMana = Math.max(1, s.player.maxMana - 1);
      s.player.mana = Math.min(s.player.mana, s.player.maxMana);
      log(s, "你的经脉受阻，下回合法力上限-1。", "lose");
    },
  },
  {
    title: "焚炎型",
    colors: ["#6a2d16", "#2a1108"],
    emoji: "🔥",
    skillName: "焚野烈息",
    skill: (s, b) => {
      enemyStrike(s, 6, `${b.name}喷吐【焚野烈息】`);
    },
  },
];

const state = {
  player: { hp: 48, maxHp: 48, mana: 3, maxMana: 3, armor: 0, nextTurnBonusMana: 0 },
  bossJourney: [],
  enemy: null,
  hand: [],
  drawPile: [],
  discardPile: [],
  stage: 0,
  gameOver: false,
  turnSchools: new Set(),
  lastSchool: null,
};

const boardLog = document.getElementById("boardLog");
const playerStatus = document.getElementById("playerStatus");
const enemyStatus = document.getElementById("enemyStatus");
const handEl = document.getElementById("hand");
const deckList = document.getElementById("deckList");
const nodesEl = document.getElementById("nodes");
const arenaTextureEl = document.getElementById("arenaTexture");

function buildRandomJourney() {
  const pool = bossNamePool.filter((n) => n !== "终焉·蚩尤残影");
  const shuffled = shuffle([...pool]).slice(0, 7);
  const list = [...shuffled, "终焉·蚩尤残影"];
  return list.map((name, idx) => {
    const arch = bossArchetypes[idx % bossArchetypes.length];
    const maxHp = 26 + idx * 5 + Math.floor(Math.random() * 6);
    const baseAttack = 5 + Math.floor(idx / 2);
    return {
      name,
      maxHp,
      hp: maxHp,
      baseAttack,
      armor: 0,
      debuffAttack: 0,
      archetype: arch.title,
      skillName: arch.skillName,
      skill: arch.skill,
      portrait: svgPortrait({ emoji: arch.emoji, top: arch.colors[0], bottom: arch.colors[1], label: name }),
      texture: arenaTexture(arch.colors[0], arch.colors[1], arch.title),
    };
  });
}

function init() {
  state.drawPile = shuffle(Array.from({ length: 3 }).flatMap(() => cardPool.map((c) => ({ ...c }))));
  state.discardPile = [];
  state.hand = [];
  state.stage = 0;
  state.gameOver = false;
  state.lastSchool = null;
  state.turnSchools.clear();
  state.player = { hp: 48, maxHp: 48, mana: 3, maxMana: 3, armor: 0, nextTurnBonusMana: 0 };
  state.bossJourney = buildRandomJourney();
  boardLog.innerHTML = "";
  renderDeck();
  startStage();
}

function startStage() {
  if (state.stage >= state.bossJourney.length) {
    state.gameOver = true;
    state.enemy = null;
    log(state, "你已踏平秘境，诸邪退散！", "win");
    render();
    return;
  }
  const boss = state.bossJourney[state.stage];
  state.enemy = {
    ...boss,
    hp: boss.maxHp,
    armor: 0,
    debuffAttack: 0,
  };
  state.player.armor = 0;
  state.player.maxMana = Math.min(10, 3 + Math.floor(state.stage / 2));
  state.player.mana = state.player.maxMana;
  state.turnSchools.clear();
  drawCard(state, 5, true);
  log(state, `你遭遇【${state.enemy.name}】（${state.enemy.archetype}），技能：${state.enemy.skillName}。`);
  updateNodes();
  render();
}

function drawCard(s, count = 1, clearHand = false) {
  if (clearHand) s.hand = [];
  for (let i = 0; i < count; i++) {
    if (s.drawPile.length === 0) {
      s.drawPile = shuffle(s.discardPile);
      s.discardPile = [];
      if (s.drawPile.length === 0) return;
    }
    s.hand.push(s.drawPile.pop());
  }
}

function playCard(idx) {
  if (state.gameOver || !state.enemy) return;
  const card = state.hand[idx];
  const cost = card.getDynamicCost ? card.getDynamicCost(state) : card.cost;
  if (cost > state.player.mana) {
    log(state, `法力不足，无法打出【${card.name}】。`, "lose");
    render();
    return;
  }
  state.player.mana -= cost;
  card.play(state);
  state.lastSchool = card.school;
  state.discardPile.push(card);
  state.hand.splice(idx, 1);

  if (state.enemy.hp <= 0) {
    log(state, `你击败了【${state.enemy.name}】！`, "win");
    state.stage += 1;
    updateNodes();
  }
  render();
}

function endTurn() {
  if (state.gameOver || !state.enemy || state.enemy.hp <= 0) return;

  const base = Math.max(0, state.enemy.baseAttack - (state.enemy.debuffAttack || 0));
  enemyStrike(state, base, `${state.enemy.name}发起普通攻击`);
  state.enemy.debuffAttack = 0;
  if (!state.gameOver && Math.random() < 0.7) state.enemy.skill(state, state.enemy);

  if (state.player.hp <= 0) {
    state.gameOver = true;
    log(state, "你倒在了秘境深处。", "lose");
    render();
    return;
  }

  state.player.maxMana = Math.min(10, state.player.maxMana + state.player.nextTurnBonusMana);
  state.player.nextTurnBonusMana = 0;
  state.player.mana = state.player.maxMana;
  state.turnSchools.clear();
  drawCard(state, 1);
  render();
}

function enemyStrike(s, amount, text) {
  const dmg = Math.max(0, amount - s.player.armor);
  s.player.armor = Math.max(0, s.player.armor - amount);
  s.player.hp -= dmg;
  log(s, `${text}，造成${dmg}点伤害。`, dmg > 0 ? "lose" : "");
}

function damageEnemy(s, amount, text) {
  const real = Math.max(0, amount - s.enemy.armor);
  s.enemy.armor = Math.max(0, s.enemy.armor - amount);
  s.enemy.hp -= real;
  log(s, `${text}，对敌人造成${real}点伤害。`, "win");
}

function log(s, text, cls = "") {
  const p = document.createElement("p");
  p.className = `log-line ${cls}`;
  p.textContent = text;
  boardLog.prepend(p);
}

function updateNodes() {
  const items = [...nodesEl.children];
  items.forEach((el, i) => {
    el.classList.remove("active", "cleared");
    if (i < state.stage) el.classList.add("cleared");
    else if (i === state.stage) el.classList.add("active");
  });
}

function renderDeck() {
  deckList.innerHTML = "";
  cardPool.forEach((c) => {
    const li = document.createElement("li");
    li.textContent = `${c.name}（${c.school}系）`;
    deckList.appendChild(li);
  });

  nodesEl.innerHTML = "";
  state.bossJourney.forEach((e, idx) => {
    const node = document.createElement("div");
    node.className = "node";
    node.style.backgroundImage = e.texture;
    node.textContent = `${idx + 1}. ${e.name}`;
    nodesEl.appendChild(node);
  });
  updateNodes();
}

function renderCharacterPanel(el, role) {
  if (!role) {
    el.textContent = "暂无角色";
    return;
  }
  el.innerHTML = `
    <img class="portrait" src="${role.portrait}" alt="${role.name}立绘" />
    <div>
      <strong>${role.name}</strong><br>
      生命：${role.hp}/${role.maxHp}<br>
      ${role.mana !== undefined ? `法力：${role.mana}/${role.maxMana}<br>` : `护甲：${role.armor}<br>`}
      ${role.skillName ? `技能：${role.skillName}` : `护甲：${role.armor}`}
    </div>
  `;
}

function render() {
  renderCharacterPanel(playerStatus, {
    name: player.name,
    portrait: player.portrait,
    hp: state.player.hp,
    maxHp: state.player.maxHp,
    mana: state.player.mana,
    maxMana: state.player.maxMana,
    armor: state.player.armor,
  });

  if (state.enemy) {
    renderCharacterPanel(enemyStatus, state.enemy);
    arenaTextureEl.style.backgroundImage = state.enemy.texture;
  } else {
    enemyStatus.textContent = "暂无敌人";
    arenaTextureEl.style.backgroundImage = arenaTexture("#253651", "#121a28", "通关");
  }

  handEl.innerHTML = "";
  state.hand.forEach((card, idx) => {
    const tpl = document.getElementById("cardTemplate").content.cloneNode(true);
    const btn = tpl.querySelector(".card");
    const cost = card.getDynamicCost ? card.getDynamicCost(state) : card.cost;
    tpl.querySelector(".art").src = svgPortrait({ emoji: card.art, top: "#3d4e72", bottom: "#1a2030", label: card.school + "系" });
    tpl.querySelector(".name").textContent = card.name;
    tpl.querySelector(".cost").textContent = `消耗：${cost} · ${card.school}系`;
    tpl.querySelector(".text").textContent = card.text;
    btn.disabled = state.gameOver || !state.enemy || state.enemy.hp <= 0;
    btn.addEventListener("click", () => playCard(idx));
    handEl.appendChild(tpl);
  });

  document.getElementById("nextNodeBtn").disabled = !(state.enemy && state.enemy.hp <= 0) || state.gameOver;
  document.getElementById("endTurnBtn").disabled = state.gameOver || !state.enemy || state.enemy.hp <= 0;
}

document.getElementById("endTurnBtn").addEventListener("click", endTurn);
document.getElementById("restartBtn").addEventListener("click", init);
document.getElementById("nextNodeBtn").addEventListener("click", () => {
  if (state.enemy && state.enemy.hp <= 0 && !state.gameOver) startStage();
});

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

init();
