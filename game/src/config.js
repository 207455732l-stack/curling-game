// config.js — constants, difficulties, modes and bilingual strings.
// One job: everything tunable lives here, no game logic.
export const SHEET = {
  width: 720,          // logical sheet width (px in canvas space)
  height: 1180,
  houseR: 150,         // 12-foot ring radius, logical px
  buttonR: 14,
  stoneR: 20,
  hogY: 300,           // hog line: stones stopping below it are burned
  hackY: 1120,         // delivery hack (throw line)
  teeY: 180,           // button / tee line
};
export const PHYSICS = {
  friction: 150,       // px/s^2 base deceleration (full power stops just past the house)
  sweepFriction: 85,   // while sweeping
  spinCurve: 26,       // px/s^2 lateral accel per unit spin
  maxSpeed: 620,       // px/s at full power
  minSpeed: 180,
  restitution: 0.82,
};
export const DIFFS = {
  easy:      { label: 'Easy',      aimErr: 58, powerErr: 0.16, thinkMs: 700 },
  normal:    { label: 'Normal',    aimErr: 34, powerErr: 0.10, thinkMs: 900 },
  hard:      { label: 'Hard',      aimErr: 18, powerErr: 0.06, thinkMs: 1100 },
  legend:    { label: 'Legend',    aimErr: 8,  powerErr: 0.03, thinkMs: 1300 },
};
export const TOURNAMENT = [
  { name: 'Polaris',  diff: 'normal', ice: 'normal' },
  { name: 'Glacier',  diff: 'hard',   ice: 'fast' },
  { name: 'Aurora',   diff: 'legend', ice: 'fast' },
];
export const CHALLENGE = [
  { name: 'First Draw',    target: 1, stones: 2, note: 'Land one stone in the house.' },
  { name: 'Guard Wall',    target: 1, stones: 3, note: 'Guard, then draw behind it.' },
  { name: 'Double Takeout',target: 2, stones: 3, note: 'Knock two rivals out of the house.' },
  { name: 'Button Shot',   target: 1, stones: 2, note: 'Stop within 0.4 m of the button.' },
  { name: 'Freeze',        target: 1, stones: 3, note: 'Freeze onto the rival stone.' },
  { name: 'Champion End',  target: 2, stones: 4, note: 'Score two in one end.' },
];
// I18N: every visible string goes through t(). No external fonts, no network.
export const STRINGS = {
  en: {
    title: 'CURLING', sub: 'Ice · Stone · Glory',
    vsCpu: 'Vs Computer', twoPlayer: 'Two Players', tournament: 'Tournament', challenge: 'Challenge',
    start: 'Start match', difficulty: 'Difficulty', ends: 'Ends', stones: 'Stones / end',
    play: 'Play', how: 'How to play', sound: 'Sound', lang: '中文',
    aim: 'Drag the sheet to aim · spin ← →', power: 'Hold THROW to charge, release to throw',
    sweep: 'SWEEP', throw: 'THROW', coach: 'Coach', tip: 'Tip',
    you: 'You', cpu: 'CPU', p1: 'Red', p2: 'Yellow',
    end: 'End', score: 'Score', hammer: 'Hammer', ice: 'Ice',
    slow: 'Slow', normalIce: 'Normal', fast: 'Fast',
    winRate: 'Win rate', counting: 'counting', draw: 'Draw', guard: 'Guard', takeout: 'Takeout',
    great: 'Great shot!', good: 'Good shot', ok: 'On the sheet', miss: 'Missed',
    burned: 'Burned — short of the hog line!', out: 'Out of play',
    endScore: 'End score', final: 'Final', champion: 'CHAMPION!', win: 'You win!', lose: 'CPU wins',
    drawGame: 'Draw game', again: 'Play again', menu: 'Menu', resume: 'Resume', pause: 'Pause',
    replay: 'Replay', next: 'Next end', nextRound: 'Next round', nextStage: 'Next stage',
    stage: 'Stage', round: 'Round', quarter: 'Quarter-final', semi: 'Semi-final', finalRound: 'Final',
    coachDraw: 'Draw to the button — soft power, no spin.',
    coachGuard: 'Guard in front of the house to protect your stone.',
    coachTakeout: 'Takeout! Aim at the rival stone, full power.',
    coachFreeze: 'Freeze onto the rival stone — gentle power.',
    howText: '1 Drag to aim. 2 Pick spin. 3 Hold THROW to charge power, release to throw. 4 Hold SWEEP while sliding to go further and straighter. Stones stopping short of the hog line are burned. Closest stones in the house score.',
  },
  zh: {
    title: '冰壶', sub: '冰 · 壶 · 荣耀',
    vsCpu: '对战电脑', twoPlayer: '双人对战', tournament: '锦标赛', challenge: '挑战赛',
    start: '开始比赛', difficulty: '难度', ends: '局数', stones: '每局壶数',
    play: '开始', how: '玩法', sound: '音效', lang: 'EN',
    aim: '拖动冰面瞄准 · 旋转 ← →', power: '按住投壶蓄力，松开投出',
    sweep: '擦冰', throw: '投壶', coach: '教练', tip: '建议',
    you: '你', cpu: '电脑', p1: '红方', p2: '黄方',
    end: '局', score: '比分', hammer: '后手', ice: '冰面',
    slow: '慢冰', normalIce: '常速', fast: '快冰',
    winRate: '胜率', counting: '得分', draw: '进营', guard: '占位', takeout: '击打',
    great: '漂亮！', good: '好球', ok: '在冰面上', miss: '没进',
    burned: '犯规——没过前掷线！', out: '出界',
    endScore: '本局得分', final: '最终', champion: '冠军！', win: '你赢了！', lose: '电脑获胜',
    drawGame: '平局', again: '再来一局', menu: '主菜单', resume: '继续', pause: '暂停',
    replay: '回放', next: '下一局', nextRound: '下一轮', nextStage: '下一关',
    stage: '关', round: '轮', quarter: '四分之一决赛', semi: '半决赛', finalRound: '决赛',
    coachDraw: '进营打到圆心——轻力，不旋转。',
    coachGuard: '在圆垒前占位，保护你的壶。',
    coachTakeout: '击打！瞄准对方的壶，全力投。',
    coachFreeze: '轻轻贴住对方的壶——轻力。',
    howText: '1 拖动瞄准。2 选择旋转。3 按住投壶蓄力，松开投出。4 滑行时按住擦冰可以更远更直。没过前掷线的壶犯规出局。圆垒里离圆心最近的壶得分。',
  },
};
export function t(lang, key) { return (STRINGS[lang] && STRINGS[lang][key]) || STRINGS.en[key] || key; }
