// Names, costs and effects checked against the official 17-item list on 2026-12-18.
// Effects below are player-facing summaries. Original descriptions are linked at sourceUrl.
// Attack categories are omitted where official data does not supply one.
const data=[
  {
    "id": "133017",
    "name": "迅雷之形",
    "cost": 1,
    "cooldownValue": 30,
    "features": [
      "提速8秒",
      "免减速"
    ],
    "use": [],
    "position": "召张楚岚提速，追人、拉距离，顺便省垫步体力。",
    "effect": "移速变为250%，效果期间不受减速影响。",
    "trigger": "主动召请后获得加速。",
    "avoid": "提速不等于无敌，也不会替你攻击。",
    "counter": "对面有范围控制时，别一头冲进去。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133017.json",
    "sourceUpdated": "2026-10-27",
    "date": "2026-12-18"
  },
  {
    "id": "133041",
    "name": "九地之力",
    "cost": 2,
    "cooldownValue": 40,
    "features": [
      "立即回满体力",
      "强化回体7秒"
    ],
    "use": [],
    "position": "回满体力，接下来回体更快，防御时也能回。",
    "effect": "立即回满体力；随后7秒回复速度变为1.5倍，防御中也能回复。",
    "trigger": "主动召请后回复体力。",
    "avoid": "回的是体力，不是炁；也没有攻击能力。",
    "counter": "别把补体力当成能直接打断对手的反打。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133041.json",
    "sourceUpdated": "2026-10-27",
    "date": "2026-12-18"
  },
  {
    "id": "133026",
    "name": "不摇碧莲",
    "cost": 2,
    "cooldownValue": 40,
    "features": [
      "提前诱饵"
    ],
    "use": [],
    "position": "提前召张楚岚当诱饵，吸引对手的身外身攻击。",
    "effect": "在场期间吸引对手身外身的攻击；部分已经启动的追击不再换目标。",
    "trigger": "预判对手准备召请，提前放诱饵。",
    "avoid": "别等对手追击已经启动，才当救命键按。",
    "counter": "能否吸引取决于对手身外身的追击阶段。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133026.json",
    "sourceUpdated": "2026-11-04",
    "date": "2026-12-18"
  },
  {
    "id": "133043",
    "name": "氓魂",
    "cost": 1,
    "cooldownValue": 30,
    "features": [
      "慢追踪",
      "可打倒地"
    ],
    "use": [],
    "position": "放一团慢慢追人的鬼火，跟着它往前压。",
    "effect": "薛幡释放追踪鬼火；命中有短暂僵直，也能攻击倒地目标。",
    "trigger": "主动召请；鬼火碰到对手才造成伤害与僵直。",
    "avoid": "鬼火飞得慢，别当瞬发打断用。",
    "counter": "对手有时间应对，跟进时看好他的走位。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133043.json",
    "sourceUpdated": "2026-11-04",
    "date": "2026-12-18"
  },
  {
    "id": "133038",
    "name": "锤砰砰",
    "cost": 2,
    "cooldownValue": 40,
    "features": [
      "预先等待8秒",
      "受击僵直触发"
    ],
    "use": [],
    "position": "先召憨蛋儿等着，你挨打僵直时，他会赶过去抡锤。",
    "effect": "等待期间召请人进入受击僵直，触发抡锤与砸击，可攻击倒地目标。",
    "trigger": "必须先召请，等待期间受击才触发锤击。",
    "avoid": "不是你一按就立刻砸，也不是免伤。",
    "counter": "对手能防住锤击；第二段被防御会触发解招。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133038.json",
    "sourceUpdated": "2026-10-27",
    "date": "2026-12-18"
  },
  {
    "id": "133031",
    "name": "怒夫三拳",
    "cost": 1,
    "cooldownValue": 30,
    "features": [
      "近身三拳",
      "末段击飞"
    ],
    "use": [],
    "position": "张楚岚快速打三拳，近身抢一手，最后一拳把人打飞。",
    "effect": "三段金光拳，末段击飞。",
    "trigger": "主动召请，靠近对手时更容易接上攻击。",
    "avoid": "别把最后一拳的距离当成整套的距离。",
    "counter": "末段击飞后落地快，想续连招得跟紧。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133031.json",
    "sourceUpdated": "2026-11-04",
    "date": "2026-12-18"
  },
  {
    "id": "133024",
    "name": "水银泻地",
    "cost": 2,
    "cooldownValue": 40,
    "features": [
      "命中减速5秒"
    ],
    "use": [],
    "position": "阴雷长鞭命中后减速，给你追人和调整距离的机会。",
    "effect": "张灵玉挥鞭，命中后使目标5秒内减速50%。",
    "trigger": "鞭击先命中，才会挂上减速。",
    "avoid": "不是召请就让全场敌人减速。",
    "counter": "远距离打空就没有减速，先看好对手方向。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133024.json",
    "sourceUpdated": "2026-10-21",
    "date": "2026-12-18"
  },
  {
    "id": "133021",
    "name": "神机如花阵",
    "cost": 3,
    "cooldownValue": 50,
    "features": [
      "三只索敌",
      "可打倒地"
    ],
    "use": [],
    "position": "三只如花慢慢索敌再开炮，拿火力掩护进攻。",
    "effect": "三只如花缓慢移动，向范围内目标炮击；可打倒地目标，每只开炮后消散。",
    "trigger": "召请后等待如花移动、索敌与开炮。",
    "avoid": "需要索敌时间，不是按下就保证打中。",
    "counter": "每只只打一炮，别等炮击结束还把它当掩护。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133021.json",
    "sourceUpdated": "2026-10-21",
    "date": "2026-12-18"
  },
  {
    "id": "133016",
    "name": "小白长虫·雷旋",
    "cost": 3,
    "cooldownValue": 50,
    "features": [
      "命中吸附",
      "末段高击飞"
    ],
    "use": [],
    "position": "小白长虫追击后在身前盘旋，命中有吸附，末段击飞。",
    "effect": "先使目标进入站立姿态，再持续盘旋打击；末段有较高击飞。",
    "trigger": "主动召请，盘旋命中后衔接进攻。",
    "avoid": "要等打中再跟进，别只看到召请就交后续技能。",
    "counter": "最后击飞较高，接招先看目标落点。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133016.json",
    "sourceUpdated": "2026-10-28",
    "date": "2026-12-18"
  },
  {
    "id": "133015",
    "name": "乱金柝",
    "cost": 3,
    "cooldownValue": 50,
    "features": [
      "定身3秒"
    ],
    "use": [],
    "position": "王也开阵定身，抓住阵内对手的空档再出手。",
    "effect": "奇门局内敌人定身3秒；绝技命中会解除定身。",
    "trigger": "目标要在阵内，且不处于投技、无敌或绝技非收招阶段。",
    "avoid": "不能拿它硬控无敌中的对手。",
    "counter": "定身结束会接着原动作行动，别忘了准备应对。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133015.json",
    "sourceUpdated": "2025-06-30",
    "date": "2026-12-18"
  },
  {
    "id": "133011",
    "name": "离字·遁地麒麟",
    "cost": 1,
    "cooldownValue": 30,
    "features": [
      "火脉前行",
      "可打倒地"
    ],
    "use": [],
    "position": "诸葛观放遁地火脉，能打倒地目标，用来补追击。",
    "effect": "火脉沿敌人方向前行，可命中倒地目标。",
    "trigger": "主动召请，等火脉到达目标位置。",
    "avoid": "距离越远越要预留火脉前行的时间。",
    "counter": "对手不会原地等，别照着旧位置接后续。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133011.json",
    "sourceUpdated": "2025-08-26",
    "date": "2026-12-18"
  },
  {
    "id": "133010",
    "name": "小白长虫·雷降",
    "cost": 3,
    "cooldownValue": 50,
    "features": [
      "持续追踪",
      "从上方轰击"
    ],
    "use": [],
    "position": "小白长虫追着对手，最后从天上劈下来。",
    "effect": "持续追踪目标，使其进入站立姿态后从上方轰击。",
    "trigger": "主动召请，追踪完成后发动落雷。",
    "avoid": "追踪强也不等于必中。",
    "counter": "对手能在落雷前应对，盯住他最后的动作。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133010.json",
    "sourceUpdated": "2026-10-21",
    "date": "2026-12-18"
  },
  {
    "id": "133007",
    "name": "八门搬运·瞬形",
    "cost": 1,
    "cooldownValue": 25,
    "features": [
      "定向瞬移",
      "普攻重置"
    ],
    "use": [],
    "position": "沿摇杆方向瞬移，主动中断动作，还能把普攻重置回第一段。",
    "effect": "可中断除受击、投技、绝技外的动作，并重置普攻段数。",
    "trigger": "召请时用摇杆指定方向。",
    "avoid": "不能拿来中断受击、投技或绝技。",
    "counter": "位移结束没有无敌，落点选不好照样挨打。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133007.json",
    "sourceUpdated": "2026-10-28",
    "date": "2026-12-18"
  },
  {
    "id": "133005",
    "name": "巽字·风绳",
    "cost": 1,
    "cooldownValue": 30,
    "features": [
      "命中捆缚",
      "空中拉回地面"
    ],
    "use": [],
    "position": "诸葛青起风绳捆人，能把空中目标拉回地面。",
    "effect": "命中捆缚目标；可使空中目标落地并僵直。",
    "trigger": "主动召请，风绳命中后再追击。",
    "avoid": "它的持续追踪不强，别当自动必中。",
    "counter": "放空后要立即准备下一步，别还往前追。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133005.json",
    "sourceUpdated": "2025-06-23",
    "date": "2026-12-18"
  },
  {
    "id": "133004",
    "name": "天女散花",
    "cost": 3,
    "cooldownValue": 50,
    "features": [
      "三轮锁敌",
      "可打倒地"
    ],
    "use": [],
    "position": "如花架机枪，三轮锁敌炮击，给你进攻打掩护。",
    "effect": "三次锁敌并炮击，可攻击倒地目标。",
    "trigger": "主动召请，利用炮击间隙调整节奏。",
    "avoid": "多轮攻击也不是让你不看对手就猛冲。",
    "counter": "对手可以多次躲避，要跟着炮击看他的应对。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133004.json",
    "sourceUpdated": "2026-10-21",
    "date": "2026-12-18"
  },
  {
    "id": "133003",
    "name": "卷地风来",
    "cost": 2,
    "cooldownValue": 40,
    "features": [
      "连续攻击",
      "命中不击飞"
    ],
    "use": [],
    "position": "如花向前抡绳镖，连续压制，不把对手打飞。",
    "effect": "灵体缓慢前移并连续攻击；命中不击飞，方便准备后续。",
    "trigger": "主动召请，配合灵体前移压迫对手。",
    "avoid": "连续攻击不等于对面不能反击。",
    "counter": "密集攻击也给了对手多次反击机会。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133003.json",
    "sourceUpdated": "2025-06-30",
    "date": "2026-12-18"
  },
  {
    "id": "133002",
    "name": "三坛神将",
    "cost": 2,
    "cooldownValue": 40,
    "features": [
      "两次突刺",
      "命中推远"
    ],
    "use": [],
    "position": "王震球长距离突刺两次，近身出手也快。",
    "effect": "两段突刺持续把目标推远；第二段被防御会触发解招。",
    "trigger": "主动召请，留意攻击前的瞄准方向。",
    "avoid": "打中会把人推远，别照搬近身连段。",
    "counter": "对手挡住第一段后还要处理第二段。",
    "sourceUrl": "https://yirenzhixia.qq.com/act/a20240903ucdata/body-data/133002.json",
    "sourceUpdated": "2026-10-27",
    "date": "2026-12-18"
  }
];
