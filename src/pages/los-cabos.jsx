import PropTypes from 'prop-types';
import React, { useCallback, useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import Layout from 'src/components/Layout';

// 照片放在仓库 static/los-cabos/，Gatsby 构建时会原样复制到 public/los-cabos/，
// 页面直接用 URL 引用（不走 import：这个站的 webpack 配置没有处理 .jpg 的规则，
// import 会导致构建失败，见 plants-page README「为什么照片放在 static/ 而不是 assets/」）。

// 洛斯卡沃斯游记：文字、照片说明一律原文照抄行程图（Los Cabos 行程图 v39），不自己写。
// ［照片］行是整理时加的照片记录，不是正文；照片说明文字取自［照片］行里的文字，
// 去掉末尾的“（alt）”标记。
// 跳过的照片（无用户原文件，不放上页面，见 los-cabos-page README）：
// hero.webp（页首大图）、snorkel.jpg（11/28 浮潜）、leblanc.jpg、garza.webp（两家酒店卡片图）。
// 另有两张 Bella 甜点照片经目视核对实为 Bella 菜单照，与说明文字不符，未放上页面，见 README。

const HIGHLIGHTS = [
  "🏨 Le Blanc 3晚 + Garza Blanca 2晚",
  "🤿 出海浮潜",
  "🍽️ 五顿正经晚餐",
  "🌅 三次看日出",
  "🏊 学会游 25 米",
];

const INTRO_PARAS = [
  "去之前只知道它是个度假地，回来翻了翻它的历史，发现这个小渔村的故事比想象中精彩得多——还和中国有着几百年前的交集。",
  "洛斯卡沃斯（Los Cabos）位于下加利福尼亚半岛的最南端，一边是太平洋，一边是加利福尼亚湾（科尔特斯海）。它由两座小城组成：西边的卡波圣卢卡斯（Cabo San Lucas）和东边的圣何塞-德尔卡沃（San José del Cabo），中间是约 30 公里长的“旅游走廊”，度假酒店沿着海岸一字排开。我们这次的五晚，就住在这条走廊上。",
];

const INTRO_SECTIONS = [
  {
    heading: "从小渔村，到“中国之船”的补给站",
    paragraphs: [
      "洛斯卡沃斯最初只是一个小渔村。但它的位置很特别：据史料记载，圣何塞-德尔卡沃港曾是中国同拉美国家“海上丝绸之路”上的必经之地。在长达两个半世纪的马尼拉大帆船贸易里，从菲律宾马尼拉出发的大帆船满载中国的丝绸、瓷器、珍珠、香料和手工艺品——当时的人干脆管它们叫“中国之船”——横渡太平洋之后，先在这里靠岸中转，补给饮用水和食物，继而继续南下，驶向终点：墨西哥南部的阿卡普尔科港。站在今天的海滩上很难想象，四百多年前，中国的丝绸就是从这片海面上运过去的。",
    ],
  },
  {
    heading: "海盗抢的不是宝藏船，是“中国之船”",
    paragraphs: [
      "来之前听说当地有“中国海盗”的传说，特意查了查：没有找到中国海盗在洛斯卡沃斯活动的可靠记载。真实的故事是另一个版本——眼红这条航线的，是英、法、荷三国的私掠船（拿着本国政府颁发的许可证、专抢敌国商船的“合法海盗”）。他们常年埋伏在半岛最南端的天涯海角（Land's End）一带，等的就是满载中国货物、又慢又沉的马尼拉大帆船。",
      "最著名的一次发生在 1587 年：英国私掠船长托马斯·卡文迪许（Thomas Cavendish）在卡波圣卢卡斯外海截获了西班牙大帆船“圣安娜号”（Santa Ana），把船上的金银、丝绸和瓷器洗劫一空，这是当时轰动欧洲的一笔巨额劫掠。所以这里流传的海盗故事，主角不是中国海盗，而是冲着中国货来的欧洲海盗。",
      "至于宝藏——当地还流传着海盗把劫来的财宝藏进天涯海角岩洞里的说法。这一段就属于民间传说了：几百年来故事越传越神，但至今没人真的找到过。听听就好，别当真去挖。",
    ],
  },
  {
    heading: "一条枪鱼，钓出一个度假天堂",
    paragraphs: [
      "第二次世界大战过后，一群美国老兵在加利福尼亚湾钓到一条重达 220 公斤的枪鱼，消息传开后，这里立即成为海钓爱好者的天堂。上世纪五十年代，洛斯卡沃斯建成第一批豪华酒店，吸引了包括伊丽莎白·泰勒在内的大批美国好莱坞明星前来度假——从那时起，“来洛斯卡沃斯过冬”成了美国人的一种时髦。",
    ],
  },
  {
    heading: "公路、机场，和世界级的大场面",
    paragraphs: [
      "上世纪七十年代，墨西哥修建了贯穿下加利福尼亚半岛的联邦一号公路，把半岛南端和大陆连了起来。1984 年，圣何塞-德尔卡沃国际机场建成，为洛斯卡沃斯的飞速发展“插上双翼”。如今，洛斯卡沃斯每年招待数以百万计的游客前来度假。2002 年 10 月 26 日至 27 日，第十次亚太经合组织（APEC）领导人非正式会议在洛斯卡沃斯举行；2012 年 6 月 18 日至 19 日，二十国集团（G20）领导人第七次会议也在这里召开。一个当年的小渔村，就这样走上了世界舞台。",
      "带着这些故事再去看这片海，感觉就不一样了。下面是我们这五天的记录。",
    ],
  },
];

// 每个条目：heading（粗体小标题）、paragraphs（正文段落）、photos（照片，说明文字照抄行程图）。
const DAYS = [
  {
    date: "26 · 11月 · 周四",
    title: "抵达日 — 落地、海风和感恩节的火鸡",
    summary: "从西雅图直飞南下，下午抵达，入住 Le Blanc；晚上先吃黎巴嫩菜，又赶上感恩节烤火鸡",
    blocks: [
      { heading: "✈️ 抵达" },
      {
        heading: "上午—下午 — 从西雅图直飞洛斯卡沃斯",
        paragraphs: [
          "上午从西雅图起飞，一路向南，下午三点多落地圣何塞-德尔卡沃国际机场（SJD）。接送的车已经在航站楼外等着，半小时左右就到了酒店——窗外从阴冷的太平洋西北岸，换成了仙人掌、沙丘和刺眼的阳光。",
        ],
      },
      {
        heading: "下午 — 入住 Le Blanc Spa Resort Los Cabos",
        paragraphs: [
          "接下来三晚住 Le Blanc。房间是 Royale Deluxe Partial Ocean View，大床，推开门就能闻到海风。安顿下来，第一件事是下楼吃饭。",
        ],
      },
      {
        heading: "19:00 — 🍽️ 第一顿晚餐：Habibi 黎巴嫩菜",
        paragraphs: [
          "酒店里的黎巴嫩餐厅 Habibi。店里的 Arak 很有特点，茴香味道很足，加冰之后变成乳白色，配中东菜正好。",
        ],
        photos: [
          {
            src: "/los-cabos/arak-2.jpg",
            caption: "Habibi 的 Arak：带纹路的玻璃杯里加冰的乳白色 Arak，放在大理石桌上",
          },
        ],
      },
      {
        heading: "晚餐后 — 🦃 意外赶上感恩节烤火鸡",
        paragraphs: [
          "11月26日正好是感恩节。吃完黎巴嫩菜，又去吃了酒店的感恩节烤火鸡：carving station 现切，配小胡萝卜、抱子甘蓝、蔓越莓酱。上次吃感恩节大餐，大概是六七年前了。",
        ],
        photos: [
          {
            src: "/los-cabos/turkey.jpg",
            caption: "感恩节烤火鸡：carving station 现切的烤火鸡，配小胡萝卜、抱子甘蓝和蔓越莓酱",
          },
        ],
      },
      {
        heading: "入住期间 — 🎵 酒店里的现场音乐",
        paragraphs: [
          "住在 Le Blanc 的这几天，听到了两场现场演奏。白天泳池边有歌手配竖琴的二重奏，到了夜里，户外舞台换上爵士乐队，蓝紫色的灯光下，坐着慢慢听，是度假该有的样子。",
        ],
        photos: [
          {
            src: "/los-cabos/leblanc-poolside-music.jpg",
            caption: "泳池边二重奏 — 白天在泳池边的小舞台上：一位女歌手对着麦克风演唱，旁边一位竖琴手在弹竖琴。背景是酒店的泳池、白色躺椅和遮阳伞，还有酒店楼和棕榈树。",
          },
          {
            src: "/los-cabos/leblanc-jazz-night.jpg",
            caption: "夜晚爵士乐队 — 夜里在户外舞台上：女主唱站在台中央，左边是键盘手，后面是鼓手，右边是低音提琴手。台下有客人坐着听，舞台打着蓝紫色的灯光。",
          },
        ],
      },
      {
        heading: "入住期间 — 🌅 无边泳池的日出",
        paragraphs: [
          "住 Le Blanc 期间在无边泳池边拍到的日出——是日出，不是日落。太阳正从海平面升起，泳池水面和海面连成一片，水面上拖着一道金色的倒影，天边是橙黄色的朝霞。",
        ],
        photos: [
          {
            src: "/los-cabos/leblanc-infinity-sunrise.jpg",
            caption: "Le Blanc 无边泳池日出：太阳从海平面升起，泳池水面金色倒影，天边橙黄色朝霞",
          },
        ],
      },
    ],
  },
  {
    date: "27 · 11月 · 周五",
    title: "慢节奏的一天 — 跑步、拳击、水疗和意大利菜",
    summary: "这一天没出酒店：清晨沙滩跑步看日出，上午拳击，下午水疗和冷萃咖啡，傍晚拉伸，晚上吃 Bella",
    blocks: [
      { heading: "🏖️ 自由活动" },
      {
        heading: "清晨 — 🌅 El Tule 沙滩跑步看日出",
        paragraphs: [
          "早饭前去酒店门口的 El Tule 沙滩跑了一圈，边跑边看日出。沙软，夹着碎贝壳，要穿跑鞋；退潮时更好跑。沙滩上留下一串自己的脚印，身后是慢慢亮起来的海。",
        ],
        photos: [
          {
            src: "/los-cabos/sunrise-footprints.jpg",
            caption: "日出时分的 El Tule 沙滩：沙滩上一串脚印，黎明的天空",
          },
          {
            src: "/los-cabos/sunrise-pool.jpg",
            caption: "从无边泳池看海上日出",
          },
        ],
      },
      {
        heading: "早上 — 🍳 Ocean 餐厅的墨西哥风味早餐",
        paragraphs: [
          "跑完步吃早餐：奇亚籽布丁（草莓、蓝莓、黑莓、烤杏仁片）、墨西哥早餐盘（煎蛋、黑豆、牛油果、番茄莎莎）、烟熏三文鱼吐司配水波蛋。一顿早饭吃出三种风格。",
        ],
        photos: [
          {
            src: "/los-cabos/breakfast-chia-2.jpg",
            caption: "Ocean 早餐：奇亚籽布丁，配草莓、蓝莓、黑莓和烤杏仁片",
          },
          {
            src: "/los-cabos/breakfast-mexican-2.jpg",
            caption: "Ocean 早餐：墨西哥早餐盘，煎蛋、黑豆、牛油果和番茄莎莎",
          },
          {
            src: "/los-cabos/breakfast-salmon-2.jpg",
            caption: "Ocean 早餐：烟熏三文鱼吐司配水波蛋",
          },
        ],
      },
      {
        heading: "10:30 — 🥊 Fit Boxing",
        paragraphs: [
          "上午直接走进健身房，上了一节 Fit Boxing。出了一身汗，算是给这一天的吃喝先预支了额度。",
        ],
      },
      {
        heading: "13:30 — 💧 水疗 Hydrotherapy",
        paragraphs: [
          "下午做了 40 分钟水疗回路，桑拿、冰水、蒸汽轮着来，整个人像被重启了一次。",
        ],
      },
      {
        heading: "下午 — ☕ Blanc Coffee 的冷萃",
        paragraphs: [
          "酒店咖啡馆 Blanc Coffee 的冷萃是滴滤塔现做的，浸泡至少 26 小时，店家建议不加糖——确实不用加，本身就带一点回甘。",
        ],
        photos: [
          {
            src: "/los-cabos/coldbrew-tower.jpg",
            caption: "Blanc Coffee 冷萃滴滤塔全景",
          },
          {
            src: "/los-cabos/coldbrew-sign.jpg",
            caption: "Blanc Coffee 的 COLD BREW 牌子特写：浸泡至少 26 小时",
          },
          {
            src: "/los-cabos/coldbrew-close.jpg",
            caption: "Blanc Coffee 冷萃滴滤塔近景",
          },
        ],
      },
      {
        heading: "16:00 — 🧘 Stretching 拉伸课",
        paragraphs: [
          "下午四点再上一节拉伸，把上午拳击的酸痛都抻开。",
        ],
      },
      {
        heading: "18:30 — 🍽️ Bella 意大利晚餐",
        paragraphs: [
          "酒店里的意大利餐厅 Bella。巧克力内格罗尼先上桌——杯口一圈可可粉，配凯撒沙拉和香炸海鲜拼盘；甜点是西西里奶油甜筒 Cannoli 和意式奶冻 Panna Cotta。",
        ],
        photos: [
          {
            src: "/los-cabos/bella-dinner.jpg",
            caption: "Bella 晚餐上桌：前景是巧克力内格罗尼（杯口一圈可可粉、柠檬片、大冰块），后面是凯撒沙拉和香炸海鲜拼盘",
          },
        ],
      },
    ],
  },
  {
    date: "28 · 11月 · 周六",
    title: "出海浮潜 — 拱门、鹈鹕和黄尾鱼群",
    summary: "原定的船团临时被取消，改订的船照样出海；晚上回酒店吃法餐 Lumière",
    blocks: [
      { heading: "⭐ 重点日" },
      {
        heading: "出发前 — 小插曲：原定的船团被取消了",
        paragraphs: [
          "出发前一天收到通知：原先订的浮潜船团因为报名人数不够最低成团人数，被供应商取消，全额退款。",
          "好在临时又订到了另一个船团，第二天照常出海——旅行里的计划，总是要给意外留一点余地。",
        ],
      },
      {
        heading: "10:00 — 🤿 出海浮潜：拱门与鱼群",
        paragraphs: [
          "上午十点从卡波圣卢卡斯的码头出发。船先开到半岛最南端的地标 El Arco——就是当年私掠船埋伏的那一带海域，如今岩石上站着一群鹈鹕和鸬鹚，晒着太阳，理都不理人。旁边的情人滩夹在两块大岩石中间，海水碧绿。再往前开一段下水浮潜，水下的黄尾鱼群密得像一堵会动的墙。下面几张水下照片是从现场视频里截的。",
        ],
        photos: [
          {
            src: "/los-cabos/arch-el-arco.jpg",
            caption: "El Arco 拱门：岩石拱门立在碧绿海水中，蓝天无云",
          },
          {
            src: "/los-cabos/lovers-beach.jpg",
            caption: "情人滩：两边大岩石夹着中间的沙滩，海面上一艘小船",
          },
          {
            src: "/los-cabos/arch-pelicans.jpg",
            caption: "Los Cabos Arch 一带的岩石上站着鹈鹕和鸬鹚，前景是 turquoise 海水",
          },
          {
            src: "/los-cabos/arch-snorkel-fish-1.jpg",
            caption: "浮潜水下截图：一大群黄尾鱼正对着镜头，背景是礁石（视频截图）",
          },
          {
            src: "/los-cabos/arch-snorkel-fish-2.jpg",
            caption: "浮潜水下截图：一条大鱼游在黄尾鱼群中间（视频截图）",
          },
          {
            src: "/los-cabos/snorkel-uw-fish-face.jpg",
            caption: "黄尾刀鱼正对镜头 — 水下鱼群，中间一条大斑点黄尾鱼（黄尾刀鱼）正对着镜头，周围围着很多带黄尾巴的小鱼，背景是礁石。",
          },
          {
            src: "/los-cabos/snorkel-uw-grey-fish.jpg",
            caption: "两条大灰鱼领游 — 水下鱼群，中间是两条大灰鱼，周围围着斑点黄尾鱼，背景是礁石。",
          },
          {
            src: "/los-cabos/snorkel-uw-reef-school.jpg",
            caption: "礁石边的黄尾鱼群 — 水下的礁石和一群斑点黄尾鱼，周围是蓝色的海水。",
          },
          {
            src: "/los-cabos/snorkel-uw-snorkeler-below.jpg",
            caption: "水下仰拍浮潜 — 从水下往上拍浮潜的人：穿橙色救生衣，戴着面镜和呼吸管，头发在水里散开，周围有鱼游过，左边露出向导的腿。",
          },
          {
            src: "/los-cabos/snorkel-uw-sand-rope.jpg",
            caption: "游向镜头 · 沙底光纹 — 浮潜的人在水下往镜头这边游，下方沙底有阳光打出的纹路，右边一条绳子上聚着一群鱼。",
          },
        ],
      },
      {
        heading: "下午 — 回酒店，什么都不安排",
        paragraphs: [
          "船团结束回 Le Blanc，下午就在酒店里休息、泡水，把节奏慢下来。",
        ],
      },
      {
        heading: "18:00 — 🍽️ Lumière 法餐",
        paragraphs: [
          "晚上吃酒店里的法餐厅 Lumière，也是这趟着装最讲究的一顿。餐前面包是布里欧修配海盐黄油；前菜法式蜗牛、奶油青口；主菜羊排配芦笋和绿色蔬菜泥、浓汁；甜点是巧克力舒芙蕾配冰淇淋。一道一道慢慢上，吃了快两个小时。",
        ],
        photos: [
          {
            src: "/los-cabos/lumiere-brioche.jpg",
            caption: "Lumière 餐前面包：金黄的布里欧修面包，旁边一块撒了海盐的黄油",
          },
          {
            src: "/los-cabos/lumiere-escargot.jpg",
            caption: "Lumière 前菜：法式蜗牛摆在奶油泥上，配脆片",
          },
          {
            src: "/los-cabos/lumiere-mussels.jpg",
            caption: "Lumière 前菜：一碗奶油青口，撒了欧芹碎",
          },
          {
            src: "/los-cabos/lumiere-lamb.jpg",
            caption: "Lumière 主菜：羊排配浓汁，旁边是芦笋、绿色蔬菜泥和一颗小带子",
          },
          {
            src: "/los-cabos/lumiere-chocolate.jpg",
            caption: "Lumière 甜点：巧克力舒芙蕾，中间淋了酱，后面一碗冰淇淋",
          },
          {
            src: "/los-cabos/lumiere-icecream.jpg",
            caption: "Lumière 甜点：玻璃碗里的一球冰淇淋，烛光下",
          },
        ],
      },
    ],
  },
  {
    date: "29 · 11月 · 周日",
    title: "换酒店日 — 从 Le Blanc 到 Garza Blanca",
    summary: "早上在海边露台吃最后一顿 Le Blanc 早餐，下午搬到 Garza Blanca，泡了冰浴，晚上吃墨西哥菜 Blanca Blue",
    blocks: [
      { heading: "🧳 换酒店" },
      {
        heading: "早上 — 🍳 Ocean 餐厅的告别早餐",
        paragraphs: [
          "换酒店这天早上，还是在 Le Blanc 的 Ocean 餐厅吃早饭。坐在海边露台，桌边就能看沙滩和海。吐司上铺了肉和融化的芝士，配番茄莎莎和牛油果泥点，旁边一杯绿色果汁；吃完去沙滩上的 le blanc 字母牌前留了张影，算是告别。",
        ],
        photos: [
          {
            src: "/los-cabos/breakfast-ocean-29-plate.jpg",
            caption: "Ocean 早餐（11月29日）：吐司上铺肉、融化芝士、番茄莎莎和牛油果泥点，旁边一杯绿色果汁，海景餐桌",
          },
          {
            src: "/los-cabos/breakfast-ocean-29-view.jpg",
            caption: "Ocean 餐厅海边露台座位：餐桌、遮阳伞，栏杆外就是沙滩和海",
          },
          {
            src: "/los-cabos/leblanc-beach-sign.jpg",
            caption: "Le Blanc 沙滩上的 le blanc 大字母牌，背后是海滩和蓝天",
          },
        ],
      },
      {
        heading: "下午 — 抵达 Garza Blanca Los Cabos",
        paragraphs: [
          "下午搬到旅游走廊另一头的 Garza Blanca，后两晚住这里。房间是 Junior Suite，两张大床，风格和 Le Blanc 完全不同：更热闹，也更“墨西哥”。",
        ],
      },
      {
        heading: "下午 — 🧊 Spa Imagine 的冰浴",
        paragraphs: [
          "在 Garza Blanca 的 Spa Imagine 做了水疗回路。里面的 ice bath 很有趣，水温 10–13°C，只泡了 10 秒钟，腿就有刺刺的感觉。再去泡热水，好像有什么打开了，腿上很多小地方都通了。",
        ],
      },
      {
        heading: "入住期间 — 🎨 酒店里的墨西哥装饰",
        paragraphs: [
          "Garza Blanca 酒店里摆了不少墨西哥特色的手工艺品，随手拍了四件：陶土雕塑、传统娃娃、Frida 风格娃娃，色彩都很浓烈。",
        ],
        photos: [
          {
            src: "/los-cabos/garza-decor-bike-full.jpg",
            caption: "陶土雕塑 · 全景 — 戴大草帽的男子骑自行车，怀里抱着一块方板，后座坐着孩子，底座上有一块签名牌。是下面特写里同一件作品的全景。",
          },
          {
            src: "/los-cabos/garza-decor-bike-closeup.jpg",
            caption: "陶土雕塑 · 后座孩子特写 — 同一件陶土雕塑的特写：坐在自行车后座的孩子抱着一本打开的书和一台相机，笑得很开心，脚边还有一个小箱子。",
          },
          {
            src: "/los-cabos/garza-decor-doll-traditional.jpg",
            caption: "墨西哥传统娃娃 — 辫子上系着绿白红三色丝带，穿红绿传统服装，戴着珠子项链。旁边摆着亡灵节彩绘骷髅、印有 Frida Kahlo 的瓶子和骷髅图案的杯子，下面垫着彩色织布。",
          },
          {
            src: "/los-cabos/garza-decor-doll-frida.jpg",
            caption: "Frida 风格娃娃 — 头上戴着红色大蝴蝶结和黄色花朵头饰，穿白色蕾丝裙配黑底红花小围裙，戴红白珠子项链。旁边挂着大朵黄色纸花。",
          },
        ],
      },
      {
        heading: "18:00 — 🍽️ Blanca Blue 墨西哥晚餐",
        paragraphs: [
          "晚上吃酒店里的墨西哥餐厅 Blanca Blue，味道不错。下面 7 张是当晚的照片，菜名对照当晚菜单逐张核对：认得准的直接写，拿不准的标了「很可能」或「不确定」，没有硬编。",
        ],
        photos: [
          {
            src: "/los-cabos/blanca-octopus.jpg",
            caption: "Grilled Octopus 烤章鱼 — 特色 · 尤卡坦黑酱 — 配土豆泥（Potato Purée with Xkatic Pepper）、小玉米、烤葱、香菜。盘边那一圈黑酱就是尤卡坦黑酱 Recado Negro（Yucatan's Recado Negro Sauce），很有特色，这道认得最准。",
          },
          {
            src: "/los-cabos/blanca-risotto.jpg",
            caption: "很可能是 Huitlacoche and Tarrufo Risotto — 虾配烩饭，上面香菜，下面是奶油饭和黑色酱。菜单写配虾、Huitlacoche（墨西哥松露）、松露、帕玛森，照片里的黑色部分与之吻合。",
          },
          {
            src: "/los-cabos/blanca-empanada.jpg",
            caption: "很可能是 Corn Masa Shrimp Empanada — 金黄炸半月形，上面白奶酪碎和绿色酱点，配腌红洋葱、青柠、辣酱小碗，垫芭蕉叶。菜单写虾配龙舌兰、Hoja Santa。",
          },
          {
            src: "/los-cabos/blanca-corn-tamal.jpg",
            caption: "一图两菜 — 前景很可能是 Roasted Corn Cream 玉米浓汤（菜单：松露油、炒小玉米、玉米脆片）；背景很可能是 Four Hours Steam Shredded Beef & Tamal 黑色塔马配手撕牛肉（菜单：牛舌手撕牛肉、Cotija 奶酪、腌洋葱），配白酱和香菜。",
          },
          {
            src: "/los-cabos/blanca-tamal-close.jpg",
            caption: "很可能是 Four Hours Steam Shredded Beef & Tamal（特写）— 黑色塔马配手撕牛肉、白酱、香菜的近景。与上一张背景里的是同一道菜，这是它的特写。",
          },
          {
            src: "/los-cabos/blanca-tuna.jpg",
            caption: "很可能是 Tuna Tiradito — 生金枪鱼片，配香菜、青辣椒、黄酱。菜单写芒果、青苹果、葡萄柚、薄荷油。",
          },
          {
            src: "/los-cabos/blanca-tortilla-dips.jpg",
            caption: "玉米饼配五种蘸酱 — 菜名不确定 — 布包玉米饼，旁边灰盘上有五种颜色的酱／蘸料。这道在菜单上对不上具体菜名，不确定，就不硬编菜名，只按照片记下来。",
          },
        ],
      },
    ],
  },
  {
    date: "30 · 11月 · 周一",
    title: "第一次打匹克球，晚上吃 Omakase",
    summary: "原定的狗狗徒步没去，改成拉伸和匹克球；中午泳池边餐车，下午泡无边泳池，晚上 Hiroshi",
    blocks: [
      { heading: "🍣 Omakase" },
      {
        heading: "早上 — 🌅 Garza Blanca 沙滩日出",
        paragraphs: [
          "早上在 Garza Blanca 的沙滩上看日出：太阳从海平面升起，前景是海边的礁石，海浪一下一下拍着礁石。同一天早上，沙滩上还有一对爷孙在跑步：一位老爷爷和一个穿粉色衣服的小女孩，旁边一棵棕榈树——这画面，大概就是很多人来这里想要的日子。",
        ],
        photos: [
          {
            src: "/los-cabos/garza-sunrise-sea.jpg",
            caption: "Garza Blanca 沙滩日出：太阳从海平面升起，前景是海边的礁石",
          },
          {
            src: "/los-cabos/garza-sunrise-rocks.jpg",
            caption: "Garza Blanca 沙滩日出：太阳贴着礁石升起，海浪拍打礁石",
          },
          {
            src: "/los-cabos/garza-beach-grandpa-girl.jpg",
            caption: "白天 Garza Blanca 沙滩：一位老爷爷和一个穿粉色衣服的小女孩在沙滩上，旁边一棵棕榈树",
          },
        ],
      },
      {
        heading: "上午 — 计划赶不上变化：狗狗徒步没去成",
        paragraphs: [
          "原定一早去爬 Mt. Solmar 的狗狗徒步——由当地向导带着一群狗上山——最后没有去。",
          "上午改成在酒店里拉伸，再第一次下场打匹克球。慢节奏的旅行，计划本来就是可以改的。",
        ],
      },
      {
        heading: "09:15 — 🧘 Stretching 拉伸",
        paragraphs: [
          "上午九点一刻，先做了一节拉伸。",
        ],
      },
      {
        heading: "11:00 — 🏓 第一次打 Pickleball 匹克球",
        paragraphs: [
          "上午 11 点第一次打 pickleball。球拍像大号乒乓球拍，球是塑料空心球，上手比想象中快，难的是规则——尤其是网前那块“厨房”。",
          "Kitchen 规则备忘：kitchen 是网前非截击区，网两边各 7 英尺（约 2.13 米）。在 kitchen 里不能截击，球必须先落地弹一下才能在里面打。脚在 kitchen 里或踩到 kitchen 线上截击算犯规；在 kitchen 外截击但惯性冲进 kitchen 也算犯规；球弹起来后再进 kitchen 打是可以的；站在 kitchen 里等球弹起再打也可以，打完最好退出来。",
          "口诀：没弹起，别进区；弹起了，随便进。",
        ],
      },
      {
        heading: "中午 — 🚚 泳池边的 Food Truck 午餐",
        paragraphs: [
          "中午在泳池边的 Food Truck 解决午饭，味道不错。点了两道：烤章鱼和烤牛排。烤章鱼是黑色石板上三段烤章鱼须，配土豆块、小番茄、西瓜萝卜片，盘边点几滴绿色酱；烤牛排是一大块带烤纹的牛排，配烤西葫芦、烤小葱、烤番茄。穿着泳衣就能吃，这种午餐很“洛斯卡沃斯”。",
        ],
        photos: [
          {
            src: "/los-cabos/foodtruck-octopus.jpg",
            caption: "Food Truck 烤章鱼：黑色石板上三段烤章鱼须，配土豆块、小番茄、西瓜萝卜片，盘边几滴绿色酱",
          },
          {
            src: "/los-cabos/foodtruck-steak.jpg",
            caption: "Food Truck 烤牛排：黑色石板上一大块带烤纹的牛排，配烤西葫芦、烤小葱、烤番茄",
          },
        ],
      },
      {
        heading: "下午 — 🏊 无边泳池里泡一下午",
        paragraphs: [
          "下午就在 Garza Blanca 的无边泳池里游泳、发呆。戴着泳镜站在池子里，身后是海天一色，池水和远处海面连成一片，分不清哪边是哪边。",
          "酒店附近还有个 Chileno Bay，是公共海滩，步行约 10 分钟，岸边就能浮潜，不用预订。这次没去，就当留个念想——下午风大，水面也不如上午平静。",
        ],
        photos: [
          {
            src: "/los-cabos/garza-infinity-pool-swim.jpg",
            caption: "Garza Blanca 无边泳池游泳：戴着泳镜站在无边泳池里，身后是海天一色的海景",
          },
        ],
      },
      {
        heading: "18:00 — 🍽️ Hiroshi Omakase",
        paragraphs: [
          "晚上吃酒店里的日料 Hiroshi 的 Omakase，坐在户外吧台前看师傅一道道上。体验不错，但量比较少——吃完甚至觉得还能再来一顿。下面 7 张是当晚的照片，逐张核对后配了说明：认得准的直接写，鱼种拿不准的标了「很可能」，没有硬编。",
        ],
        photos: [
          {
            src: "/los-cabos/hiroshi-seaweed.jpg",
            caption: "海藻沙拉——红碗里的海藻沙拉，上面一片炸莲藕片。",
          },
          {
            src: "/los-cabos/hiroshi-counter.jpg",
            caption: "Omakase 吧台——户外厨师吧台全景，石墙，头顶很多小灯，桌上放着红色菜单。",
          },
          {
            src: "/los-cabos/hiroshi-sashimi.jpg",
            caption: "很可能是鰤鱼／黄尾鱼刺身——白盘里 4 片粉色生鱼片刺身，配紫苏叶、白萝卜丝和酱汁。鱼种按外观判断，很可能是鰤鱼／黄尾鱼，不完全确定。",
          },
          {
            src: "/los-cabos/hiroshi-nigiri.jpg",
            caption: "握寿司 4 贯——黑盘里 4 贯握寿司，从左到右大概是白身鱼、三文鱼、金枪鱼配牛油果。鱼种是按颜色和配料推测的，写「很可能」，不硬定。",
          },
          {
            src: "/los-cabos/hiroshi-handroll.jpg",
            caption: "海苔手卷——木架上的海苔手卷，里面是米饭和烤鳗鱼／三文鱼，很可能是这两样之一，上面撒木鱼花和芝麻。",
          },
          {
            src: "/los-cabos/hiroshi-dessert.jpg",
            caption: "甜点 · 鱼形慕斯——白色鱼形慕斯，上面是巧克力做的鱼骨装饰，配西柚、荔枝、抹茶海绵蛋糕。",
          },
          {
            src: "/los-cabos/hiroshi-sake.jpg",
            caption: "清酒三瓶——从左到右：Sayuri 浊酒、I Love Sushi Amabuki、南部美人特别纯米。",
          },
        ],
      },
      {
        heading: "晚上 — 🏖️ 沙滩上的烛光晚餐（看的）",
        paragraphs: [
          "这天晚上，Garza Blanca 的沙滩边有酒店安排的沙滩晚餐：竹架上挂着灯串，下面摆着两人小桌。我们只是路过看到，拍了下来，没有参加——入夜后两组小桌都坐了人，远处海面上还有一艘亮着灯的邮轮；黄昏时桌子还空着，餐具和烛灯已经摆好。后来那艘邮轮慢慢出港，灯光在海面上拖出一条金色的路。",
        ],
        photos: [
          {
            src: "/los-cabos/beach-dinner-night.jpg",
            caption: "夜晚的 Garza Blanca 沙滩晚餐：两组竹架灯串下的两人小桌，客人正在用餐，远处海上有亮灯的邮轮和岸上灯光",
          },
          {
            src: "/los-cabos/beach-dinner-dusk.jpg",
            caption: "黄昏的 Garza Blanca 沙滩晚餐：两组空着的竹架灯串小桌，餐具和烛灯已经摆好，海面在暮色里",
          },
          {
            src: "/los-cabos/beach-dinner-cruise.jpg",
            caption: "同一晚看到的出港邮轮：夜晚海面上一艘亮着金黄灯光的邮轮，船头有蓝白灯，正在离港出海",
          },
        ],
      },
    ],
  },
  {
    date: "1 · 12月 · 周二",
    title: "返程日 — 学会游 25 米，然后回家",
    summary: "上午抓紧最后的时间练游泳、逛健身房，下午去机场，晚上回到西雅图",
    blocks: [
      { heading: "✈️ 返程" },
      {
        heading: "上午 — 🏊 练游泳：能连续游 25 米了",
        paragraphs: [
          "最后一天上午，在 Garza Blanca 继续练游泳——已经能连续游 25 米了，出发前还完全不会。剩下一个问题：换气不顺利时就会紧张。跑步是鼻子吸气、嘴吐气，游泳是水下鼻子吐气、抬头嘴吸气，正好反过来，要慢慢适应。",
        ],
      },
      {
        heading: "上午 — 🏃 试了试无动力跑步机",
        paragraphs: [
          "还去健身房试了无动力跑步机（弯道自发电跑步机），靠自己的腿带动履带。试了一下，不太喜欢，还是喜欢在沙滩上跑。",
        ],
        photos: [
          {
            src: "/los-cabos/garza-gym-treadmill.jpg",
            caption: "Garza Blanca 健身房的无动力跑步机：前景是黑色弯道无动力跑步机，背景是椭圆机，橙色地面，墙上写着 BE AN INSPIRA",
          },
        ],
      },
      {
        heading: "下午—晚上 — 回家",
        paragraphs: [
          "下午出发去机场，傍晚的航班北上，晚上八点多回到西雅图。从 28°C 的海边回到冬天的雨里，五天的慢日子就这样过完了。",
        ],
      },
    ],
  },
];

const HOTELS = [
  {
    name: "Le Blanc Spa Resort Los Cabos",
    dates: "11月26–29日 · 3晚",
    room: "Royale Deluxe Partial Ocean View",
    bed: "King",
    keywords: "安静 · 无边泳池 · 餐厅全在酒店里",
    description:
      "只接待成人的度假酒店，整体很安静。这三天基本没出过门：无边泳池看日出、泳池边听竖琴、晚上听爵士乐队，Habibi、Bella、Lumière 三家餐厅轮着吃。适合什么都不想、只想放空的人。",
  },
  {
    name: "Garza Blanca Los Cabos",
    dates: "11月29日–12月1日 · 2晚",
    room: "Junior Suite",
    bed: "2 Queens",
    keywords: "热闹 · 墨西哥风情 · 适合家庭",
    description:
      "比 Le Blanc 热闹得多，酒店里到处是墨西哥陶土雕塑和彩色娃娃。Spa Imagine 的冰浴、泳池边的 Food Truck 餐车、沙滩上的烛光晚餐，都是这家的记忆点。附近的 Chileno Bay 步行约 10 分钟，岸边浮潜是这次没来得及试的念想。",
  },
];

const ASSESSMENT = [
  "回来之后有人问：洛斯卡沃斯值不值得去？",
  "我们的感受是，要看你是哪种玩法。它适合想偷懒、在酒店里过慢节奏的人：睡到自然醒、泡泳池、看日出、好好吃饭——这五天我们基本就是这样过的。有娃的家庭去也会感觉不错，酒店里什么都有，不用操心。",
  "但如果你喜欢每天往外跑、把行程排得满满当当，那夏威夷肯定更合适：能玩的东西更多，岛也更大。洛斯卡沃斯的美，是那种“什么都不做也很好”的美——前提是你得愿意慢下来。",
];

const FOOTER =
  "洛斯卡沃斯游记 · 2026年11月26日—12月1日，五晚六天。历史部分据公开史料整理：马尼拉大帆船贸易与“中国之船”、1587 年卡文迪许劫夺“圣安娜号”均为史实；海盗宝藏藏于天涯海角岩洞之说为当地民间传说，未有实证。";

const h2Style = { color: "#e0ed5e" };

function PhotoGrid({ photos, onOpen }) {
  return (
    <div className="flex flex-wrap">
      {photos.map((photo) => (
        <button
          type="button"
          key={photo.src}
          className="pa2 bn bg-transparent pointer"
          style={{ maxWidth: "320px" }}
          onClick={() => onOpen(photo)}
          aria-label={photo.caption}
        >
          <img
            src={photo.src}
            alt={photo.caption}
            className="w-100 db"
            style={{ objectFit: "cover" }}
            loading="lazy"
          />
          <span className="db f6 moon-gray mt1 lh-copy tl">{photo.caption}</span>
        </button>
      ))}
    </div>
  );
}

PhotoGrid.propTypes = {
  photos: PropTypes.arrayOf(
    PropTypes.shape({
      src: PropTypes.string.isRequired,
      caption: PropTypes.string.isRequired,
    })
  ).isRequired,
  onOpen: PropTypes.func.isRequired,
};

function DayBlock({ day, onOpen }) {
  return (
    <section className="mb4">
      <p className="moon-gray mb0">{day.date}</p>
      <h2 style={h2Style} className="mt1 mb2">
        {day.title}
      </h2>
      <p className="i">{day.summary}</p>
      {day.blocks.map((block) => (
        <div key={block.heading} className="mb3">
          <p className="b mv2">{block.heading}</p>
          {(block.paragraphs || []).map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {block.photos ? <PhotoGrid photos={block.photos} onOpen={onOpen} /> : null}
        </div>
      ))}
    </section>
  );
}

DayBlock.propTypes = {
  day: PropTypes.shape({
    date: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    summary: PropTypes.string.isRequired,
    blocks: PropTypes.arrayOf(
      PropTypes.shape({
        heading: PropTypes.string.isRequired,
        paragraphs: PropTypes.arrayOf(PropTypes.string),
        photos: PropTypes.arrayOf(
          PropTypes.shape({
            src: PropTypes.string.isRequired,
            caption: PropTypes.string.isRequired,
          })
        ),
      })
    ).isRequired,
  }).isRequired,
  onOpen: PropTypes.func.isRequired,
};

function LosCabos() {
  const [lightboxPhoto, setLightboxPhoto] = useState(null);

  const openLightbox = useCallback((photo) => setLightboxPhoto(photo), []);
  const closeLightbox = useCallback(() => setLightboxPhoto(null), []);

  useEffect(() => {
    if (!lightboxPhoto) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") closeLightbox();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxPhoto, closeLightbox]);

  return (
    <Layout>
      <Helmet>
        <title>洛斯卡沃斯游记 - Meet Cri-Kee</title>
        <meta
          name="description"
          content="2026年11月26日—12月1日，洛斯卡沃斯五晚六天：从小渔村、海盗传说，到无边泳池的日出。"
        />
      </Helmet>

      <div className="mt4">
        <h1>洛斯卡沃斯游记</h1>
        <p className="f4">
          2026年11月26日（周四）— 12月1日（周二） · 五晚 ·
          从小渔村、海盗传说，到无边泳池的日出
        </p>
        <ul className="list pl0">
          {HIGHLIGHTS.map((highlight) => (
            <li key={highlight}>{highlight}</li>
          ))}
        </ul>
      </div>

      <section className="mb4">
        <h2 style={h2Style}>1 先说说洛斯卡沃斯</h2>
        {INTRO_PARAS.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        {INTRO_SECTIONS.map((section) => (
          <div key={section.heading} className="mb3">
            <h3>{section.heading}</h3>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        ))}
      </section>

      <section className="mb4">
        <h2 style={h2Style}>2 逐日游记</h2>
        <p>五天的节奏很简单：睡到自然醒、吃好、泡水、看日出。时间都是当地时间，照片都是这一趟拍的。</p>
        {DAYS.map((day) => (
          <DayBlock key={day.date} day={day} onOpen={openLightbox} />
        ))}
      </section>

      <section className="mb4">
        <h2 style={h2Style}>3 住过的两家酒店</h2>
        <p>
          两家都在旅游走廊的海滩边，相距不远，29 号从一家搬到另一家。风格正好相反：一家安静克制，一家热闹缤纷。
        </p>
        {HOTELS.map((hotel) => (
          <div key={hotel.name} className="mb4">
            <h3>{hotel.name}</h3>
            <p className="mb0">
              {hotel.dates} · {hotel.room} · {hotel.bed}
            </p>
            <p className="b mt1">{hotel.keywords}</p>
            <p>{hotel.description}</p>
          </div>
        ))}
      </section>

      <section className="mb4">
        <h2 style={h2Style}>4 值不值得去？</h2>
        {ASSESSMENT.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </section>

      <p className="f6 moon-gray mt4">{FOOTER}</p>

      {lightboxPhoto ? (
        <div
          role="presentation"
          className="fixed top-0 left-0 w-100 h-100 flex items-center justify-center"
          style={{ background: "rgba(0, 0, 0, 0.85)", zIndex: 1000, cursor: "pointer" }}
          onClick={closeLightbox}
        >
          <figure className="ma0 pa3 tc" style={{ maxWidth: "90vw", maxHeight: "90vh" }}>
            <img
              src={lightboxPhoto.src}
              alt={lightboxPhoto.caption}
              style={{ maxWidth: "100%", maxHeight: "80vh", objectFit: "contain" }}
            />
            <figcaption className="white f6 mt2 lh-copy">{lightboxPhoto.caption}</figcaption>
          </figure>
        </div>
      ) : null}
    </Layout>
  );
}

export default LosCabos;
