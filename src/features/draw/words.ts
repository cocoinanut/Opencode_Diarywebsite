import type { Locale } from "@/lib/i18n";

export const WORDS: { easy: string[]; medium: string[]; hard: string[] } = {
  easy: [
    "太阳","月亮","星星","房子","树","花","猫","狗","鱼","鸟",
    "苹果","香蕉","西瓜","杯子","书","车","船","飞机","雨伞","帽子",
    "眼镜","手机","电视","钟表","蛋糕","冰淇淋","篮球","足球","雪人","蜡烛",
    "草莓","橙子","葡萄","梨","桃子","菠萝","樱桃","柠檬","胡萝卜","土豆",
    "面包","汉堡","披萨","鸡蛋","牛奶","薯条","热狗","寿司","饼干","糖果",
    "桌子","椅子","沙发","床","枕头","牙刷","牙膏","镜子","门","窗户",
    "钥匙","钱包","背包","铅笔","钢笔","尺子","剪刀","灯泡","风扇","空调",
    "自行车","摩托车","公交车","出租车","火车","地铁","轮船","帆船","滑板","气球",
    "风筝","气球","礼物","铃铛","烟花","皇冠","项链","戒指","手表","鞋子",
    "袜子","裤子","裙子","T恤","外套","围巾","手套","口罩","耳机","相机",
    "电脑","鼠标","键盘","充电器","电池","麦克风","喇叭","遥控器","水瓶","垃圾桶",
  ],
  medium: [
    "长颈鹿","大象","熊猫","企鹅","蝴蝶","蜗牛","螃蟹","海豚","恐龙","骆驼",
    "吉他","钢琴","小提琴","直升机","火箭","城堡","灯塔","风车","彩虹","火山",
    "机器人","外星人","美人鱼","独角兽","圣诞树","摩天轮","过山车","热气球","潜水艇","望远镜",
    "狮子","老虎","斑马","河马","袋鼠","考拉","猫头鹰","孔雀","章鱼","鲨鱼",
    "海星","水母","海龟","青蛙","蛇","鳄鱼","刺猬","松鼠","兔子","北极熊",
    "自行车手","厨师","医生","护士","警察","老师","画家","摄影师","邮递员","农夫",
    "宇宙飞船","降落伞","摩托艇","雪橇","坦克","吊车","挖掘机","赛车","救护车","消防车",
    "汉堡店","咖啡馆","电影院","超市","学校","医院","动物园","体育馆","机场","车站",
    "雪山","瀑布","沙漠","森林","湖泊","岛屿","洞穴","峡谷","冰川","沼泽",
    "龙","凤凰","狼人","吸血鬼","木乃伊","幽灵","骑士","海盗","忍者","武士",
    "宝箱","地图","指南针","魔法棒","魔法书","盾牌","头盔","弓箭","奖杯","放大镜",
  ],
  hard: [
  "自由女神像","埃菲尔铁塔","金字塔","万里长城","宇航员","科学家",
  "音乐会","马戏团","游乐园","水族馆","图书馆","消防员",
  "魔术师","稻草人","龙卷风","北极光","日食","海市蜃楼",
  "时光机","百慕大三角","亚特兰蒂斯","侏罗纪公园","哈利波特","孙悟空",
  "泰姬陵","比萨斜塔","悉尼歌剧院","故宫","兵马俑","复活节岛石像",
  "超级英雄","蜘蛛侠","钢铁侠","蝙蝠侠","美国队长","绿巨人",
  "白雪公主","灰姑娘","小红帽","彼得潘","阿拉丁","匹诺曹",
  "海盗船长","驯兽师","考古学家","探险家","指挥家","程序员",
  "潜水员","登山运动员","冲浪运动员","滑雪运动员","赛车手","宇航员",
  "黑洞","银河系","太阳系","彗星","流星雨","太空站",
  "火山喷发","地震","海啸","沙尘暴","极光","冰河时代",
  "国际象棋","扑克牌","俄罗斯方块","魔方","电子游戏","街机",
  "狼人杀","剧本杀","密室逃脱","桌游","电竞比赛","奥运会",
  "龙舟比赛","世界杯","奥斯卡奖","诺贝尔奖","毕业典礼","婚礼现场",
  "生日派对","摇滚演唱会","时装秀","新闻发布会","军事阅兵","太空发射",
  "人工智能","区块链","虚拟现实","增强现实","无人驾驶","机器人大战",
  "时间旅行","平行宇宙","虫洞","赛博朋克","蒸汽朋克","外星入侵",
  "哈利波特","伏地魔","达斯维达","尤达大师","马里奥","皮卡丘",
  "柯南","哆啦A梦","路飞","鸣人","钢铁侠","灭霸",
  "蒙娜丽莎","最后的晚餐","向日葵","呐喊","维纳斯","思想者",
  "断臂维纳斯","自由引导人民","星月夜","戴珍珠耳环的少女","大卫像","掷铁饼者",
  ],
};

export type Difficulty = keyof typeof WORDS;

const ENGLISH_WORDS: Record<Difficulty, string[]> = {
  easy: [
    "sun", "moon", "star", "house", "tree", "flower", "cat", "dog", "fish", "bird",
    "apple", "banana", "watermelon", "cup", "book", "car", "boat", "airplane", "umbrella", "hat",
    "glasses", "phone", "television", "clock", "cake", "ice cream", "basketball", "soccer ball", "snowman", "candle",
    "backpack", "pencil", "scissors", "light bulb", "bicycle", "train", "balloon", "kite", "ring", "earphones",
  ],
  medium: [
    "giraffe", "elephant", "panda", "penguin", "butterfly", "snail", "crab", "dolphin", "dinosaur", "camel",
    "guitar", "piano", "violin", "helicopter", "rocket", "castle", "lighthouse", "windmill", "rainbow", "volcano",
    "robot", "alien", "mermaid", "unicorn", "Ferris wheel", "roller coaster", "submarine", "telescope", "octopus", "jellyfish",
    "parachute", "excavator", "fire truck", "waterfall", "glacier", "pirate", "treasure chest", "compass", "magic wand", "magnifying glass",
  ],
  hard: [
    "Statue of Liberty", "Eiffel Tower", "Great Wall of China", "Taj Mahal", "Sydney Opera House", "Leaning Tower of Pisa",
    "astronaut", "scarecrow", "tornado", "solar eclipse", "mirage", "time machine", "Bermuda Triangle",
    "Spider-Man", "Cinderella", "Little Red Riding Hood", "Pinocchio", "archaeologist", "orchestra conductor",
    "black hole", "Milky Way", "solar system", "meteor shower", "space station", "ice age",
    "Rubik's Cube", "escape room", "Olympic Games", "graduation ceremony", "fashion show", "rocket launch",
    "virtual reality", "self-driving car", "alien invasion", "Darth Vader", "Mona Lisa", "Starry Night",
  ],
};

export function getRandomWord(difficulty: Difficulty): string {
  const wordList = WORDS[difficulty];
  return wordList[Math.floor(Math.random() * wordList.length)];
}

export function getRandomWords(difficulty: Difficulty, count: number, locale: Locale = "zh-CN"): string[] {
  const wordList = [...(locale === "en" ? ENGLISH_WORDS : WORDS)[difficulty]];
  const selected: string[] = [];
  for (let i = 0; i < Math.min(count, wordList.length); i++) {
    const idx = Math.floor(Math.random() * wordList.length);
    selected.push(wordList.splice(idx, 1)[0]);
  }
  return selected;
}
