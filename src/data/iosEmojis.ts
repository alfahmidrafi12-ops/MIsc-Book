export interface IosEmojiItem {
  char: string;
  name: string;
  file: string;
}

export interface IosEmojiCategory {
  id: string;
  label: string;
  icon: string;
  items: IosEmojiItem[];
}

export const IOS_EMOJI_CATEGORIES: IosEmojiCategory[] = 
[
  {
    "id": "smileys",
    "label": "Smileys & Emotion",
    "icon": "😀",
    "items": [
      {
        "char": "😀",
        "name": "grinning face grinning",
        "file": "1f600.png"
      },
      {
        "char": "😃",
        "name": "smiling face with open mouth smiley",
        "file": "1f603.png"
      },
      {
        "char": "😄",
        "name": "smiling face with open mouth and smiling eyes smile",
        "file": "1f604.png"
      },
      {
        "char": "😁",
        "name": "grinning face with smiling eyes grin",
        "file": "1f601.png"
      },
      {
        "char": "😆",
        "name": "smiling face with open mouth and tightly-closed eyes laughing satisfied",
        "file": "1f606.png"
      },
      {
        "char": "😅",
        "name": "smiling face with open mouth and cold sweat sweat smile",
        "file": "1f605.png"
      },
      {
        "char": "🤣",
        "name": "rolling on the floor laughing",
        "file": "1f923.png"
      },
      {
        "char": "😂",
        "name": "face with tears of joy joy",
        "file": "1f602.png"
      },
      {
        "char": "🙂",
        "name": "slightly smiling face",
        "file": "1f642.png"
      },
      {
        "char": "🙃",
        "name": "upside-down face upside down face",
        "file": "1f643.png"
      },
      {
        "char": "🫠",
        "name": "melting face",
        "file": "1fae0.png"
      },
      {
        "char": "😉",
        "name": "winking face wink",
        "file": "1f609.png"
      },
      {
        "char": "😊",
        "name": "smiling face with smiling eyes blush",
        "file": "1f60a.png"
      },
      {
        "char": "😇",
        "name": "smiling face with halo innocent",
        "file": "1f607.png"
      },
      {
        "char": "🥰",
        "name": "smiling face with smiling eyes and three hearts smiling face with 3 hearts",
        "file": "1f970.png"
      },
      {
        "char": "😍",
        "name": "smiling face with heart-shaped eyes heart eyes",
        "file": "1f60d.png"
      },
      {
        "char": "🤩",
        "name": "grinning face with star eyes star-struck",
        "file": "1f929.png"
      },
      {
        "char": "😘",
        "name": "face throwing a kiss kissing heart",
        "file": "1f618.png"
      },
      {
        "char": "😗",
        "name": "kissing face kissing",
        "file": "1f617.png"
      },
      {
        "char": "☺️",
        "name": "white smiling face relaxed",
        "file": "263a-fe0f.png"
      },
      {
        "char": "😚",
        "name": "kissing face with closed eyes kissing closed eyes",
        "file": "1f61a.png"
      },
      {
        "char": "😙",
        "name": "kissing face with smiling eyes kissing smiling eyes",
        "file": "1f619.png"
      },
      {
        "char": "🥲",
        "name": "smiling face with tear",
        "file": "1f972.png"
      },
      {
        "char": "😋",
        "name": "face savouring delicious food yum",
        "file": "1f60b.png"
      },
      {
        "char": "😛",
        "name": "face with stuck-out tongue stuck out tongue",
        "file": "1f61b.png"
      },
      {
        "char": "😜",
        "name": "face with stuck-out tongue and winking eye stuck out tongue winking eye",
        "file": "1f61c.png"
      },
      {
        "char": "🤪",
        "name": "grinning face with one large and one small eye zany face",
        "file": "1f92a.png"
      },
      {
        "char": "😝",
        "name": "face with stuck-out tongue and tightly-closed eyes stuck out tongue closed eyes",
        "file": "1f61d.png"
      },
      {
        "char": "🤑",
        "name": "money-mouth face money mouth face",
        "file": "1f911.png"
      },
      {
        "char": "🤗",
        "name": "hugging face",
        "file": "1f917.png"
      },
      {
        "char": "🤭",
        "name": "smiling face with smiling eyes and hand covering mouth face with hand over mouth",
        "file": "1f92d.png"
      },
      {
        "char": "🫢",
        "name": "face with open eyes and hand over mouth",
        "file": "1fae2.png"
      },
      {
        "char": "🫣",
        "name": "face with peeking eye",
        "file": "1fae3.png"
      },
      {
        "char": "🤫",
        "name": "face with finger covering closed lips shushing face",
        "file": "1f92b.png"
      },
      {
        "char": "🤔",
        "name": "thinking face",
        "file": "1f914.png"
      },
      {
        "char": "🫡",
        "name": "saluting face",
        "file": "1fae1.png"
      },
      {
        "char": "🤐",
        "name": "zipper-mouth face zipper mouth face",
        "file": "1f910.png"
      },
      {
        "char": "🤨",
        "name": "face with one eyebrow raised face with raised eyebrow",
        "file": "1f928.png"
      },
      {
        "char": "😐",
        "name": "neutral face",
        "file": "1f610.png"
      },
      {
        "char": "😑",
        "name": "expressionless face expressionless",
        "file": "1f611.png"
      },
      {
        "char": "😶",
        "name": "face without mouth no mouth",
        "file": "1f636.png"
      },
      {
        "char": "🫥",
        "name": "dotted line face",
        "file": "1fae5.png"
      },
      {
        "char": "😶‍🌫️",
        "name": "face in clouds",
        "file": "1f636-200d-1f32b-fe0f.png"
      },
      {
        "char": "😏",
        "name": "smirking face smirk",
        "file": "1f60f.png"
      },
      {
        "char": "😒",
        "name": "unamused face unamused",
        "file": "1f612.png"
      },
      {
        "char": "🙄",
        "name": "face with rolling eyes",
        "file": "1f644.png"
      },
      {
        "char": "😬",
        "name": "grimacing face grimacing",
        "file": "1f62c.png"
      },
      {
        "char": "😮‍💨",
        "name": "face exhaling",
        "file": "1f62e-200d-1f4a8.png"
      },
      {
        "char": "🤥",
        "name": "lying face",
        "file": "1f925.png"
      },
      {
        "char": "🫨",
        "name": "shaking face",
        "file": "1fae8.png"
      },
      {
        "char": "🙂‍↔️",
        "name": "head shaking horizontally",
        "file": "1f642-200d-2194-fe0f.png"
      },
      {
        "char": "🙂‍↕️",
        "name": "head shaking vertically",
        "file": "1f642-200d-2195-fe0f.png"
      },
      {
        "char": "😌",
        "name": "relieved face relieved",
        "file": "1f60c.png"
      },
      {
        "char": "😔",
        "name": "pensive face pensive",
        "file": "1f614.png"
      },
      {
        "char": "😪",
        "name": "sleepy face sleepy",
        "file": "1f62a.png"
      },
      {
        "char": "🤤",
        "name": "drooling face",
        "file": "1f924.png"
      },
      {
        "char": "😴",
        "name": "sleeping face sleeping",
        "file": "1f634.png"
      },
      {
        "char": "🫩",
        "name": "face with bags under eyes",
        "file": "1fae9.png"
      },
      {
        "char": "😷",
        "name": "face with medical mask mask",
        "file": "1f637.png"
      },
      {
        "char": "🤒",
        "name": "face with thermometer",
        "file": "1f912.png"
      },
      {
        "char": "🤕",
        "name": "face with head-bandage face with head bandage",
        "file": "1f915.png"
      },
      {
        "char": "🤢",
        "name": "nauseated face",
        "file": "1f922.png"
      },
      {
        "char": "🤮",
        "name": "face with open mouth vomiting face vomiting",
        "file": "1f92e.png"
      },
      {
        "char": "🤧",
        "name": "sneezing face",
        "file": "1f927.png"
      },
      {
        "char": "🥵",
        "name": "overheated face hot face",
        "file": "1f975.png"
      },
      {
        "char": "🥶",
        "name": "freezing face cold face",
        "file": "1f976.png"
      },
      {
        "char": "🥴",
        "name": "face with uneven eyes and wavy mouth woozy face",
        "file": "1f974.png"
      },
      {
        "char": "😵",
        "name": "dizzy face",
        "file": "1f635.png"
      },
      {
        "char": "😵‍💫",
        "name": "face with spiral eyes",
        "file": "1f635-200d-1f4ab.png"
      },
      {
        "char": "🤯",
        "name": "shocked face with exploding head exploding head",
        "file": "1f92f.png"
      },
      {
        "char": "🤠",
        "name": "face with cowboy hat",
        "file": "1f920.png"
      },
      {
        "char": "🥳",
        "name": "face with party horn and party hat partying face",
        "file": "1f973.png"
      },
      {
        "char": "🥸",
        "name": "disguised face",
        "file": "1f978.png"
      },
      {
        "char": "😎",
        "name": "smiling face with sunglasses sunglasses",
        "file": "1f60e.png"
      },
      {
        "char": "🤓",
        "name": "nerd face",
        "file": "1f913.png"
      },
      {
        "char": "🧐",
        "name": "face with monocle",
        "file": "1f9d0.png"
      },
      {
        "char": "😕",
        "name": "confused face confused",
        "file": "1f615.png"
      },
      {
        "char": "🫤",
        "name": "face with diagonal mouth",
        "file": "1fae4.png"
      },
      {
        "char": "😟",
        "name": "worried face worried",
        "file": "1f61f.png"
      },
      {
        "char": "🙁",
        "name": "slightly frowning face",
        "file": "1f641.png"
      },
      {
        "char": "☹️",
        "name": "frowning face white frowning face",
        "file": "2639-fe0f.png"
      },
      {
        "char": "😮",
        "name": "face with open mouth open mouth",
        "file": "1f62e.png"
      },
      {
        "char": "😯",
        "name": "hushed face hushed",
        "file": "1f62f.png"
      },
      {
        "char": "😲",
        "name": "astonished face astonished",
        "file": "1f632.png"
      },
      {
        "char": "😳",
        "name": "flushed face flushed",
        "file": "1f633.png"
      },
      {
        "char": "🥺",
        "name": "face with pleading eyes pleading face",
        "file": "1f97a.png"
      },
      {
        "char": "🥹",
        "name": "face holding back tears",
        "file": "1f979.png"
      },
      {
        "char": "😦",
        "name": "frowning face with open mouth frowning",
        "file": "1f626.png"
      },
      {
        "char": "😧",
        "name": "anguished face anguished",
        "file": "1f627.png"
      },
      {
        "char": "😨",
        "name": "fearful face fearful",
        "file": "1f628.png"
      },
      {
        "char": "😰",
        "name": "face with open mouth and cold sweat cold sweat",
        "file": "1f630.png"
      },
      {
        "char": "😥",
        "name": "disappointed but relieved face disappointed relieved",
        "file": "1f625.png"
      },
      {
        "char": "😢",
        "name": "crying face cry",
        "file": "1f622.png"
      },
      {
        "char": "😭",
        "name": "loudly crying face sob",
        "file": "1f62d.png"
      },
      {
        "char": "😱",
        "name": "face screaming in fear scream",
        "file": "1f631.png"
      },
      {
        "char": "😖",
        "name": "confounded face confounded",
        "file": "1f616.png"
      },
      {
        "char": "😣",
        "name": "persevering face persevere",
        "file": "1f623.png"
      },
      {
        "char": "😞",
        "name": "disappointed face disappointed",
        "file": "1f61e.png"
      },
      {
        "char": "😓",
        "name": "face with cold sweat sweat",
        "file": "1f613.png"
      },
      {
        "char": "😩",
        "name": "weary face weary",
        "file": "1f629.png"
      },
      {
        "char": "😫",
        "name": "tired face",
        "file": "1f62b.png"
      },
      {
        "char": "🥱",
        "name": "yawning face",
        "file": "1f971.png"
      },
      {
        "char": "😤",
        "name": "face with look of triumph triumph",
        "file": "1f624.png"
      },
      {
        "char": "😡",
        "name": "pouting face rage",
        "file": "1f621.png"
      },
      {
        "char": "😠",
        "name": "angry face angry",
        "file": "1f620.png"
      },
      {
        "char": "🤬",
        "name": "serious face with symbols covering mouth face with symbols on mouth",
        "file": "1f92c.png"
      },
      {
        "char": "😈",
        "name": "smiling face with horns smiling imp",
        "file": "1f608.png"
      },
      {
        "char": "👿",
        "name": "imp",
        "file": "1f47f.png"
      },
      {
        "char": "💀",
        "name": "skull",
        "file": "1f480.png"
      },
      {
        "char": "☠️",
        "name": "skull and crossbones",
        "file": "2620-fe0f.png"
      },
      {
        "char": "💩",
        "name": "pile of poo hankey poop shit",
        "file": "1f4a9.png"
      },
      {
        "char": "🤡",
        "name": "clown face",
        "file": "1f921.png"
      },
      {
        "char": "👹",
        "name": "japanese ogre",
        "file": "1f479.png"
      },
      {
        "char": "👺",
        "name": "japanese goblin",
        "file": "1f47a.png"
      },
      {
        "char": "👻",
        "name": "ghost",
        "file": "1f47b.png"
      },
      {
        "char": "👽",
        "name": "extraterrestrial alien alien",
        "file": "1f47d.png"
      },
      {
        "char": "👾",
        "name": "alien monster space invader",
        "file": "1f47e.png"
      },
      {
        "char": "🤖",
        "name": "robot face",
        "file": "1f916.png"
      },
      {
        "char": "😺",
        "name": "smiling cat face with open mouth smiley cat",
        "file": "1f63a.png"
      },
      {
        "char": "😸",
        "name": "grinning cat face with smiling eyes smile cat",
        "file": "1f638.png"
      },
      {
        "char": "😹",
        "name": "cat face with tears of joy joy cat",
        "file": "1f639.png"
      },
      {
        "char": "😻",
        "name": "smiling cat face with heart-shaped eyes heart eyes cat",
        "file": "1f63b.png"
      },
      {
        "char": "😼",
        "name": "cat face with wry smile smirk cat",
        "file": "1f63c.png"
      },
      {
        "char": "😽",
        "name": "kissing cat face with closed eyes kissing cat",
        "file": "1f63d.png"
      },
      {
        "char": "🙀",
        "name": "weary cat face scream cat",
        "file": "1f640.png"
      },
      {
        "char": "😿",
        "name": "crying cat face",
        "file": "1f63f.png"
      },
      {
        "char": "😾",
        "name": "pouting cat face pouting cat",
        "file": "1f63e.png"
      },
      {
        "char": "🙈",
        "name": "see-no-evil monkey see no evil",
        "file": "1f648.png"
      },
      {
        "char": "🙉",
        "name": "hear-no-evil monkey hear no evil",
        "file": "1f649.png"
      },
      {
        "char": "🙊",
        "name": "speak-no-evil monkey speak no evil",
        "file": "1f64a.png"
      },
      {
        "char": "💌",
        "name": "love letter",
        "file": "1f48c.png"
      },
      {
        "char": "💘",
        "name": "heart with arrow cupid",
        "file": "1f498.png"
      },
      {
        "char": "💝",
        "name": "heart with ribbon gift heart",
        "file": "1f49d.png"
      },
      {
        "char": "💖",
        "name": "sparkling heart",
        "file": "1f496.png"
      },
      {
        "char": "💗",
        "name": "growing heart heartpulse",
        "file": "1f497.png"
      },
      {
        "char": "💓",
        "name": "beating heart heartbeat",
        "file": "1f493.png"
      },
      {
        "char": "💞",
        "name": "revolving hearts",
        "file": "1f49e.png"
      },
      {
        "char": "💕",
        "name": "two hearts",
        "file": "1f495.png"
      },
      {
        "char": "💟",
        "name": "heart decoration",
        "file": "1f49f.png"
      },
      {
        "char": "❣️",
        "name": "heart exclamation heavy heart exclamation mark ornament",
        "file": "2763-fe0f.png"
      },
      {
        "char": "💔",
        "name": "broken heart",
        "file": "1f494.png"
      },
      {
        "char": "❤️‍🔥",
        "name": "heart on fire",
        "file": "2764-fe0f-200d-1f525.png"
      },
      {
        "char": "❤️‍🩹",
        "name": "mending heart",
        "file": "2764-fe0f-200d-1fa79.png"
      },
      {
        "char": "❤️",
        "name": "heavy black heart heart",
        "file": "2764-fe0f.png"
      },
      {
        "char": "🩷",
        "name": "pink heart",
        "file": "1fa77.png"
      },
      {
        "char": "🧡",
        "name": "orange heart",
        "file": "1f9e1.png"
      },
      {
        "char": "💛",
        "name": "yellow heart",
        "file": "1f49b.png"
      },
      {
        "char": "💚",
        "name": "green heart",
        "file": "1f49a.png"
      },
      {
        "char": "💙",
        "name": "blue heart",
        "file": "1f499.png"
      },
      {
        "char": "🩵",
        "name": "light blue heart",
        "file": "1fa75.png"
      },
      {
        "char": "💜",
        "name": "purple heart",
        "file": "1f49c.png"
      },
      {
        "char": "🤎",
        "name": "brown heart",
        "file": "1f90e.png"
      },
      {
        "char": "🖤",
        "name": "black heart",
        "file": "1f5a4.png"
      },
      {
        "char": "🩶",
        "name": "grey heart",
        "file": "1fa76.png"
      },
      {
        "char": "🤍",
        "name": "white heart",
        "file": "1f90d.png"
      },
      {
        "char": "💋",
        "name": "kiss mark kiss",
        "file": "1f48b.png"
      },
      {
        "char": "💯",
        "name": "hundred points symbol 100",
        "file": "1f4af.png"
      },
      {
        "char": "💢",
        "name": "anger symbol anger",
        "file": "1f4a2.png"
      },
      {
        "char": "💥",
        "name": "collision symbol boom collision",
        "file": "1f4a5.png"
      },
      {
        "char": "💫",
        "name": "dizzy symbol dizzy",
        "file": "1f4ab.png"
      },
      {
        "char": "💦",
        "name": "splashing sweat symbol sweat drops",
        "file": "1f4a6.png"
      },
      {
        "char": "💨",
        "name": "dash symbol dash",
        "file": "1f4a8.png"
      },
      {
        "char": "🕳️",
        "name": "hole",
        "file": "1f573-fe0f.png"
      },
      {
        "char": "💬",
        "name": "speech balloon",
        "file": "1f4ac.png"
      },
      {
        "char": "👁️‍🗨️",
        "name": "eye in speech bubble eye-in-speech-bubble",
        "file": "1f441-fe0f-200d-1f5e8-fe0f.png"
      },
      {
        "char": "🗨️",
        "name": "left speech bubble",
        "file": "1f5e8-fe0f.png"
      },
      {
        "char": "🗯️",
        "name": "right anger bubble",
        "file": "1f5ef-fe0f.png"
      },
      {
        "char": "💭",
        "name": "thought balloon",
        "file": "1f4ad.png"
      },
      {
        "char": "💤",
        "name": "sleeping symbol zzz",
        "file": "1f4a4.png"
      }
    ]
  },
  {
    "id": "people",
    "label": "People & Body",
    "icon": "👋",
    "items": [
      {
        "char": "👋",
        "name": "waving hand sign wave",
        "file": "1f44b.png"
      },
      {
        "char": "🤚",
        "name": "raised back of hand",
        "file": "1f91a.png"
      },
      {
        "char": "🖐️",
        "name": "hand with fingers splayed raised hand with fingers splayed",
        "file": "1f590-fe0f.png"
      },
      {
        "char": "✋",
        "name": "raised hand hand",
        "file": "270b.png"
      },
      {
        "char": "🖖",
        "name": "raised hand with part between middle and ring fingers spock-hand",
        "file": "1f596.png"
      },
      {
        "char": "🫱",
        "name": "rightwards hand",
        "file": "1faf1.png"
      },
      {
        "char": "🫲",
        "name": "leftwards hand",
        "file": "1faf2.png"
      },
      {
        "char": "🫳",
        "name": "palm down hand",
        "file": "1faf3.png"
      },
      {
        "char": "🫴",
        "name": "palm up hand",
        "file": "1faf4.png"
      },
      {
        "char": "🫷",
        "name": "leftwards pushing hand",
        "file": "1faf7.png"
      },
      {
        "char": "🫸",
        "name": "rightwards pushing hand",
        "file": "1faf8.png"
      },
      {
        "char": "👌",
        "name": "ok hand sign ok hand",
        "file": "1f44c.png"
      },
      {
        "char": "🤌",
        "name": "pinched fingers",
        "file": "1f90c.png"
      },
      {
        "char": "🤏",
        "name": "pinching hand",
        "file": "1f90f.png"
      },
      {
        "char": "✌️",
        "name": "victory hand v",
        "file": "270c-fe0f.png"
      },
      {
        "char": "🤞",
        "name": "hand with index and middle fingers crossed crossed fingers",
        "file": "1f91e.png"
      },
      {
        "char": "🫰",
        "name": "hand with index finger and thumb crossed",
        "file": "1faf0.png"
      },
      {
        "char": "🤟",
        "name": "i love you hand sign",
        "file": "1f91f.png"
      },
      {
        "char": "🤘",
        "name": "sign of the horns the horns",
        "file": "1f918.png"
      },
      {
        "char": "🤙",
        "name": "call me hand",
        "file": "1f919.png"
      },
      {
        "char": "👈",
        "name": "white left pointing backhand index point left",
        "file": "1f448.png"
      },
      {
        "char": "👉",
        "name": "white right pointing backhand index point right",
        "file": "1f449.png"
      },
      {
        "char": "👆",
        "name": "white up pointing backhand index point up 2",
        "file": "1f446.png"
      },
      {
        "char": "🖕",
        "name": "reversed hand with middle finger extended middle finger",
        "file": "1f595.png"
      },
      {
        "char": "👇",
        "name": "white down pointing backhand index point down",
        "file": "1f447.png"
      },
      {
        "char": "☝️",
        "name": "white up pointing index point up",
        "file": "261d-fe0f.png"
      },
      {
        "char": "🫵",
        "name": "index pointing at the viewer",
        "file": "1faf5.png"
      },
      {
        "char": "👍",
        "name": "thumbs up sign +1 thumbsup",
        "file": "1f44d.png"
      },
      {
        "char": "👎",
        "name": "thumbs down sign -1 thumbsdown",
        "file": "1f44e.png"
      },
      {
        "char": "✊",
        "name": "raised fist fist",
        "file": "270a.png"
      },
      {
        "char": "👊",
        "name": "fisted hand sign facepunch punch",
        "file": "1f44a.png"
      },
      {
        "char": "🤛",
        "name": "left-facing fist",
        "file": "1f91b.png"
      },
      {
        "char": "🤜",
        "name": "right-facing fist",
        "file": "1f91c.png"
      },
      {
        "char": "👏",
        "name": "clapping hands sign clap",
        "file": "1f44f.png"
      },
      {
        "char": "🙌",
        "name": "person raising both hands in celebration raised hands",
        "file": "1f64c.png"
      },
      {
        "char": "🫶",
        "name": "heart hands",
        "file": "1faf6.png"
      },
      {
        "char": "👐",
        "name": "open hands sign open hands",
        "file": "1f450.png"
      },
      {
        "char": "🤲",
        "name": "palms up together",
        "file": "1f932.png"
      },
      {
        "char": "🤝",
        "name": "handshake",
        "file": "1f91d.png"
      },
      {
        "char": "🙏",
        "name": "person with folded hands pray",
        "file": "1f64f.png"
      },
      {
        "char": "✍️",
        "name": "writing hand",
        "file": "270d-fe0f.png"
      },
      {
        "char": "💅",
        "name": "nail polish nail care",
        "file": "1f485.png"
      },
      {
        "char": "🤳",
        "name": "selfie",
        "file": "1f933.png"
      },
      {
        "char": "💪",
        "name": "flexed biceps muscle",
        "file": "1f4aa.png"
      },
      {
        "char": "🦾",
        "name": "mechanical arm",
        "file": "1f9be.png"
      },
      {
        "char": "🦿",
        "name": "mechanical leg",
        "file": "1f9bf.png"
      },
      {
        "char": "🦵",
        "name": "leg",
        "file": "1f9b5.png"
      },
      {
        "char": "🦶",
        "name": "foot",
        "file": "1f9b6.png"
      },
      {
        "char": "👂",
        "name": "ear",
        "file": "1f442.png"
      },
      {
        "char": "🦻",
        "name": "ear with hearing aid",
        "file": "1f9bb.png"
      },
      {
        "char": "👃",
        "name": "nose",
        "file": "1f443.png"
      },
      {
        "char": "🧠",
        "name": "brain",
        "file": "1f9e0.png"
      },
      {
        "char": "🫀",
        "name": "anatomical heart",
        "file": "1fac0.png"
      },
      {
        "char": "🫁",
        "name": "lungs",
        "file": "1fac1.png"
      },
      {
        "char": "🦷",
        "name": "tooth",
        "file": "1f9b7.png"
      },
      {
        "char": "🦴",
        "name": "bone",
        "file": "1f9b4.png"
      },
      {
        "char": "👀",
        "name": "eyes",
        "file": "1f440.png"
      },
      {
        "char": "👁️",
        "name": "eye",
        "file": "1f441-fe0f.png"
      },
      {
        "char": "👅",
        "name": "tongue",
        "file": "1f445.png"
      },
      {
        "char": "👄",
        "name": "mouth lips",
        "file": "1f444.png"
      },
      {
        "char": "🫦",
        "name": "biting lip",
        "file": "1fae6.png"
      },
      {
        "char": "👶",
        "name": "baby",
        "file": "1f476.png"
      },
      {
        "char": "🧒",
        "name": "child",
        "file": "1f9d2.png"
      },
      {
        "char": "👦",
        "name": "boy",
        "file": "1f466.png"
      },
      {
        "char": "👧",
        "name": "girl",
        "file": "1f467.png"
      },
      {
        "char": "🧑",
        "name": "adult",
        "file": "1f9d1.png"
      },
      {
        "char": "👱",
        "name": "person with blond hair",
        "file": "1f471.png"
      },
      {
        "char": "👨",
        "name": "man",
        "file": "1f468.png"
      },
      {
        "char": "🧔",
        "name": "bearded person",
        "file": "1f9d4.png"
      },
      {
        "char": "🧔‍♂️",
        "name": "man: beard man with beard",
        "file": "1f9d4-200d-2642-fe0f.png"
      },
      {
        "char": "🧔‍♀️",
        "name": "woman: beard woman with beard",
        "file": "1f9d4-200d-2640-fe0f.png"
      },
      {
        "char": "👨‍🦰",
        "name": "man: red hair red haired man",
        "file": "1f468-200d-1f9b0.png"
      },
      {
        "char": "👨‍🦱",
        "name": "man: curly hair curly haired man",
        "file": "1f468-200d-1f9b1.png"
      },
      {
        "char": "👨‍🦳",
        "name": "man: white hair white haired man",
        "file": "1f468-200d-1f9b3.png"
      },
      {
        "char": "👨‍🦲",
        "name": "man: bald bald man",
        "file": "1f468-200d-1f9b2.png"
      },
      {
        "char": "👩",
        "name": "woman",
        "file": "1f469.png"
      },
      {
        "char": "👩‍🦰",
        "name": "woman: red hair red haired woman",
        "file": "1f469-200d-1f9b0.png"
      },
      {
        "char": "🧑‍🦰",
        "name": "person: red hair red haired person",
        "file": "1f9d1-200d-1f9b0.png"
      },
      {
        "char": "👩‍🦱",
        "name": "woman: curly hair curly haired woman",
        "file": "1f469-200d-1f9b1.png"
      },
      {
        "char": "🧑‍🦱",
        "name": "person: curly hair curly haired person",
        "file": "1f9d1-200d-1f9b1.png"
      },
      {
        "char": "👩‍🦳",
        "name": "woman: white hair white haired woman",
        "file": "1f469-200d-1f9b3.png"
      },
      {
        "char": "🧑‍🦳",
        "name": "person: white hair white haired person",
        "file": "1f9d1-200d-1f9b3.png"
      },
      {
        "char": "👩‍🦲",
        "name": "woman: bald bald woman",
        "file": "1f469-200d-1f9b2.png"
      },
      {
        "char": "🧑‍🦲",
        "name": "person: bald bald person",
        "file": "1f9d1-200d-1f9b2.png"
      },
      {
        "char": "👱‍♀️",
        "name": "woman: blond hair blond-haired-woman",
        "file": "1f471-200d-2640-fe0f.png"
      },
      {
        "char": "👱‍♂️",
        "name": "man: blond hair blond-haired-man",
        "file": "1f471-200d-2642-fe0f.png"
      },
      {
        "char": "🧓",
        "name": "older adult",
        "file": "1f9d3.png"
      },
      {
        "char": "👴",
        "name": "older man",
        "file": "1f474.png"
      },
      {
        "char": "👵",
        "name": "older woman",
        "file": "1f475.png"
      },
      {
        "char": "🙍",
        "name": "person frowning",
        "file": "1f64d.png"
      },
      {
        "char": "🙍‍♂️",
        "name": "man frowning man-frowning",
        "file": "1f64d-200d-2642-fe0f.png"
      },
      {
        "char": "🙍‍♀️",
        "name": "woman frowning woman-frowning",
        "file": "1f64d-200d-2640-fe0f.png"
      },
      {
        "char": "🙎",
        "name": "person with pouting face",
        "file": "1f64e.png"
      },
      {
        "char": "🙎‍♂️",
        "name": "man pouting man-pouting",
        "file": "1f64e-200d-2642-fe0f.png"
      },
      {
        "char": "🙎‍♀️",
        "name": "woman pouting woman-pouting",
        "file": "1f64e-200d-2640-fe0f.png"
      },
      {
        "char": "🙅",
        "name": "face with no good gesture no good",
        "file": "1f645.png"
      },
      {
        "char": "🙅‍♂️",
        "name": "man gesturing no man-gesturing-no",
        "file": "1f645-200d-2642-fe0f.png"
      },
      {
        "char": "🙅‍♀️",
        "name": "woman gesturing no woman-gesturing-no",
        "file": "1f645-200d-2640-fe0f.png"
      },
      {
        "char": "🙆",
        "name": "face with ok gesture ok woman",
        "file": "1f646.png"
      },
      {
        "char": "🙆‍♂️",
        "name": "man gesturing ok man-gesturing-ok",
        "file": "1f646-200d-2642-fe0f.png"
      },
      {
        "char": "🙆‍♀️",
        "name": "woman gesturing ok woman-gesturing-ok",
        "file": "1f646-200d-2640-fe0f.png"
      },
      {
        "char": "💁",
        "name": "information desk person",
        "file": "1f481.png"
      },
      {
        "char": "💁‍♂️",
        "name": "man tipping hand man-tipping-hand",
        "file": "1f481-200d-2642-fe0f.png"
      },
      {
        "char": "💁‍♀️",
        "name": "woman tipping hand woman-tipping-hand",
        "file": "1f481-200d-2640-fe0f.png"
      },
      {
        "char": "🙋",
        "name": "happy person raising one hand raising hand",
        "file": "1f64b.png"
      },
      {
        "char": "🙋‍♂️",
        "name": "man raising hand man-raising-hand",
        "file": "1f64b-200d-2642-fe0f.png"
      },
      {
        "char": "🙋‍♀️",
        "name": "woman raising hand woman-raising-hand",
        "file": "1f64b-200d-2640-fe0f.png"
      },
      {
        "char": "🧏",
        "name": "deaf person",
        "file": "1f9cf.png"
      },
      {
        "char": "🧏‍♂️",
        "name": "deaf man",
        "file": "1f9cf-200d-2642-fe0f.png"
      },
      {
        "char": "🧏‍♀️",
        "name": "deaf woman",
        "file": "1f9cf-200d-2640-fe0f.png"
      },
      {
        "char": "🙇",
        "name": "person bowing deeply bow",
        "file": "1f647.png"
      },
      {
        "char": "🙇‍♂️",
        "name": "man bowing man-bowing",
        "file": "1f647-200d-2642-fe0f.png"
      },
      {
        "char": "🙇‍♀️",
        "name": "woman bowing woman-bowing",
        "file": "1f647-200d-2640-fe0f.png"
      },
      {
        "char": "🤦",
        "name": "face palm",
        "file": "1f926.png"
      },
      {
        "char": "🤦‍♂️",
        "name": "man facepalming man-facepalming",
        "file": "1f926-200d-2642-fe0f.png"
      },
      {
        "char": "🤦‍♀️",
        "name": "woman facepalming woman-facepalming",
        "file": "1f926-200d-2640-fe0f.png"
      },
      {
        "char": "🤷",
        "name": "shrug",
        "file": "1f937.png"
      },
      {
        "char": "🤷‍♂️",
        "name": "man shrugging man-shrugging",
        "file": "1f937-200d-2642-fe0f.png"
      },
      {
        "char": "🤷‍♀️",
        "name": "woman shrugging woman-shrugging",
        "file": "1f937-200d-2640-fe0f.png"
      },
      {
        "char": "🧑‍⚕️",
        "name": "health worker",
        "file": "1f9d1-200d-2695-fe0f.png"
      },
      {
        "char": "👨‍⚕️",
        "name": "man health worker male-doctor",
        "file": "1f468-200d-2695-fe0f.png"
      },
      {
        "char": "👩‍⚕️",
        "name": "woman health worker female-doctor",
        "file": "1f469-200d-2695-fe0f.png"
      },
      {
        "char": "🧑‍🎓",
        "name": "student",
        "file": "1f9d1-200d-1f393.png"
      },
      {
        "char": "👨‍🎓",
        "name": "man student male-student",
        "file": "1f468-200d-1f393.png"
      },
      {
        "char": "👩‍🎓",
        "name": "woman student female-student",
        "file": "1f469-200d-1f393.png"
      },
      {
        "char": "🧑‍🏫",
        "name": "teacher",
        "file": "1f9d1-200d-1f3eb.png"
      },
      {
        "char": "👨‍🏫",
        "name": "man teacher male-teacher",
        "file": "1f468-200d-1f3eb.png"
      },
      {
        "char": "👩‍🏫",
        "name": "woman teacher female-teacher",
        "file": "1f469-200d-1f3eb.png"
      },
      {
        "char": "🧑‍⚖️",
        "name": "judge",
        "file": "1f9d1-200d-2696-fe0f.png"
      },
      {
        "char": "👨‍⚖️",
        "name": "man judge male-judge",
        "file": "1f468-200d-2696-fe0f.png"
      },
      {
        "char": "👩‍⚖️",
        "name": "woman judge female-judge",
        "file": "1f469-200d-2696-fe0f.png"
      },
      {
        "char": "🧑‍🌾",
        "name": "farmer",
        "file": "1f9d1-200d-1f33e.png"
      },
      {
        "char": "👨‍🌾",
        "name": "man farmer male-farmer",
        "file": "1f468-200d-1f33e.png"
      },
      {
        "char": "👩‍🌾",
        "name": "woman farmer female-farmer",
        "file": "1f469-200d-1f33e.png"
      },
      {
        "char": "🧑‍🍳",
        "name": "cook",
        "file": "1f9d1-200d-1f373.png"
      },
      {
        "char": "👨‍🍳",
        "name": "man cook male-cook",
        "file": "1f468-200d-1f373.png"
      },
      {
        "char": "👩‍🍳",
        "name": "woman cook female-cook",
        "file": "1f469-200d-1f373.png"
      },
      {
        "char": "🧑‍🔧",
        "name": "mechanic",
        "file": "1f9d1-200d-1f527.png"
      },
      {
        "char": "👨‍🔧",
        "name": "man mechanic male-mechanic",
        "file": "1f468-200d-1f527.png"
      },
      {
        "char": "👩‍🔧",
        "name": "woman mechanic female-mechanic",
        "file": "1f469-200d-1f527.png"
      },
      {
        "char": "🧑‍🏭",
        "name": "factory worker",
        "file": "1f9d1-200d-1f3ed.png"
      },
      {
        "char": "👨‍🏭",
        "name": "man factory worker male-factory-worker",
        "file": "1f468-200d-1f3ed.png"
      },
      {
        "char": "👩‍🏭",
        "name": "woman factory worker female-factory-worker",
        "file": "1f469-200d-1f3ed.png"
      },
      {
        "char": "🧑‍💼",
        "name": "office worker",
        "file": "1f9d1-200d-1f4bc.png"
      },
      {
        "char": "👨‍💼",
        "name": "man office worker male-office-worker",
        "file": "1f468-200d-1f4bc.png"
      },
      {
        "char": "👩‍💼",
        "name": "woman office worker female-office-worker",
        "file": "1f469-200d-1f4bc.png"
      },
      {
        "char": "🧑‍🔬",
        "name": "scientist",
        "file": "1f9d1-200d-1f52c.png"
      },
      {
        "char": "👨‍🔬",
        "name": "man scientist male-scientist",
        "file": "1f468-200d-1f52c.png"
      },
      {
        "char": "👩‍🔬",
        "name": "woman scientist female-scientist",
        "file": "1f469-200d-1f52c.png"
      },
      {
        "char": "🧑‍💻",
        "name": "technologist",
        "file": "1f9d1-200d-1f4bb.png"
      },
      {
        "char": "👨‍💻",
        "name": "man technologist male-technologist",
        "file": "1f468-200d-1f4bb.png"
      },
      {
        "char": "👩‍💻",
        "name": "woman technologist female-technologist",
        "file": "1f469-200d-1f4bb.png"
      },
      {
        "char": "🧑‍🎤",
        "name": "singer",
        "file": "1f9d1-200d-1f3a4.png"
      },
      {
        "char": "👨‍🎤",
        "name": "man singer male-singer",
        "file": "1f468-200d-1f3a4.png"
      },
      {
        "char": "👩‍🎤",
        "name": "woman singer female-singer",
        "file": "1f469-200d-1f3a4.png"
      },
      {
        "char": "🧑‍🎨",
        "name": "artist",
        "file": "1f9d1-200d-1f3a8.png"
      },
      {
        "char": "👨‍🎨",
        "name": "man artist male-artist",
        "file": "1f468-200d-1f3a8.png"
      },
      {
        "char": "👩‍🎨",
        "name": "woman artist female-artist",
        "file": "1f469-200d-1f3a8.png"
      },
      {
        "char": "🧑‍✈️",
        "name": "pilot",
        "file": "1f9d1-200d-2708-fe0f.png"
      },
      {
        "char": "👨‍✈️",
        "name": "man pilot male-pilot",
        "file": "1f468-200d-2708-fe0f.png"
      },
      {
        "char": "👩‍✈️",
        "name": "woman pilot female-pilot",
        "file": "1f469-200d-2708-fe0f.png"
      },
      {
        "char": "🧑‍🚀",
        "name": "astronaut",
        "file": "1f9d1-200d-1f680.png"
      },
      {
        "char": "👨‍🚀",
        "name": "man astronaut male-astronaut",
        "file": "1f468-200d-1f680.png"
      },
      {
        "char": "👩‍🚀",
        "name": "woman astronaut female-astronaut",
        "file": "1f469-200d-1f680.png"
      },
      {
        "char": "🧑‍🚒",
        "name": "firefighter",
        "file": "1f9d1-200d-1f692.png"
      },
      {
        "char": "👨‍🚒",
        "name": "man firefighter male-firefighter",
        "file": "1f468-200d-1f692.png"
      },
      {
        "char": "👩‍🚒",
        "name": "woman firefighter female-firefighter",
        "file": "1f469-200d-1f692.png"
      },
      {
        "char": "👮",
        "name": "police officer cop",
        "file": "1f46e.png"
      },
      {
        "char": "👮‍♂️",
        "name": "man police officer male-police-officer",
        "file": "1f46e-200d-2642-fe0f.png"
      },
      {
        "char": "👮‍♀️",
        "name": "woman police officer female-police-officer",
        "file": "1f46e-200d-2640-fe0f.png"
      },
      {
        "char": "🕵️",
        "name": "detective sleuth or spy",
        "file": "1f575-fe0f.png"
      },
      {
        "char": "🕵️‍♂️",
        "name": "man detective male-detective",
        "file": "1f575-fe0f-200d-2642-fe0f.png"
      },
      {
        "char": "🕵️‍♀️",
        "name": "woman detective female-detective",
        "file": "1f575-fe0f-200d-2640-fe0f.png"
      },
      {
        "char": "💂",
        "name": "guardsman",
        "file": "1f482.png"
      },
      {
        "char": "💂‍♂️",
        "name": "man guard male-guard",
        "file": "1f482-200d-2642-fe0f.png"
      },
      {
        "char": "💂‍♀️",
        "name": "woman guard female-guard",
        "file": "1f482-200d-2640-fe0f.png"
      },
      {
        "char": "🥷",
        "name": "ninja",
        "file": "1f977.png"
      },
      {
        "char": "👷",
        "name": "construction worker",
        "file": "1f477.png"
      },
      {
        "char": "👷‍♂️",
        "name": "man construction worker male-construction-worker",
        "file": "1f477-200d-2642-fe0f.png"
      },
      {
        "char": "👷‍♀️",
        "name": "woman construction worker female-construction-worker",
        "file": "1f477-200d-2640-fe0f.png"
      },
      {
        "char": "🫅",
        "name": "person with crown",
        "file": "1fac5.png"
      },
      {
        "char": "🤴",
        "name": "prince",
        "file": "1f934.png"
      },
      {
        "char": "👸",
        "name": "princess",
        "file": "1f478.png"
      },
      {
        "char": "👳",
        "name": "man with turban",
        "file": "1f473.png"
      },
      {
        "char": "👳‍♂️",
        "name": "man wearing turban man-wearing-turban",
        "file": "1f473-200d-2642-fe0f.png"
      },
      {
        "char": "👳‍♀️",
        "name": "woman wearing turban woman-wearing-turban",
        "file": "1f473-200d-2640-fe0f.png"
      },
      {
        "char": "👲",
        "name": "man with gua pi mao",
        "file": "1f472.png"
      },
      {
        "char": "🧕",
        "name": "person with headscarf",
        "file": "1f9d5.png"
      },
      {
        "char": "🤵",
        "name": "man in tuxedo person in tuxedo",
        "file": "1f935.png"
      },
      {
        "char": "🤵‍♂️",
        "name": "man in tuxedo",
        "file": "1f935-200d-2642-fe0f.png"
      },
      {
        "char": "🤵‍♀️",
        "name": "woman in tuxedo",
        "file": "1f935-200d-2640-fe0f.png"
      },
      {
        "char": "👰",
        "name": "bride with veil",
        "file": "1f470.png"
      },
      {
        "char": "👰‍♂️",
        "name": "man with veil",
        "file": "1f470-200d-2642-fe0f.png"
      },
      {
        "char": "👰‍♀️",
        "name": "woman with veil",
        "file": "1f470-200d-2640-fe0f.png"
      },
      {
        "char": "🤰",
        "name": "pregnant woman",
        "file": "1f930.png"
      },
      {
        "char": "🫃",
        "name": "pregnant man",
        "file": "1fac3.png"
      },
      {
        "char": "🫄",
        "name": "pregnant person",
        "file": "1fac4.png"
      },
      {
        "char": "🤱",
        "name": "breast-feeding",
        "file": "1f931.png"
      },
      {
        "char": "👩‍🍼",
        "name": "woman feeding baby",
        "file": "1f469-200d-1f37c.png"
      },
      {
        "char": "👨‍🍼",
        "name": "man feeding baby",
        "file": "1f468-200d-1f37c.png"
      },
      {
        "char": "🧑‍🍼",
        "name": "person feeding baby",
        "file": "1f9d1-200d-1f37c.png"
      },
      {
        "char": "👼",
        "name": "baby angel angel",
        "file": "1f47c.png"
      },
      {
        "char": "🎅",
        "name": "father christmas santa",
        "file": "1f385.png"
      },
      {
        "char": "🤶",
        "name": "mother christmas mrs claus",
        "file": "1f936.png"
      },
      {
        "char": "🧑‍🎄",
        "name": "mx claus",
        "file": "1f9d1-200d-1f384.png"
      },
      {
        "char": "🦸",
        "name": "superhero",
        "file": "1f9b8.png"
      },
      {
        "char": "🦸‍♂️",
        "name": "man superhero male superhero",
        "file": "1f9b8-200d-2642-fe0f.png"
      },
      {
        "char": "🦸‍♀️",
        "name": "woman superhero female superhero",
        "file": "1f9b8-200d-2640-fe0f.png"
      },
      {
        "char": "🦹",
        "name": "supervillain",
        "file": "1f9b9.png"
      },
      {
        "char": "🦹‍♂️",
        "name": "man supervillain male supervillain",
        "file": "1f9b9-200d-2642-fe0f.png"
      },
      {
        "char": "🦹‍♀️",
        "name": "woman supervillain female supervillain",
        "file": "1f9b9-200d-2640-fe0f.png"
      },
      {
        "char": "🧙",
        "name": "mage",
        "file": "1f9d9.png"
      },
      {
        "char": "🧙‍♂️",
        "name": "man mage male mage",
        "file": "1f9d9-200d-2642-fe0f.png"
      },
      {
        "char": "🧙‍♀️",
        "name": "woman mage female mage",
        "file": "1f9d9-200d-2640-fe0f.png"
      },
      {
        "char": "🧚",
        "name": "fairy",
        "file": "1f9da.png"
      },
      {
        "char": "🧚‍♂️",
        "name": "man fairy male fairy",
        "file": "1f9da-200d-2642-fe0f.png"
      },
      {
        "char": "🧚‍♀️",
        "name": "woman fairy female fairy",
        "file": "1f9da-200d-2640-fe0f.png"
      },
      {
        "char": "🧛",
        "name": "vampire",
        "file": "1f9db.png"
      },
      {
        "char": "🧛‍♂️",
        "name": "man vampire male vampire",
        "file": "1f9db-200d-2642-fe0f.png"
      },
      {
        "char": "🧛‍♀️",
        "name": "woman vampire female vampire",
        "file": "1f9db-200d-2640-fe0f.png"
      },
      {
        "char": "🧜",
        "name": "merperson",
        "file": "1f9dc.png"
      },
      {
        "char": "🧜‍♂️",
        "name": "merman",
        "file": "1f9dc-200d-2642-fe0f.png"
      },
      {
        "char": "🧜‍♀️",
        "name": "mermaid",
        "file": "1f9dc-200d-2640-fe0f.png"
      },
      {
        "char": "🧝",
        "name": "elf",
        "file": "1f9dd.png"
      },
      {
        "char": "🧝‍♂️",
        "name": "man elf male elf",
        "file": "1f9dd-200d-2642-fe0f.png"
      },
      {
        "char": "🧝‍♀️",
        "name": "woman elf female elf",
        "file": "1f9dd-200d-2640-fe0f.png"
      },
      {
        "char": "🧞",
        "name": "genie",
        "file": "1f9de.png"
      },
      {
        "char": "🧞‍♂️",
        "name": "man genie male genie",
        "file": "1f9de-200d-2642-fe0f.png"
      },
      {
        "char": "🧞‍♀️",
        "name": "woman genie female genie",
        "file": "1f9de-200d-2640-fe0f.png"
      },
      {
        "char": "🧟",
        "name": "zombie",
        "file": "1f9df.png"
      },
      {
        "char": "🧟‍♂️",
        "name": "man zombie male zombie",
        "file": "1f9df-200d-2642-fe0f.png"
      },
      {
        "char": "🧟‍♀️",
        "name": "woman zombie female zombie",
        "file": "1f9df-200d-2640-fe0f.png"
      },
      {
        "char": "🧌",
        "name": "troll",
        "file": "1f9cc.png"
      },
      {
        "char": "💆",
        "name": "face massage massage",
        "file": "1f486.png"
      },
      {
        "char": "💆‍♂️",
        "name": "man getting massage man-getting-massage",
        "file": "1f486-200d-2642-fe0f.png"
      },
      {
        "char": "💆‍♀️",
        "name": "woman getting massage woman-getting-massage",
        "file": "1f486-200d-2640-fe0f.png"
      },
      {
        "char": "💇",
        "name": "haircut",
        "file": "1f487.png"
      },
      {
        "char": "💇‍♂️",
        "name": "man getting haircut man-getting-haircut",
        "file": "1f487-200d-2642-fe0f.png"
      },
      {
        "char": "💇‍♀️",
        "name": "woman getting haircut woman-getting-haircut",
        "file": "1f487-200d-2640-fe0f.png"
      },
      {
        "char": "🚶",
        "name": "pedestrian walking",
        "file": "1f6b6.png"
      },
      {
        "char": "🚶‍♂️",
        "name": "man walking man-walking",
        "file": "1f6b6-200d-2642-fe0f.png"
      },
      {
        "char": "🚶‍♀️",
        "name": "woman walking woman-walking",
        "file": "1f6b6-200d-2640-fe0f.png"
      },
      {
        "char": "🚶‍➡️",
        "name": "person walking facing right",
        "file": "1f6b6-200d-27a1-fe0f.png"
      },
      {
        "char": "🚶‍♀️‍➡️",
        "name": "woman walking facing right",
        "file": "1f6b6-200d-2640-fe0f-200d-27a1-fe0f.png"
      },
      {
        "char": "🚶‍♂️‍➡️",
        "name": "man walking facing right",
        "file": "1f6b6-200d-2642-fe0f-200d-27a1-fe0f.png"
      },
      {
        "char": "🧍",
        "name": "standing person",
        "file": "1f9cd.png"
      },
      {
        "char": "🧍‍♂️",
        "name": "man standing",
        "file": "1f9cd-200d-2642-fe0f.png"
      },
      {
        "char": "🧍‍♀️",
        "name": "woman standing",
        "file": "1f9cd-200d-2640-fe0f.png"
      },
      {
        "char": "🧎",
        "name": "kneeling person",
        "file": "1f9ce.png"
      },
      {
        "char": "🧎‍♂️",
        "name": "man kneeling",
        "file": "1f9ce-200d-2642-fe0f.png"
      },
      {
        "char": "🧎‍♀️",
        "name": "woman kneeling",
        "file": "1f9ce-200d-2640-fe0f.png"
      },
      {
        "char": "🧎‍➡️",
        "name": "person kneeling facing right",
        "file": "1f9ce-200d-27a1-fe0f.png"
      },
      {
        "char": "🧎‍♀️‍➡️",
        "name": "woman kneeling facing right",
        "file": "1f9ce-200d-2640-fe0f-200d-27a1-fe0f.png"
      },
      {
        "char": "🧎‍♂️‍➡️",
        "name": "man kneeling facing right",
        "file": "1f9ce-200d-2642-fe0f-200d-27a1-fe0f.png"
      },
      {
        "char": "🧑‍🦯",
        "name": "person with white cane person with probing cane",
        "file": "1f9d1-200d-1f9af.png"
      },
      {
        "char": "🧑‍🦯‍➡️",
        "name": "person with white cane facing right",
        "file": "1f9d1-200d-1f9af-200d-27a1-fe0f.png"
      },
      {
        "char": "👨‍🦯",
        "name": "man with white cane man with probing cane",
        "file": "1f468-200d-1f9af.png"
      },
      {
        "char": "👨‍🦯‍➡️",
        "name": "man with white cane facing right",
        "file": "1f468-200d-1f9af-200d-27a1-fe0f.png"
      },
      {
        "char": "👩‍🦯",
        "name": "woman with white cane woman with probing cane",
        "file": "1f469-200d-1f9af.png"
      },
      {
        "char": "👩‍🦯‍➡️",
        "name": "woman with white cane facing right",
        "file": "1f469-200d-1f9af-200d-27a1-fe0f.png"
      },
      {
        "char": "🧑‍🦼",
        "name": "person in motorized wheelchair",
        "file": "1f9d1-200d-1f9bc.png"
      },
      {
        "char": "🧑‍🦼‍➡️",
        "name": "person in motorized wheelchair facing right",
        "file": "1f9d1-200d-1f9bc-200d-27a1-fe0f.png"
      },
      {
        "char": "👨‍🦼",
        "name": "man in motorized wheelchair",
        "file": "1f468-200d-1f9bc.png"
      },
      {
        "char": "👨‍🦼‍➡️",
        "name": "man in motorized wheelchair facing right",
        "file": "1f468-200d-1f9bc-200d-27a1-fe0f.png"
      },
      {
        "char": "👩‍🦼",
        "name": "woman in motorized wheelchair",
        "file": "1f469-200d-1f9bc.png"
      },
      {
        "char": "👩‍🦼‍➡️",
        "name": "woman in motorized wheelchair facing right",
        "file": "1f469-200d-1f9bc-200d-27a1-fe0f.png"
      },
      {
        "char": "🧑‍🦽",
        "name": "person in manual wheelchair",
        "file": "1f9d1-200d-1f9bd.png"
      },
      {
        "char": "🧑‍🦽‍➡️",
        "name": "person in manual wheelchair facing right",
        "file": "1f9d1-200d-1f9bd-200d-27a1-fe0f.png"
      },
      {
        "char": "👨‍🦽",
        "name": "man in manual wheelchair",
        "file": "1f468-200d-1f9bd.png"
      },
      {
        "char": "👨‍🦽‍➡️",
        "name": "man in manual wheelchair facing right",
        "file": "1f468-200d-1f9bd-200d-27a1-fe0f.png"
      },
      {
        "char": "👩‍🦽",
        "name": "woman in manual wheelchair",
        "file": "1f469-200d-1f9bd.png"
      },
      {
        "char": "👩‍🦽‍➡️",
        "name": "woman in manual wheelchair facing right",
        "file": "1f469-200d-1f9bd-200d-27a1-fe0f.png"
      },
      {
        "char": "🏃",
        "name": "runner running",
        "file": "1f3c3.png"
      },
      {
        "char": "🏃‍♂️",
        "name": "man running man-running",
        "file": "1f3c3-200d-2642-fe0f.png"
      },
      {
        "char": "🏃‍♀️",
        "name": "woman running woman-running",
        "file": "1f3c3-200d-2640-fe0f.png"
      },
      {
        "char": "🏃‍➡️",
        "name": "person running facing right",
        "file": "1f3c3-200d-27a1-fe0f.png"
      },
      {
        "char": "🏃‍♀️‍➡️",
        "name": "woman running facing right",
        "file": "1f3c3-200d-2640-fe0f-200d-27a1-fe0f.png"
      },
      {
        "char": "🏃‍♂️‍➡️",
        "name": "man running facing right",
        "file": "1f3c3-200d-2642-fe0f-200d-27a1-fe0f.png"
      },
      {
        "char": "💃",
        "name": "dancer",
        "file": "1f483.png"
      },
      {
        "char": "🕺",
        "name": "man dancing",
        "file": "1f57a.png"
      },
      {
        "char": "🕴️",
        "name": "person in suit levitating man in business suit levitating",
        "file": "1f574-fe0f.png"
      },
      {
        "char": "👯",
        "name": "woman with bunny ears dancers",
        "file": "1f46f.png"
      },
      {
        "char": "👯‍♂️",
        "name": "men with bunny ears men-with-bunny-ears-partying man-with-bunny-ears-partying",
        "file": "1f46f-200d-2642-fe0f.png"
      },
      {
        "char": "👯‍♀️",
        "name": "women with bunny ears women-with-bunny-ears-partying woman-with-bunny-ears-partying",
        "file": "1f46f-200d-2640-fe0f.png"
      },
      {
        "char": "🧖",
        "name": "person in steamy room",
        "file": "1f9d6.png"
      },
      {
        "char": "🧖‍♂️",
        "name": "man in steamy room",
        "file": "1f9d6-200d-2642-fe0f.png"
      },
      {
        "char": "🧖‍♀️",
        "name": "woman in steamy room",
        "file": "1f9d6-200d-2640-fe0f.png"
      },
      {
        "char": "🧗",
        "name": "person climbing",
        "file": "1f9d7.png"
      },
      {
        "char": "🧗‍♂️",
        "name": "man climbing",
        "file": "1f9d7-200d-2642-fe0f.png"
      },
      {
        "char": "🧗‍♀️",
        "name": "woman climbing",
        "file": "1f9d7-200d-2640-fe0f.png"
      },
      {
        "char": "🤺",
        "name": "fencer",
        "file": "1f93a.png"
      },
      {
        "char": "🏇",
        "name": "horse racing",
        "file": "1f3c7.png"
      },
      {
        "char": "⛷️",
        "name": "skier",
        "file": "26f7-fe0f.png"
      },
      {
        "char": "🏂",
        "name": "snowboarder",
        "file": "1f3c2.png"
      },
      {
        "char": "🏌️",
        "name": "person golfing golfer",
        "file": "1f3cc-fe0f.png"
      },
      {
        "char": "🏌️‍♂️",
        "name": "man golfing man-golfing",
        "file": "1f3cc-fe0f-200d-2642-fe0f.png"
      },
      {
        "char": "🏌️‍♀️",
        "name": "woman golfing woman-golfing",
        "file": "1f3cc-fe0f-200d-2640-fe0f.png"
      },
      {
        "char": "🏄",
        "name": "surfer",
        "file": "1f3c4.png"
      },
      {
        "char": "🏄‍♂️",
        "name": "man surfing man-surfing",
        "file": "1f3c4-200d-2642-fe0f.png"
      },
      {
        "char": "🏄‍♀️",
        "name": "woman surfing woman-surfing",
        "file": "1f3c4-200d-2640-fe0f.png"
      },
      {
        "char": "🚣",
        "name": "rowboat",
        "file": "1f6a3.png"
      },
      {
        "char": "🚣‍♂️",
        "name": "man rowing boat man-rowing-boat",
        "file": "1f6a3-200d-2642-fe0f.png"
      },
      {
        "char": "🚣‍♀️",
        "name": "woman rowing boat woman-rowing-boat",
        "file": "1f6a3-200d-2640-fe0f.png"
      },
      {
        "char": "🏊",
        "name": "swimmer",
        "file": "1f3ca.png"
      },
      {
        "char": "🏊‍♂️",
        "name": "man swimming man-swimming",
        "file": "1f3ca-200d-2642-fe0f.png"
      },
      {
        "char": "🏊‍♀️",
        "name": "woman swimming woman-swimming",
        "file": "1f3ca-200d-2640-fe0f.png"
      },
      {
        "char": "⛹️",
        "name": "person bouncing ball person with ball",
        "file": "26f9-fe0f.png"
      },
      {
        "char": "⛹️‍♂️",
        "name": "man bouncing ball man-bouncing-ball",
        "file": "26f9-fe0f-200d-2642-fe0f.png"
      },
      {
        "char": "⛹️‍♀️",
        "name": "woman bouncing ball woman-bouncing-ball",
        "file": "26f9-fe0f-200d-2640-fe0f.png"
      },
      {
        "char": "🏋️",
        "name": "person lifting weights weight lifter",
        "file": "1f3cb-fe0f.png"
      },
      {
        "char": "🏋️‍♂️",
        "name": "man lifting weights man-lifting-weights",
        "file": "1f3cb-fe0f-200d-2642-fe0f.png"
      },
      {
        "char": "🏋️‍♀️",
        "name": "woman lifting weights woman-lifting-weights",
        "file": "1f3cb-fe0f-200d-2640-fe0f.png"
      },
      {
        "char": "🚴",
        "name": "bicyclist",
        "file": "1f6b4.png"
      },
      {
        "char": "🚴‍♂️",
        "name": "man biking man-biking",
        "file": "1f6b4-200d-2642-fe0f.png"
      },
      {
        "char": "🚴‍♀️",
        "name": "woman biking woman-biking",
        "file": "1f6b4-200d-2640-fe0f.png"
      },
      {
        "char": "🚵",
        "name": "mountain bicyclist",
        "file": "1f6b5.png"
      },
      {
        "char": "🚵‍♂️",
        "name": "man mountain biking man-mountain-biking",
        "file": "1f6b5-200d-2642-fe0f.png"
      },
      {
        "char": "🚵‍♀️",
        "name": "woman mountain biking woman-mountain-biking",
        "file": "1f6b5-200d-2640-fe0f.png"
      },
      {
        "char": "🤸",
        "name": "person doing cartwheel",
        "file": "1f938.png"
      },
      {
        "char": "🤸‍♂️",
        "name": "man cartwheeling man-cartwheeling",
        "file": "1f938-200d-2642-fe0f.png"
      },
      {
        "char": "🤸‍♀️",
        "name": "woman cartwheeling woman-cartwheeling",
        "file": "1f938-200d-2640-fe0f.png"
      },
      {
        "char": "🤼",
        "name": "wrestlers",
        "file": "1f93c.png"
      },
      {
        "char": "🤼‍♂️",
        "name": "men wrestling man-wrestling",
        "file": "1f93c-200d-2642-fe0f.png"
      },
      {
        "char": "🤼‍♀️",
        "name": "women wrestling woman-wrestling",
        "file": "1f93c-200d-2640-fe0f.png"
      },
      {
        "char": "🤽",
        "name": "water polo",
        "file": "1f93d.png"
      },
      {
        "char": "🤽‍♂️",
        "name": "man playing water polo man-playing-water-polo",
        "file": "1f93d-200d-2642-fe0f.png"
      },
      {
        "char": "🤽‍♀️",
        "name": "woman playing water polo woman-playing-water-polo",
        "file": "1f93d-200d-2640-fe0f.png"
      },
      {
        "char": "🤾",
        "name": "handball",
        "file": "1f93e.png"
      },
      {
        "char": "🤾‍♂️",
        "name": "man playing handball man-playing-handball",
        "file": "1f93e-200d-2642-fe0f.png"
      },
      {
        "char": "🤾‍♀️",
        "name": "woman playing handball woman-playing-handball",
        "file": "1f93e-200d-2640-fe0f.png"
      },
      {
        "char": "🤹",
        "name": "juggling",
        "file": "1f939.png"
      },
      {
        "char": "🤹‍♂️",
        "name": "man juggling man-juggling",
        "file": "1f939-200d-2642-fe0f.png"
      },
      {
        "char": "🤹‍♀️",
        "name": "woman juggling woman-juggling",
        "file": "1f939-200d-2640-fe0f.png"
      },
      {
        "char": "🧘",
        "name": "person in lotus position",
        "file": "1f9d8.png"
      },
      {
        "char": "🧘‍♂️",
        "name": "man in lotus position",
        "file": "1f9d8-200d-2642-fe0f.png"
      },
      {
        "char": "🧘‍♀️",
        "name": "woman in lotus position",
        "file": "1f9d8-200d-2640-fe0f.png"
      },
      {
        "char": "🛀",
        "name": "bath",
        "file": "1f6c0.png"
      },
      {
        "char": "🛌",
        "name": "sleeping accommodation",
        "file": "1f6cc.png"
      },
      {
        "char": "🧑‍🤝‍🧑",
        "name": "people holding hands",
        "file": "1f9d1-200d-1f91d-200d-1f9d1.png"
      },
      {
        "char": "👭",
        "name": "two women holding hands women holding hands",
        "file": "1f46d.png"
      },
      {
        "char": "👫",
        "name": "man and woman holding hands woman and man holding hands couple",
        "file": "1f46b.png"
      },
      {
        "char": "👬",
        "name": "two men holding hands men holding hands",
        "file": "1f46c.png"
      },
      {
        "char": "💏",
        "name": "kiss couplekiss",
        "file": "1f48f.png"
      },
      {
        "char": "👩‍❤️‍💋‍👨",
        "name": "kiss: woman, man woman-kiss-man",
        "file": "1f469-200d-2764-fe0f-200d-1f48b-200d-1f468.png"
      },
      {
        "char": "👨‍❤️‍💋‍👨",
        "name": "kiss: man, man man-kiss-man",
        "file": "1f468-200d-2764-fe0f-200d-1f48b-200d-1f468.png"
      },
      {
        "char": "👩‍❤️‍💋‍👩",
        "name": "kiss: woman, woman woman-kiss-woman",
        "file": "1f469-200d-2764-fe0f-200d-1f48b-200d-1f469.png"
      },
      {
        "char": "💑",
        "name": "couple with heart",
        "file": "1f491.png"
      },
      {
        "char": "👩‍❤️‍👨",
        "name": "couple with heart: woman, man woman-heart-man",
        "file": "1f469-200d-2764-fe0f-200d-1f468.png"
      },
      {
        "char": "👨‍❤️‍👨",
        "name": "couple with heart: man, man man-heart-man",
        "file": "1f468-200d-2764-fe0f-200d-1f468.png"
      },
      {
        "char": "👩‍❤️‍👩",
        "name": "couple with heart: woman, woman woman-heart-woman",
        "file": "1f469-200d-2764-fe0f-200d-1f469.png"
      },
      {
        "char": "👨‍👩‍👦",
        "name": "family: man, woman, boy man-woman-boy",
        "file": "1f468-200d-1f469-200d-1f466.png"
      },
      {
        "char": "👨‍👩‍👧",
        "name": "family: man, woman, girl man-woman-girl",
        "file": "1f468-200d-1f469-200d-1f467.png"
      },
      {
        "char": "👨‍👩‍👧‍👦",
        "name": "family: man, woman, girl, boy man-woman-girl-boy",
        "file": "1f468-200d-1f469-200d-1f467-200d-1f466.png"
      },
      {
        "char": "👨‍👩‍👦‍👦",
        "name": "family: man, woman, boy, boy man-woman-boy-boy",
        "file": "1f468-200d-1f469-200d-1f466-200d-1f466.png"
      },
      {
        "char": "👨‍👩‍👧‍👧",
        "name": "family: man, woman, girl, girl man-woman-girl-girl",
        "file": "1f468-200d-1f469-200d-1f467-200d-1f467.png"
      },
      {
        "char": "👨‍👨‍👦",
        "name": "family: man, man, boy man-man-boy",
        "file": "1f468-200d-1f468-200d-1f466.png"
      },
      {
        "char": "👨‍👨‍👧",
        "name": "family: man, man, girl man-man-girl",
        "file": "1f468-200d-1f468-200d-1f467.png"
      },
      {
        "char": "👨‍👨‍👧‍👦",
        "name": "family: man, man, girl, boy man-man-girl-boy",
        "file": "1f468-200d-1f468-200d-1f467-200d-1f466.png"
      },
      {
        "char": "👨‍👨‍👦‍👦",
        "name": "family: man, man, boy, boy man-man-boy-boy",
        "file": "1f468-200d-1f468-200d-1f466-200d-1f466.png"
      },
      {
        "char": "👨‍👨‍👧‍👧",
        "name": "family: man, man, girl, girl man-man-girl-girl",
        "file": "1f468-200d-1f468-200d-1f467-200d-1f467.png"
      },
      {
        "char": "👩‍👩‍👦",
        "name": "family: woman, woman, boy woman-woman-boy",
        "file": "1f469-200d-1f469-200d-1f466.png"
      },
      {
        "char": "👩‍👩‍👧",
        "name": "family: woman, woman, girl woman-woman-girl",
        "file": "1f469-200d-1f469-200d-1f467.png"
      },
      {
        "char": "👩‍👩‍👧‍👦",
        "name": "family: woman, woman, girl, boy woman-woman-girl-boy",
        "file": "1f469-200d-1f469-200d-1f467-200d-1f466.png"
      },
      {
        "char": "👩‍👩‍👦‍👦",
        "name": "family: woman, woman, boy, boy woman-woman-boy-boy",
        "file": "1f469-200d-1f469-200d-1f466-200d-1f466.png"
      },
      {
        "char": "👩‍👩‍👧‍👧",
        "name": "family: woman, woman, girl, girl woman-woman-girl-girl",
        "file": "1f469-200d-1f469-200d-1f467-200d-1f467.png"
      },
      {
        "char": "👨‍👦",
        "name": "family: man, boy man-boy",
        "file": "1f468-200d-1f466.png"
      },
      {
        "char": "👨‍👦‍👦",
        "name": "family: man, boy, boy man-boy-boy",
        "file": "1f468-200d-1f466-200d-1f466.png"
      },
      {
        "char": "👨‍👧",
        "name": "family: man, girl man-girl",
        "file": "1f468-200d-1f467.png"
      },
      {
        "char": "👨‍👧‍👦",
        "name": "family: man, girl, boy man-girl-boy",
        "file": "1f468-200d-1f467-200d-1f466.png"
      },
      {
        "char": "👨‍👧‍👧",
        "name": "family: man, girl, girl man-girl-girl",
        "file": "1f468-200d-1f467-200d-1f467.png"
      },
      {
        "char": "👩‍👦",
        "name": "family: woman, boy woman-boy",
        "file": "1f469-200d-1f466.png"
      },
      {
        "char": "👩‍👦‍👦",
        "name": "family: woman, boy, boy woman-boy-boy",
        "file": "1f469-200d-1f466-200d-1f466.png"
      },
      {
        "char": "👩‍👧",
        "name": "family: woman, girl woman-girl",
        "file": "1f469-200d-1f467.png"
      },
      {
        "char": "👩‍👧‍👦",
        "name": "family: woman, girl, boy woman-girl-boy",
        "file": "1f469-200d-1f467-200d-1f466.png"
      },
      {
        "char": "👩‍👧‍👧",
        "name": "family: woman, girl, girl woman-girl-girl",
        "file": "1f469-200d-1f467-200d-1f467.png"
      },
      {
        "char": "🗣️",
        "name": "speaking head speaking head in silhouette",
        "file": "1f5e3-fe0f.png"
      },
      {
        "char": "👤",
        "name": "bust in silhouette",
        "file": "1f464.png"
      },
      {
        "char": "👥",
        "name": "busts in silhouette",
        "file": "1f465.png"
      },
      {
        "char": "🫂",
        "name": "people hugging",
        "file": "1fac2.png"
      },
      {
        "char": "👪",
        "name": "family",
        "file": "1f46a.png"
      },
      {
        "char": "🧑‍🧑‍🧒",
        "name": "family: adult, adult, child family adult adult child",
        "file": "1f9d1-200d-1f9d1-200d-1f9d2.png"
      },
      {
        "char": "🧑‍🧑‍🧒‍🧒",
        "name": "family: adult, adult, child, child family adult adult child child",
        "file": "1f9d1-200d-1f9d1-200d-1f9d2-200d-1f9d2.png"
      },
      {
        "char": "🧑‍🧒",
        "name": "family: adult, child family adult child",
        "file": "1f9d1-200d-1f9d2.png"
      },
      {
        "char": "🧑‍🧒‍🧒",
        "name": "family: adult, child, child family adult child child",
        "file": "1f9d1-200d-1f9d2-200d-1f9d2.png"
      },
      {
        "char": "👣",
        "name": "footprints",
        "file": "1f463.png"
      },
      {
        "char": "🫆",
        "name": "fingerprint",
        "file": "1fac6.png"
      }
    ]
  },
  {
    "id": "animals",
    "label": "Animals & Nature",
    "icon": "🐶",
    "items": [
      {
        "char": "🐵",
        "name": "monkey face",
        "file": "1f435.png"
      },
      {
        "char": "🐒",
        "name": "monkey",
        "file": "1f412.png"
      },
      {
        "char": "🦍",
        "name": "gorilla",
        "file": "1f98d.png"
      },
      {
        "char": "🦧",
        "name": "orangutan",
        "file": "1f9a7.png"
      },
      {
        "char": "🐶",
        "name": "dog face dog",
        "file": "1f436.png"
      },
      {
        "char": "🐕",
        "name": "dog dog2",
        "file": "1f415.png"
      },
      {
        "char": "🦮",
        "name": "guide dog",
        "file": "1f9ae.png"
      },
      {
        "char": "🐕‍🦺",
        "name": "service dog",
        "file": "1f415-200d-1f9ba.png"
      },
      {
        "char": "🐩",
        "name": "poodle",
        "file": "1f429.png"
      },
      {
        "char": "🐺",
        "name": "wolf face wolf",
        "file": "1f43a.png"
      },
      {
        "char": "🦊",
        "name": "fox face",
        "file": "1f98a.png"
      },
      {
        "char": "🦝",
        "name": "raccoon",
        "file": "1f99d.png"
      },
      {
        "char": "🐱",
        "name": "cat face cat",
        "file": "1f431.png"
      },
      {
        "char": "🐈",
        "name": "cat cat2",
        "file": "1f408.png"
      },
      {
        "char": "🐈‍⬛",
        "name": "black cat",
        "file": "1f408-200d-2b1b.png"
      },
      {
        "char": "🦁",
        "name": "lion face",
        "file": "1f981.png"
      },
      {
        "char": "🐯",
        "name": "tiger face tiger",
        "file": "1f42f.png"
      },
      {
        "char": "🐅",
        "name": "tiger tiger2",
        "file": "1f405.png"
      },
      {
        "char": "🐆",
        "name": "leopard",
        "file": "1f406.png"
      },
      {
        "char": "🐴",
        "name": "horse face horse",
        "file": "1f434.png"
      },
      {
        "char": "🫎",
        "name": "moose",
        "file": "1face.png"
      },
      {
        "char": "🫏",
        "name": "donkey",
        "file": "1facf.png"
      },
      {
        "char": "🐎",
        "name": "horse racehorse",
        "file": "1f40e.png"
      },
      {
        "char": "🦄",
        "name": "unicorn face",
        "file": "1f984.png"
      },
      {
        "char": "🦓",
        "name": "zebra face",
        "file": "1f993.png"
      },
      {
        "char": "🦌",
        "name": "deer",
        "file": "1f98c.png"
      },
      {
        "char": "🦬",
        "name": "bison",
        "file": "1f9ac.png"
      },
      {
        "char": "🐮",
        "name": "cow face cow",
        "file": "1f42e.png"
      },
      {
        "char": "🐂",
        "name": "ox",
        "file": "1f402.png"
      },
      {
        "char": "🐃",
        "name": "water buffalo",
        "file": "1f403.png"
      },
      {
        "char": "🐄",
        "name": "cow cow2",
        "file": "1f404.png"
      },
      {
        "char": "🐷",
        "name": "pig face pig",
        "file": "1f437.png"
      },
      {
        "char": "🐖",
        "name": "pig pig2",
        "file": "1f416.png"
      },
      {
        "char": "🐗",
        "name": "boar",
        "file": "1f417.png"
      },
      {
        "char": "🐽",
        "name": "pig nose",
        "file": "1f43d.png"
      },
      {
        "char": "🐏",
        "name": "ram",
        "file": "1f40f.png"
      },
      {
        "char": "🐑",
        "name": "sheep",
        "file": "1f411.png"
      },
      {
        "char": "🐐",
        "name": "goat",
        "file": "1f410.png"
      },
      {
        "char": "🐪",
        "name": "dromedary camel",
        "file": "1f42a.png"
      },
      {
        "char": "🐫",
        "name": "bactrian camel camel",
        "file": "1f42b.png"
      },
      {
        "char": "🦙",
        "name": "llama",
        "file": "1f999.png"
      },
      {
        "char": "🦒",
        "name": "giraffe face",
        "file": "1f992.png"
      },
      {
        "char": "🐘",
        "name": "elephant",
        "file": "1f418.png"
      },
      {
        "char": "🦣",
        "name": "mammoth",
        "file": "1f9a3.png"
      },
      {
        "char": "🦏",
        "name": "rhinoceros",
        "file": "1f98f.png"
      },
      {
        "char": "🦛",
        "name": "hippopotamus",
        "file": "1f99b.png"
      },
      {
        "char": "🐭",
        "name": "mouse face mouse",
        "file": "1f42d.png"
      },
      {
        "char": "🐁",
        "name": "mouse mouse2",
        "file": "1f401.png"
      },
      {
        "char": "🐀",
        "name": "rat",
        "file": "1f400.png"
      },
      {
        "char": "🐹",
        "name": "hamster face hamster",
        "file": "1f439.png"
      },
      {
        "char": "🐰",
        "name": "rabbit face rabbit",
        "file": "1f430.png"
      },
      {
        "char": "🐇",
        "name": "rabbit rabbit2",
        "file": "1f407.png"
      },
      {
        "char": "🐿️",
        "name": "chipmunk",
        "file": "1f43f-fe0f.png"
      },
      {
        "char": "🦫",
        "name": "beaver",
        "file": "1f9ab.png"
      },
      {
        "char": "🦔",
        "name": "hedgehog",
        "file": "1f994.png"
      },
      {
        "char": "🦇",
        "name": "bat",
        "file": "1f987.png"
      },
      {
        "char": "🐻",
        "name": "bear face bear",
        "file": "1f43b.png"
      },
      {
        "char": "🐻‍❄️",
        "name": "polar bear",
        "file": "1f43b-200d-2744-fe0f.png"
      },
      {
        "char": "🐨",
        "name": "koala",
        "file": "1f428.png"
      },
      {
        "char": "🐼",
        "name": "panda face",
        "file": "1f43c.png"
      },
      {
        "char": "🦥",
        "name": "sloth",
        "file": "1f9a5.png"
      },
      {
        "char": "🦦",
        "name": "otter",
        "file": "1f9a6.png"
      },
      {
        "char": "🦨",
        "name": "skunk",
        "file": "1f9a8.png"
      },
      {
        "char": "🦘",
        "name": "kangaroo",
        "file": "1f998.png"
      },
      {
        "char": "🦡",
        "name": "badger",
        "file": "1f9a1.png"
      },
      {
        "char": "🐾",
        "name": "paw prints feet",
        "file": "1f43e.png"
      },
      {
        "char": "🦃",
        "name": "turkey",
        "file": "1f983.png"
      },
      {
        "char": "🐔",
        "name": "chicken",
        "file": "1f414.png"
      },
      {
        "char": "🐓",
        "name": "rooster",
        "file": "1f413.png"
      },
      {
        "char": "🐣",
        "name": "hatching chick",
        "file": "1f423.png"
      },
      {
        "char": "🐤",
        "name": "baby chick",
        "file": "1f424.png"
      },
      {
        "char": "🐥",
        "name": "front-facing baby chick hatched chick",
        "file": "1f425.png"
      },
      {
        "char": "🐦",
        "name": "bird",
        "file": "1f426.png"
      },
      {
        "char": "🐧",
        "name": "penguin",
        "file": "1f427.png"
      },
      {
        "char": "🕊️",
        "name": "dove dove of peace",
        "file": "1f54a-fe0f.png"
      },
      {
        "char": "🦅",
        "name": "eagle",
        "file": "1f985.png"
      },
      {
        "char": "🦆",
        "name": "duck",
        "file": "1f986.png"
      },
      {
        "char": "🦢",
        "name": "swan",
        "file": "1f9a2.png"
      },
      {
        "char": "🦉",
        "name": "owl",
        "file": "1f989.png"
      },
      {
        "char": "🦤",
        "name": "dodo",
        "file": "1f9a4.png"
      },
      {
        "char": "🪶",
        "name": "feather",
        "file": "1fab6.png"
      },
      {
        "char": "🦩",
        "name": "flamingo",
        "file": "1f9a9.png"
      },
      {
        "char": "🦚",
        "name": "peacock",
        "file": "1f99a.png"
      },
      {
        "char": "🦜",
        "name": "parrot",
        "file": "1f99c.png"
      },
      {
        "char": "🪽",
        "name": "wing",
        "file": "1fabd.png"
      },
      {
        "char": "🐦‍⬛",
        "name": "black bird",
        "file": "1f426-200d-2b1b.png"
      },
      {
        "char": "🪿",
        "name": "goose",
        "file": "1fabf.png"
      },
      {
        "char": "🐦‍🔥",
        "name": "phoenix",
        "file": "1f426-200d-1f525.png"
      },
      {
        "char": "🐸",
        "name": "frog face frog",
        "file": "1f438.png"
      },
      {
        "char": "🐊",
        "name": "crocodile",
        "file": "1f40a.png"
      },
      {
        "char": "🐢",
        "name": "turtle",
        "file": "1f422.png"
      },
      {
        "char": "🦎",
        "name": "lizard",
        "file": "1f98e.png"
      },
      {
        "char": "🐍",
        "name": "snake",
        "file": "1f40d.png"
      },
      {
        "char": "🐲",
        "name": "dragon face",
        "file": "1f432.png"
      },
      {
        "char": "🐉",
        "name": "dragon",
        "file": "1f409.png"
      },
      {
        "char": "🦕",
        "name": "sauropod",
        "file": "1f995.png"
      },
      {
        "char": "🦖",
        "name": "t-rex",
        "file": "1f996.png"
      },
      {
        "char": "🐳",
        "name": "spouting whale whale",
        "file": "1f433.png"
      },
      {
        "char": "🐋",
        "name": "whale whale2",
        "file": "1f40b.png"
      },
      {
        "char": "🐬",
        "name": "dolphin flipper",
        "file": "1f42c.png"
      },
      {
        "char": "🦭",
        "name": "seal",
        "file": "1f9ad.png"
      },
      {
        "char": "🐟",
        "name": "fish",
        "file": "1f41f.png"
      },
      {
        "char": "🐠",
        "name": "tropical fish",
        "file": "1f420.png"
      },
      {
        "char": "🐡",
        "name": "blowfish",
        "file": "1f421.png"
      },
      {
        "char": "🦈",
        "name": "shark",
        "file": "1f988.png"
      },
      {
        "char": "🐙",
        "name": "octopus",
        "file": "1f419.png"
      },
      {
        "char": "🐚",
        "name": "spiral shell shell",
        "file": "1f41a.png"
      },
      {
        "char": "🪸",
        "name": "coral",
        "file": "1fab8.png"
      },
      {
        "char": "🪼",
        "name": "jellyfish",
        "file": "1fabc.png"
      },
      {
        "char": "🦀",
        "name": "crab",
        "file": "1f980.png"
      },
      {
        "char": "🦞",
        "name": "lobster",
        "file": "1f99e.png"
      },
      {
        "char": "🦐",
        "name": "shrimp",
        "file": "1f990.png"
      },
      {
        "char": "🦑",
        "name": "squid",
        "file": "1f991.png"
      },
      {
        "char": "🦪",
        "name": "oyster",
        "file": "1f9aa.png"
      },
      {
        "char": "🐌",
        "name": "snail",
        "file": "1f40c.png"
      },
      {
        "char": "🦋",
        "name": "butterfly",
        "file": "1f98b.png"
      },
      {
        "char": "🐛",
        "name": "bug",
        "file": "1f41b.png"
      },
      {
        "char": "🐜",
        "name": "ant",
        "file": "1f41c.png"
      },
      {
        "char": "🐝",
        "name": "honeybee bee",
        "file": "1f41d.png"
      },
      {
        "char": "🪲",
        "name": "beetle",
        "file": "1fab2.png"
      },
      {
        "char": "🐞",
        "name": "lady beetle ladybug",
        "file": "1f41e.png"
      },
      {
        "char": "🦗",
        "name": "cricket",
        "file": "1f997.png"
      },
      {
        "char": "🪳",
        "name": "cockroach",
        "file": "1fab3.png"
      },
      {
        "char": "🕷️",
        "name": "spider",
        "file": "1f577-fe0f.png"
      },
      {
        "char": "🕸️",
        "name": "spider web",
        "file": "1f578-fe0f.png"
      },
      {
        "char": "🦂",
        "name": "scorpion",
        "file": "1f982.png"
      },
      {
        "char": "🦟",
        "name": "mosquito",
        "file": "1f99f.png"
      },
      {
        "char": "🪰",
        "name": "fly",
        "file": "1fab0.png"
      },
      {
        "char": "🪱",
        "name": "worm",
        "file": "1fab1.png"
      },
      {
        "char": "🦠",
        "name": "microbe",
        "file": "1f9a0.png"
      },
      {
        "char": "💐",
        "name": "bouquet",
        "file": "1f490.png"
      },
      {
        "char": "🌸",
        "name": "cherry blossom",
        "file": "1f338.png"
      },
      {
        "char": "💮",
        "name": "white flower",
        "file": "1f4ae.png"
      },
      {
        "char": "🪷",
        "name": "lotus",
        "file": "1fab7.png"
      },
      {
        "char": "🏵️",
        "name": "rosette",
        "file": "1f3f5-fe0f.png"
      },
      {
        "char": "🌹",
        "name": "rose",
        "file": "1f339.png"
      },
      {
        "char": "🥀",
        "name": "wilted flower",
        "file": "1f940.png"
      },
      {
        "char": "🌺",
        "name": "hibiscus",
        "file": "1f33a.png"
      },
      {
        "char": "🌻",
        "name": "sunflower",
        "file": "1f33b.png"
      },
      {
        "char": "🌼",
        "name": "blossom",
        "file": "1f33c.png"
      },
      {
        "char": "🌷",
        "name": "tulip",
        "file": "1f337.png"
      },
      {
        "char": "🪻",
        "name": "hyacinth",
        "file": "1fabb.png"
      },
      {
        "char": "🌱",
        "name": "seedling",
        "file": "1f331.png"
      },
      {
        "char": "🪴",
        "name": "potted plant",
        "file": "1fab4.png"
      },
      {
        "char": "🌲",
        "name": "evergreen tree",
        "file": "1f332.png"
      },
      {
        "char": "🌳",
        "name": "deciduous tree",
        "file": "1f333.png"
      },
      {
        "char": "🌴",
        "name": "palm tree",
        "file": "1f334.png"
      },
      {
        "char": "🌵",
        "name": "cactus",
        "file": "1f335.png"
      },
      {
        "char": "🌾",
        "name": "ear of rice",
        "file": "1f33e.png"
      },
      {
        "char": "🌿",
        "name": "herb",
        "file": "1f33f.png"
      },
      {
        "char": "☘️",
        "name": "shamrock",
        "file": "2618-fe0f.png"
      },
      {
        "char": "🍀",
        "name": "four leaf clover",
        "file": "1f340.png"
      },
      {
        "char": "🍁",
        "name": "maple leaf",
        "file": "1f341.png"
      },
      {
        "char": "🍂",
        "name": "fallen leaf",
        "file": "1f342.png"
      },
      {
        "char": "🍃",
        "name": "leaf fluttering in wind leaves",
        "file": "1f343.png"
      },
      {
        "char": "🪹",
        "name": "empty nest",
        "file": "1fab9.png"
      },
      {
        "char": "🪺",
        "name": "nest with eggs",
        "file": "1faba.png"
      },
      {
        "char": "🍄",
        "name": "mushroom",
        "file": "1f344.png"
      },
      {
        "char": "🪾",
        "name": "leafless tree",
        "file": "1fabe.png"
      }
    ]
  },
  {
    "id": "food",
    "label": "Food & Drink",
    "icon": "🍕",
    "items": [
      {
        "char": "🍇",
        "name": "grapes",
        "file": "1f347.png"
      },
      {
        "char": "🍈",
        "name": "melon",
        "file": "1f348.png"
      },
      {
        "char": "🍉",
        "name": "watermelon",
        "file": "1f349.png"
      },
      {
        "char": "🍊",
        "name": "tangerine",
        "file": "1f34a.png"
      },
      {
        "char": "🍋",
        "name": "lemon",
        "file": "1f34b.png"
      },
      {
        "char": "🍋‍🟩",
        "name": "lime",
        "file": "1f34b-200d-1f7e9.png"
      },
      {
        "char": "🍌",
        "name": "banana",
        "file": "1f34c.png"
      },
      {
        "char": "🍍",
        "name": "pineapple",
        "file": "1f34d.png"
      },
      {
        "char": "🥭",
        "name": "mango",
        "file": "1f96d.png"
      },
      {
        "char": "🍎",
        "name": "red apple apple",
        "file": "1f34e.png"
      },
      {
        "char": "🍏",
        "name": "green apple",
        "file": "1f34f.png"
      },
      {
        "char": "🍐",
        "name": "pear",
        "file": "1f350.png"
      },
      {
        "char": "🍑",
        "name": "peach",
        "file": "1f351.png"
      },
      {
        "char": "🍒",
        "name": "cherries",
        "file": "1f352.png"
      },
      {
        "char": "🍓",
        "name": "strawberry",
        "file": "1f353.png"
      },
      {
        "char": "🫐",
        "name": "blueberries",
        "file": "1fad0.png"
      },
      {
        "char": "🥝",
        "name": "kiwifruit",
        "file": "1f95d.png"
      },
      {
        "char": "🍅",
        "name": "tomato",
        "file": "1f345.png"
      },
      {
        "char": "🫒",
        "name": "olive",
        "file": "1fad2.png"
      },
      {
        "char": "🥥",
        "name": "coconut",
        "file": "1f965.png"
      },
      {
        "char": "🥑",
        "name": "avocado",
        "file": "1f951.png"
      },
      {
        "char": "🍆",
        "name": "aubergine eggplant",
        "file": "1f346.png"
      },
      {
        "char": "🥔",
        "name": "potato",
        "file": "1f954.png"
      },
      {
        "char": "🥕",
        "name": "carrot",
        "file": "1f955.png"
      },
      {
        "char": "🌽",
        "name": "ear of maize corn",
        "file": "1f33d.png"
      },
      {
        "char": "🌶️",
        "name": "hot pepper",
        "file": "1f336-fe0f.png"
      },
      {
        "char": "🫑",
        "name": "bell pepper",
        "file": "1fad1.png"
      },
      {
        "char": "🥒",
        "name": "cucumber",
        "file": "1f952.png"
      },
      {
        "char": "🥬",
        "name": "leafy green",
        "file": "1f96c.png"
      },
      {
        "char": "🥦",
        "name": "broccoli",
        "file": "1f966.png"
      },
      {
        "char": "🧄",
        "name": "garlic",
        "file": "1f9c4.png"
      },
      {
        "char": "🧅",
        "name": "onion",
        "file": "1f9c5.png"
      },
      {
        "char": "🥜",
        "name": "peanuts",
        "file": "1f95c.png"
      },
      {
        "char": "🫘",
        "name": "beans",
        "file": "1fad8.png"
      },
      {
        "char": "🌰",
        "name": "chestnut",
        "file": "1f330.png"
      },
      {
        "char": "🫚",
        "name": "ginger root",
        "file": "1fada.png"
      },
      {
        "char": "🫛",
        "name": "pea pod",
        "file": "1fadb.png"
      },
      {
        "char": "🍄‍🟫",
        "name": "brown mushroom",
        "file": "1f344-200d-1f7eb.png"
      },
      {
        "char": "🫜",
        "name": "root vegetable",
        "file": "1fadc.png"
      },
      {
        "char": "🍞",
        "name": "bread",
        "file": "1f35e.png"
      },
      {
        "char": "🥐",
        "name": "croissant",
        "file": "1f950.png"
      },
      {
        "char": "🥖",
        "name": "baguette bread",
        "file": "1f956.png"
      },
      {
        "char": "🫓",
        "name": "flatbread",
        "file": "1fad3.png"
      },
      {
        "char": "🥨",
        "name": "pretzel",
        "file": "1f968.png"
      },
      {
        "char": "🥯",
        "name": "bagel",
        "file": "1f96f.png"
      },
      {
        "char": "🥞",
        "name": "pancakes",
        "file": "1f95e.png"
      },
      {
        "char": "🧇",
        "name": "waffle",
        "file": "1f9c7.png"
      },
      {
        "char": "🧀",
        "name": "cheese wedge",
        "file": "1f9c0.png"
      },
      {
        "char": "🍖",
        "name": "meat on bone",
        "file": "1f356.png"
      },
      {
        "char": "🍗",
        "name": "poultry leg",
        "file": "1f357.png"
      },
      {
        "char": "🥩",
        "name": "cut of meat",
        "file": "1f969.png"
      },
      {
        "char": "🥓",
        "name": "bacon",
        "file": "1f953.png"
      },
      {
        "char": "🍔",
        "name": "hamburger",
        "file": "1f354.png"
      },
      {
        "char": "🍟",
        "name": "french fries fries",
        "file": "1f35f.png"
      },
      {
        "char": "🍕",
        "name": "slice of pizza pizza",
        "file": "1f355.png"
      },
      {
        "char": "🌭",
        "name": "hot dog hotdog",
        "file": "1f32d.png"
      },
      {
        "char": "🥪",
        "name": "sandwich",
        "file": "1f96a.png"
      },
      {
        "char": "🌮",
        "name": "taco",
        "file": "1f32e.png"
      },
      {
        "char": "🌯",
        "name": "burrito",
        "file": "1f32f.png"
      },
      {
        "char": "🫔",
        "name": "tamale",
        "file": "1fad4.png"
      },
      {
        "char": "🥙",
        "name": "stuffed flatbread",
        "file": "1f959.png"
      },
      {
        "char": "🧆",
        "name": "falafel",
        "file": "1f9c6.png"
      },
      {
        "char": "🥚",
        "name": "egg",
        "file": "1f95a.png"
      },
      {
        "char": "🍳",
        "name": "cooking fried egg",
        "file": "1f373.png"
      },
      {
        "char": "🥘",
        "name": "shallow pan of food",
        "file": "1f958.png"
      },
      {
        "char": "🍲",
        "name": "pot of food stew",
        "file": "1f372.png"
      },
      {
        "char": "🫕",
        "name": "fondue",
        "file": "1fad5.png"
      },
      {
        "char": "🥣",
        "name": "bowl with spoon",
        "file": "1f963.png"
      },
      {
        "char": "🥗",
        "name": "green salad",
        "file": "1f957.png"
      },
      {
        "char": "🍿",
        "name": "popcorn",
        "file": "1f37f.png"
      },
      {
        "char": "🧈",
        "name": "butter",
        "file": "1f9c8.png"
      },
      {
        "char": "🧂",
        "name": "salt shaker salt",
        "file": "1f9c2.png"
      },
      {
        "char": "🥫",
        "name": "canned food",
        "file": "1f96b.png"
      },
      {
        "char": "🍱",
        "name": "bento box bento",
        "file": "1f371.png"
      },
      {
        "char": "🍘",
        "name": "rice cracker",
        "file": "1f358.png"
      },
      {
        "char": "🍙",
        "name": "rice ball",
        "file": "1f359.png"
      },
      {
        "char": "🍚",
        "name": "cooked rice rice",
        "file": "1f35a.png"
      },
      {
        "char": "🍛",
        "name": "curry and rice curry",
        "file": "1f35b.png"
      },
      {
        "char": "🍜",
        "name": "steaming bowl ramen",
        "file": "1f35c.png"
      },
      {
        "char": "🍝",
        "name": "spaghetti",
        "file": "1f35d.png"
      },
      {
        "char": "🍠",
        "name": "roasted sweet potato sweet potato",
        "file": "1f360.png"
      },
      {
        "char": "🍢",
        "name": "oden",
        "file": "1f362.png"
      },
      {
        "char": "🍣",
        "name": "sushi",
        "file": "1f363.png"
      },
      {
        "char": "🍤",
        "name": "fried shrimp",
        "file": "1f364.png"
      },
      {
        "char": "🍥",
        "name": "fish cake with swirl design fish cake",
        "file": "1f365.png"
      },
      {
        "char": "🥮",
        "name": "moon cake",
        "file": "1f96e.png"
      },
      {
        "char": "🍡",
        "name": "dango",
        "file": "1f361.png"
      },
      {
        "char": "🥟",
        "name": "dumpling",
        "file": "1f95f.png"
      },
      {
        "char": "🥠",
        "name": "fortune cookie",
        "file": "1f960.png"
      },
      {
        "char": "🥡",
        "name": "takeout box",
        "file": "1f961.png"
      },
      {
        "char": "🍦",
        "name": "soft ice cream icecream",
        "file": "1f366.png"
      },
      {
        "char": "🍧",
        "name": "shaved ice",
        "file": "1f367.png"
      },
      {
        "char": "🍨",
        "name": "ice cream",
        "file": "1f368.png"
      },
      {
        "char": "🍩",
        "name": "doughnut",
        "file": "1f369.png"
      },
      {
        "char": "🍪",
        "name": "cookie",
        "file": "1f36a.png"
      },
      {
        "char": "🎂",
        "name": "birthday cake birthday",
        "file": "1f382.png"
      },
      {
        "char": "🍰",
        "name": "shortcake cake",
        "file": "1f370.png"
      },
      {
        "char": "🧁",
        "name": "cupcake",
        "file": "1f9c1.png"
      },
      {
        "char": "🥧",
        "name": "pie",
        "file": "1f967.png"
      },
      {
        "char": "🍫",
        "name": "chocolate bar",
        "file": "1f36b.png"
      },
      {
        "char": "🍬",
        "name": "candy",
        "file": "1f36c.png"
      },
      {
        "char": "🍭",
        "name": "lollipop",
        "file": "1f36d.png"
      },
      {
        "char": "🍮",
        "name": "custard",
        "file": "1f36e.png"
      },
      {
        "char": "🍯",
        "name": "honey pot",
        "file": "1f36f.png"
      },
      {
        "char": "🍼",
        "name": "baby bottle",
        "file": "1f37c.png"
      },
      {
        "char": "🥛",
        "name": "glass of milk",
        "file": "1f95b.png"
      },
      {
        "char": "☕",
        "name": "hot beverage coffee",
        "file": "2615.png"
      },
      {
        "char": "🫖",
        "name": "teapot",
        "file": "1fad6.png"
      },
      {
        "char": "🍵",
        "name": "teacup without handle tea",
        "file": "1f375.png"
      },
      {
        "char": "🍶",
        "name": "sake bottle and cup sake",
        "file": "1f376.png"
      },
      {
        "char": "🍾",
        "name": "bottle with popping cork champagne",
        "file": "1f37e.png"
      },
      {
        "char": "🍷",
        "name": "wine glass",
        "file": "1f377.png"
      },
      {
        "char": "🍸",
        "name": "cocktail glass cocktail",
        "file": "1f378.png"
      },
      {
        "char": "🍹",
        "name": "tropical drink",
        "file": "1f379.png"
      },
      {
        "char": "🍺",
        "name": "beer mug beer",
        "file": "1f37a.png"
      },
      {
        "char": "🍻",
        "name": "clinking beer mugs beers",
        "file": "1f37b.png"
      },
      {
        "char": "🥂",
        "name": "clinking glasses",
        "file": "1f942.png"
      },
      {
        "char": "🥃",
        "name": "tumbler glass",
        "file": "1f943.png"
      },
      {
        "char": "🫗",
        "name": "pouring liquid",
        "file": "1fad7.png"
      },
      {
        "char": "🥤",
        "name": "cup with straw",
        "file": "1f964.png"
      },
      {
        "char": "🧋",
        "name": "bubble tea",
        "file": "1f9cb.png"
      },
      {
        "char": "🧃",
        "name": "beverage box",
        "file": "1f9c3.png"
      },
      {
        "char": "🧉",
        "name": "mate drink",
        "file": "1f9c9.png"
      },
      {
        "char": "🧊",
        "name": "ice cube",
        "file": "1f9ca.png"
      },
      {
        "char": "🥢",
        "name": "chopsticks",
        "file": "1f962.png"
      },
      {
        "char": "🍽️",
        "name": "fork and knife with plate knife fork plate",
        "file": "1f37d-fe0f.png"
      },
      {
        "char": "🍴",
        "name": "fork and knife",
        "file": "1f374.png"
      },
      {
        "char": "🥄",
        "name": "spoon",
        "file": "1f944.png"
      },
      {
        "char": "🔪",
        "name": "hocho knife",
        "file": "1f52a.png"
      },
      {
        "char": "🫙",
        "name": "jar",
        "file": "1fad9.png"
      },
      {
        "char": "🏺",
        "name": "amphora",
        "file": "1f3fa.png"
      }
    ]
  },
  {
    "id": "activities",
    "label": "Activities",
    "icon": "⚽",
    "items": [
      {
        "char": "🎃",
        "name": "jack-o-lantern jack o lantern",
        "file": "1f383.png"
      },
      {
        "char": "🎄",
        "name": "christmas tree",
        "file": "1f384.png"
      },
      {
        "char": "🎆",
        "name": "fireworks",
        "file": "1f386.png"
      },
      {
        "char": "🎇",
        "name": "firework sparkler sparkler",
        "file": "1f387.png"
      },
      {
        "char": "🧨",
        "name": "firecracker",
        "file": "1f9e8.png"
      },
      {
        "char": "✨",
        "name": "sparkles",
        "file": "2728.png"
      },
      {
        "char": "🎈",
        "name": "balloon",
        "file": "1f388.png"
      },
      {
        "char": "🎉",
        "name": "party popper tada",
        "file": "1f389.png"
      },
      {
        "char": "🎊",
        "name": "confetti ball",
        "file": "1f38a.png"
      },
      {
        "char": "🎋",
        "name": "tanabata tree",
        "file": "1f38b.png"
      },
      {
        "char": "🎍",
        "name": "pine decoration bamboo",
        "file": "1f38d.png"
      },
      {
        "char": "🎎",
        "name": "japanese dolls dolls",
        "file": "1f38e.png"
      },
      {
        "char": "🎏",
        "name": "carp streamer flags",
        "file": "1f38f.png"
      },
      {
        "char": "🎐",
        "name": "wind chime",
        "file": "1f390.png"
      },
      {
        "char": "🎑",
        "name": "moon viewing ceremony rice scene",
        "file": "1f391.png"
      },
      {
        "char": "🧧",
        "name": "red gift envelope red envelope",
        "file": "1f9e7.png"
      },
      {
        "char": "🎀",
        "name": "ribbon",
        "file": "1f380.png"
      },
      {
        "char": "🎁",
        "name": "wrapped present gift",
        "file": "1f381.png"
      },
      {
        "char": "🎗️",
        "name": "reminder ribbon",
        "file": "1f397-fe0f.png"
      },
      {
        "char": "🎟️",
        "name": "admission tickets",
        "file": "1f39f-fe0f.png"
      },
      {
        "char": "🎫",
        "name": "ticket",
        "file": "1f3ab.png"
      },
      {
        "char": "🎖️",
        "name": "military medal medal",
        "file": "1f396-fe0f.png"
      },
      {
        "char": "🏆",
        "name": "trophy",
        "file": "1f3c6.png"
      },
      {
        "char": "🏅",
        "name": "sports medal",
        "file": "1f3c5.png"
      },
      {
        "char": "🥇",
        "name": "first place medal",
        "file": "1f947.png"
      },
      {
        "char": "🥈",
        "name": "second place medal",
        "file": "1f948.png"
      },
      {
        "char": "🥉",
        "name": "third place medal",
        "file": "1f949.png"
      },
      {
        "char": "⚽",
        "name": "soccer ball soccer",
        "file": "26bd.png"
      },
      {
        "char": "⚾",
        "name": "baseball",
        "file": "26be.png"
      },
      {
        "char": "🥎",
        "name": "softball",
        "file": "1f94e.png"
      },
      {
        "char": "🏀",
        "name": "basketball and hoop basketball",
        "file": "1f3c0.png"
      },
      {
        "char": "🏐",
        "name": "volleyball",
        "file": "1f3d0.png"
      },
      {
        "char": "🏈",
        "name": "american football football",
        "file": "1f3c8.png"
      },
      {
        "char": "🏉",
        "name": "rugby football",
        "file": "1f3c9.png"
      },
      {
        "char": "🎾",
        "name": "tennis racquet and ball tennis",
        "file": "1f3be.png"
      },
      {
        "char": "🥏",
        "name": "flying disc",
        "file": "1f94f.png"
      },
      {
        "char": "🎳",
        "name": "bowling",
        "file": "1f3b3.png"
      },
      {
        "char": "🏏",
        "name": "cricket bat and ball",
        "file": "1f3cf.png"
      },
      {
        "char": "🏑",
        "name": "field hockey stick and ball",
        "file": "1f3d1.png"
      },
      {
        "char": "🏒",
        "name": "ice hockey stick and puck",
        "file": "1f3d2.png"
      },
      {
        "char": "🥍",
        "name": "lacrosse stick and ball lacrosse",
        "file": "1f94d.png"
      },
      {
        "char": "🏓",
        "name": "table tennis paddle and ball",
        "file": "1f3d3.png"
      },
      {
        "char": "🏸",
        "name": "badminton racquet and shuttlecock",
        "file": "1f3f8.png"
      },
      {
        "char": "🥊",
        "name": "boxing glove",
        "file": "1f94a.png"
      },
      {
        "char": "🥋",
        "name": "martial arts uniform",
        "file": "1f94b.png"
      },
      {
        "char": "🥅",
        "name": "goal net",
        "file": "1f945.png"
      },
      {
        "char": "⛳",
        "name": "flag in hole golf",
        "file": "26f3.png"
      },
      {
        "char": "⛸️",
        "name": "ice skate",
        "file": "26f8-fe0f.png"
      },
      {
        "char": "🎣",
        "name": "fishing pole and fish",
        "file": "1f3a3.png"
      },
      {
        "char": "🤿",
        "name": "diving mask",
        "file": "1f93f.png"
      },
      {
        "char": "🎽",
        "name": "running shirt with sash",
        "file": "1f3bd.png"
      },
      {
        "char": "🎿",
        "name": "ski and ski boot ski",
        "file": "1f3bf.png"
      },
      {
        "char": "🛷",
        "name": "sled",
        "file": "1f6f7.png"
      },
      {
        "char": "🥌",
        "name": "curling stone",
        "file": "1f94c.png"
      },
      {
        "char": "🎯",
        "name": "direct hit dart",
        "file": "1f3af.png"
      },
      {
        "char": "🪀",
        "name": "yo-yo",
        "file": "1fa80.png"
      },
      {
        "char": "🪁",
        "name": "kite",
        "file": "1fa81.png"
      },
      {
        "char": "🔫",
        "name": "pistol gun",
        "file": "1f52b.png"
      },
      {
        "char": "🎱",
        "name": "billiards 8ball",
        "file": "1f3b1.png"
      },
      {
        "char": "🔮",
        "name": "crystal ball",
        "file": "1f52e.png"
      },
      {
        "char": "🪄",
        "name": "magic wand",
        "file": "1fa84.png"
      },
      {
        "char": "🎮",
        "name": "video game",
        "file": "1f3ae.png"
      },
      {
        "char": "🕹️",
        "name": "joystick",
        "file": "1f579-fe0f.png"
      },
      {
        "char": "🎰",
        "name": "slot machine",
        "file": "1f3b0.png"
      },
      {
        "char": "🎲",
        "name": "game die",
        "file": "1f3b2.png"
      },
      {
        "char": "🧩",
        "name": "jigsaw puzzle piece jigsaw",
        "file": "1f9e9.png"
      },
      {
        "char": "🧸",
        "name": "teddy bear",
        "file": "1f9f8.png"
      },
      {
        "char": "🪅",
        "name": "pinata",
        "file": "1fa85.png"
      },
      {
        "char": "🪩",
        "name": "mirror ball",
        "file": "1faa9.png"
      },
      {
        "char": "🪆",
        "name": "nesting dolls",
        "file": "1fa86.png"
      },
      {
        "char": "♠️",
        "name": "black spade suit spades",
        "file": "2660-fe0f.png"
      },
      {
        "char": "♥️",
        "name": "black heart suit hearts",
        "file": "2665-fe0f.png"
      },
      {
        "char": "♦️",
        "name": "black diamond suit diamonds",
        "file": "2666-fe0f.png"
      },
      {
        "char": "♣️",
        "name": "black club suit clubs",
        "file": "2663-fe0f.png"
      },
      {
        "char": "♟️",
        "name": "chess pawn",
        "file": "265f-fe0f.png"
      },
      {
        "char": "🃏",
        "name": "playing card black joker black joker",
        "file": "1f0cf.png"
      },
      {
        "char": "🀄",
        "name": "mahjong tile red dragon mahjong",
        "file": "1f004.png"
      },
      {
        "char": "🎴",
        "name": "flower playing cards",
        "file": "1f3b4.png"
      },
      {
        "char": "🎭",
        "name": "performing arts",
        "file": "1f3ad.png"
      },
      {
        "char": "🖼️",
        "name": "framed picture frame with picture",
        "file": "1f5bc-fe0f.png"
      },
      {
        "char": "🎨",
        "name": "artist palette art",
        "file": "1f3a8.png"
      },
      {
        "char": "🧵",
        "name": "spool of thread thread",
        "file": "1f9f5.png"
      },
      {
        "char": "🪡",
        "name": "sewing needle",
        "file": "1faa1.png"
      },
      {
        "char": "🧶",
        "name": "ball of yarn yarn",
        "file": "1f9f6.png"
      },
      {
        "char": "🪢",
        "name": "knot",
        "file": "1faa2.png"
      }
    ]
  },
  {
    "id": "travel",
    "label": "Travel & Places",
    "icon": "🚗",
    "items": [
      {
        "char": "🌍",
        "name": "earth globe europe-africa earth africa",
        "file": "1f30d.png"
      },
      {
        "char": "🌎",
        "name": "earth globe americas earth americas",
        "file": "1f30e.png"
      },
      {
        "char": "🌏",
        "name": "earth globe asia-australia earth asia",
        "file": "1f30f.png"
      },
      {
        "char": "🌐",
        "name": "globe with meridians",
        "file": "1f310.png"
      },
      {
        "char": "🗺️",
        "name": "world map",
        "file": "1f5fa-fe0f.png"
      },
      {
        "char": "🗾",
        "name": "silhouette of japan japan",
        "file": "1f5fe.png"
      },
      {
        "char": "🧭",
        "name": "compass",
        "file": "1f9ed.png"
      },
      {
        "char": "🏔️",
        "name": "snow-capped mountain snow capped mountain",
        "file": "1f3d4-fe0f.png"
      },
      {
        "char": "⛰️",
        "name": "mountain",
        "file": "26f0-fe0f.png"
      },
      {
        "char": "🌋",
        "name": "volcano",
        "file": "1f30b.png"
      },
      {
        "char": "🗻",
        "name": "mount fuji",
        "file": "1f5fb.png"
      },
      {
        "char": "🏕️",
        "name": "camping",
        "file": "1f3d5-fe0f.png"
      },
      {
        "char": "🏖️",
        "name": "beach with umbrella",
        "file": "1f3d6-fe0f.png"
      },
      {
        "char": "🏜️",
        "name": "desert",
        "file": "1f3dc-fe0f.png"
      },
      {
        "char": "🏝️",
        "name": "desert island",
        "file": "1f3dd-fe0f.png"
      },
      {
        "char": "🏞️",
        "name": "national park",
        "file": "1f3de-fe0f.png"
      },
      {
        "char": "🏟️",
        "name": "stadium",
        "file": "1f3df-fe0f.png"
      },
      {
        "char": "🏛️",
        "name": "classical building",
        "file": "1f3db-fe0f.png"
      },
      {
        "char": "🏗️",
        "name": "building construction",
        "file": "1f3d7-fe0f.png"
      },
      {
        "char": "🧱",
        "name": "brick bricks",
        "file": "1f9f1.png"
      },
      {
        "char": "🪨",
        "name": "rock",
        "file": "1faa8.png"
      },
      {
        "char": "🪵",
        "name": "wood",
        "file": "1fab5.png"
      },
      {
        "char": "🛖",
        "name": "hut",
        "file": "1f6d6.png"
      },
      {
        "char": "🏘️",
        "name": "houses house buildings",
        "file": "1f3d8-fe0f.png"
      },
      {
        "char": "🏚️",
        "name": "derelict house derelict house building",
        "file": "1f3da-fe0f.png"
      },
      {
        "char": "🏠",
        "name": "house building house",
        "file": "1f3e0.png"
      },
      {
        "char": "🏡",
        "name": "house with garden",
        "file": "1f3e1.png"
      },
      {
        "char": "🏢",
        "name": "office building office",
        "file": "1f3e2.png"
      },
      {
        "char": "🏣",
        "name": "japanese post office post office",
        "file": "1f3e3.png"
      },
      {
        "char": "🏤",
        "name": "european post office",
        "file": "1f3e4.png"
      },
      {
        "char": "🏥",
        "name": "hospital",
        "file": "1f3e5.png"
      },
      {
        "char": "🏦",
        "name": "bank",
        "file": "1f3e6.png"
      },
      {
        "char": "🏨",
        "name": "hotel",
        "file": "1f3e8.png"
      },
      {
        "char": "🏩",
        "name": "love hotel",
        "file": "1f3e9.png"
      },
      {
        "char": "🏪",
        "name": "convenience store",
        "file": "1f3ea.png"
      },
      {
        "char": "🏫",
        "name": "school",
        "file": "1f3eb.png"
      },
      {
        "char": "🏬",
        "name": "department store",
        "file": "1f3ec.png"
      },
      {
        "char": "🏭",
        "name": "factory",
        "file": "1f3ed.png"
      },
      {
        "char": "🏯",
        "name": "japanese castle",
        "file": "1f3ef.png"
      },
      {
        "char": "🏰",
        "name": "european castle",
        "file": "1f3f0.png"
      },
      {
        "char": "💒",
        "name": "wedding",
        "file": "1f492.png"
      },
      {
        "char": "🗼",
        "name": "tokyo tower",
        "file": "1f5fc.png"
      },
      {
        "char": "🗽",
        "name": "statue of liberty",
        "file": "1f5fd.png"
      },
      {
        "char": "⛪",
        "name": "church",
        "file": "26ea.png"
      },
      {
        "char": "🕌",
        "name": "mosque",
        "file": "1f54c.png"
      },
      {
        "char": "🛕",
        "name": "hindu temple",
        "file": "1f6d5.png"
      },
      {
        "char": "🕍",
        "name": "synagogue",
        "file": "1f54d.png"
      },
      {
        "char": "⛩️",
        "name": "shinto shrine",
        "file": "26e9-fe0f.png"
      },
      {
        "char": "🕋",
        "name": "kaaba",
        "file": "1f54b.png"
      },
      {
        "char": "⛲",
        "name": "fountain",
        "file": "26f2.png"
      },
      {
        "char": "⛺",
        "name": "tent",
        "file": "26fa.png"
      },
      {
        "char": "🌁",
        "name": "foggy",
        "file": "1f301.png"
      },
      {
        "char": "🌃",
        "name": "night with stars",
        "file": "1f303.png"
      },
      {
        "char": "🏙️",
        "name": "cityscape",
        "file": "1f3d9-fe0f.png"
      },
      {
        "char": "🌄",
        "name": "sunrise over mountains",
        "file": "1f304.png"
      },
      {
        "char": "🌅",
        "name": "sunrise",
        "file": "1f305.png"
      },
      {
        "char": "🌆",
        "name": "cityscape at dusk city sunset",
        "file": "1f306.png"
      },
      {
        "char": "🌇",
        "name": "sunset over buildings city sunrise",
        "file": "1f307.png"
      },
      {
        "char": "🌉",
        "name": "bridge at night",
        "file": "1f309.png"
      },
      {
        "char": "♨️",
        "name": "hot springs hotsprings",
        "file": "2668-fe0f.png"
      },
      {
        "char": "🎠",
        "name": "carousel horse",
        "file": "1f3a0.png"
      },
      {
        "char": "🛝",
        "name": "playground slide",
        "file": "1f6dd.png"
      },
      {
        "char": "🎡",
        "name": "ferris wheel",
        "file": "1f3a1.png"
      },
      {
        "char": "🎢",
        "name": "roller coaster",
        "file": "1f3a2.png"
      },
      {
        "char": "💈",
        "name": "barber pole barber",
        "file": "1f488.png"
      },
      {
        "char": "🎪",
        "name": "circus tent",
        "file": "1f3aa.png"
      },
      {
        "char": "🚂",
        "name": "steam locomotive",
        "file": "1f682.png"
      },
      {
        "char": "🚃",
        "name": "railway car",
        "file": "1f683.png"
      },
      {
        "char": "🚄",
        "name": "high-speed train bullettrain side",
        "file": "1f684.png"
      },
      {
        "char": "🚅",
        "name": "high-speed train with bullet nose bullettrain front",
        "file": "1f685.png"
      },
      {
        "char": "🚆",
        "name": "train train2",
        "file": "1f686.png"
      },
      {
        "char": "🚇",
        "name": "metro",
        "file": "1f687.png"
      },
      {
        "char": "🚈",
        "name": "light rail",
        "file": "1f688.png"
      },
      {
        "char": "🚉",
        "name": "station",
        "file": "1f689.png"
      },
      {
        "char": "🚊",
        "name": "tram",
        "file": "1f68a.png"
      },
      {
        "char": "🚝",
        "name": "monorail",
        "file": "1f69d.png"
      },
      {
        "char": "🚞",
        "name": "mountain railway",
        "file": "1f69e.png"
      },
      {
        "char": "🚋",
        "name": "tram car train",
        "file": "1f68b.png"
      },
      {
        "char": "🚌",
        "name": "bus",
        "file": "1f68c.png"
      },
      {
        "char": "🚍",
        "name": "oncoming bus",
        "file": "1f68d.png"
      },
      {
        "char": "🚎",
        "name": "trolleybus",
        "file": "1f68e.png"
      },
      {
        "char": "🚐",
        "name": "minibus",
        "file": "1f690.png"
      },
      {
        "char": "🚑",
        "name": "ambulance",
        "file": "1f691.png"
      },
      {
        "char": "🚒",
        "name": "fire engine",
        "file": "1f692.png"
      },
      {
        "char": "🚓",
        "name": "police car",
        "file": "1f693.png"
      },
      {
        "char": "🚔",
        "name": "oncoming police car",
        "file": "1f694.png"
      },
      {
        "char": "🚕",
        "name": "taxi",
        "file": "1f695.png"
      },
      {
        "char": "🚖",
        "name": "oncoming taxi",
        "file": "1f696.png"
      },
      {
        "char": "🚗",
        "name": "automobile car red car",
        "file": "1f697.png"
      },
      {
        "char": "🚘",
        "name": "oncoming automobile",
        "file": "1f698.png"
      },
      {
        "char": "🚙",
        "name": "recreational vehicle blue car",
        "file": "1f699.png"
      },
      {
        "char": "🛻",
        "name": "pickup truck",
        "file": "1f6fb.png"
      },
      {
        "char": "🚚",
        "name": "delivery truck truck",
        "file": "1f69a.png"
      },
      {
        "char": "🚛",
        "name": "articulated lorry",
        "file": "1f69b.png"
      },
      {
        "char": "🚜",
        "name": "tractor",
        "file": "1f69c.png"
      },
      {
        "char": "🏎️",
        "name": "racing car",
        "file": "1f3ce-fe0f.png"
      },
      {
        "char": "🏍️",
        "name": "motorcycle racing motorcycle",
        "file": "1f3cd-fe0f.png"
      },
      {
        "char": "🛵",
        "name": "motor scooter",
        "file": "1f6f5.png"
      },
      {
        "char": "🦽",
        "name": "manual wheelchair",
        "file": "1f9bd.png"
      },
      {
        "char": "🦼",
        "name": "motorized wheelchair",
        "file": "1f9bc.png"
      },
      {
        "char": "🛺",
        "name": "auto rickshaw",
        "file": "1f6fa.png"
      },
      {
        "char": "🚲",
        "name": "bicycle bike",
        "file": "1f6b2.png"
      },
      {
        "char": "🛴",
        "name": "scooter",
        "file": "1f6f4.png"
      },
      {
        "char": "🛹",
        "name": "skateboard",
        "file": "1f6f9.png"
      },
      {
        "char": "🛼",
        "name": "roller skate",
        "file": "1f6fc.png"
      },
      {
        "char": "🚏",
        "name": "bus stop busstop",
        "file": "1f68f.png"
      },
      {
        "char": "🛣️",
        "name": "motorway",
        "file": "1f6e3-fe0f.png"
      },
      {
        "char": "🛤️",
        "name": "railway track",
        "file": "1f6e4-fe0f.png"
      },
      {
        "char": "🛢️",
        "name": "oil drum",
        "file": "1f6e2-fe0f.png"
      },
      {
        "char": "⛽",
        "name": "fuel pump fuelpump",
        "file": "26fd.png"
      },
      {
        "char": "🛞",
        "name": "wheel",
        "file": "1f6de.png"
      },
      {
        "char": "🚨",
        "name": "police cars revolving light rotating light",
        "file": "1f6a8.png"
      },
      {
        "char": "🚥",
        "name": "horizontal traffic light traffic light",
        "file": "1f6a5.png"
      },
      {
        "char": "🚦",
        "name": "vertical traffic light",
        "file": "1f6a6.png"
      },
      {
        "char": "🛑",
        "name": "octagonal sign",
        "file": "1f6d1.png"
      },
      {
        "char": "🚧",
        "name": "construction sign construction",
        "file": "1f6a7.png"
      },
      {
        "char": "⚓",
        "name": "anchor",
        "file": "2693.png"
      },
      {
        "char": "🛟",
        "name": "ring buoy",
        "file": "1f6df.png"
      },
      {
        "char": "⛵",
        "name": "sailboat boat",
        "file": "26f5.png"
      },
      {
        "char": "🛶",
        "name": "canoe",
        "file": "1f6f6.png"
      },
      {
        "char": "🚤",
        "name": "speedboat",
        "file": "1f6a4.png"
      },
      {
        "char": "🛳️",
        "name": "passenger ship",
        "file": "1f6f3-fe0f.png"
      },
      {
        "char": "⛴️",
        "name": "ferry",
        "file": "26f4-fe0f.png"
      },
      {
        "char": "🛥️",
        "name": "motor boat",
        "file": "1f6e5-fe0f.png"
      },
      {
        "char": "🚢",
        "name": "ship",
        "file": "1f6a2.png"
      },
      {
        "char": "✈️",
        "name": "airplane",
        "file": "2708-fe0f.png"
      },
      {
        "char": "🛩️",
        "name": "small airplane",
        "file": "1f6e9-fe0f.png"
      },
      {
        "char": "🛫",
        "name": "airplane departure",
        "file": "1f6eb.png"
      },
      {
        "char": "🛬",
        "name": "airplane arriving",
        "file": "1f6ec.png"
      },
      {
        "char": "🪂",
        "name": "parachute",
        "file": "1fa82.png"
      },
      {
        "char": "💺",
        "name": "seat",
        "file": "1f4ba.png"
      },
      {
        "char": "🚁",
        "name": "helicopter",
        "file": "1f681.png"
      },
      {
        "char": "🚟",
        "name": "suspension railway",
        "file": "1f69f.png"
      },
      {
        "char": "🚠",
        "name": "mountain cableway",
        "file": "1f6a0.png"
      },
      {
        "char": "🚡",
        "name": "aerial tramway",
        "file": "1f6a1.png"
      },
      {
        "char": "🛰️",
        "name": "satellite",
        "file": "1f6f0-fe0f.png"
      },
      {
        "char": "🚀",
        "name": "rocket",
        "file": "1f680.png"
      },
      {
        "char": "🛸",
        "name": "flying saucer",
        "file": "1f6f8.png"
      },
      {
        "char": "🛎️",
        "name": "bellhop bell",
        "file": "1f6ce-fe0f.png"
      },
      {
        "char": "🧳",
        "name": "luggage",
        "file": "1f9f3.png"
      },
      {
        "char": "⌛",
        "name": "hourglass",
        "file": "231b.png"
      },
      {
        "char": "⏳",
        "name": "hourglass with flowing sand hourglass flowing sand",
        "file": "23f3.png"
      },
      {
        "char": "⌚",
        "name": "watch",
        "file": "231a.png"
      },
      {
        "char": "⏰",
        "name": "alarm clock",
        "file": "23f0.png"
      },
      {
        "char": "⏱️",
        "name": "stopwatch",
        "file": "23f1-fe0f.png"
      },
      {
        "char": "⏲️",
        "name": "timer clock",
        "file": "23f2-fe0f.png"
      },
      {
        "char": "🕰️",
        "name": "mantelpiece clock",
        "file": "1f570-fe0f.png"
      },
      {
        "char": "🕛",
        "name": "clock face twelve oclock clock12",
        "file": "1f55b.png"
      },
      {
        "char": "🕧",
        "name": "clock face twelve-thirty clock1230",
        "file": "1f567.png"
      },
      {
        "char": "🕐",
        "name": "clock face one oclock clock1",
        "file": "1f550.png"
      },
      {
        "char": "🕜",
        "name": "clock face one-thirty clock130",
        "file": "1f55c.png"
      },
      {
        "char": "🕑",
        "name": "clock face two oclock clock2",
        "file": "1f551.png"
      },
      {
        "char": "🕝",
        "name": "clock face two-thirty clock230",
        "file": "1f55d.png"
      },
      {
        "char": "🕒",
        "name": "clock face three oclock clock3",
        "file": "1f552.png"
      },
      {
        "char": "🕞",
        "name": "clock face three-thirty clock330",
        "file": "1f55e.png"
      },
      {
        "char": "🕓",
        "name": "clock face four oclock clock4",
        "file": "1f553.png"
      },
      {
        "char": "🕟",
        "name": "clock face four-thirty clock430",
        "file": "1f55f.png"
      },
      {
        "char": "🕔",
        "name": "clock face five oclock clock5",
        "file": "1f554.png"
      },
      {
        "char": "🕠",
        "name": "clock face five-thirty clock530",
        "file": "1f560.png"
      },
      {
        "char": "🕕",
        "name": "clock face six oclock clock6",
        "file": "1f555.png"
      },
      {
        "char": "🕡",
        "name": "clock face six-thirty clock630",
        "file": "1f561.png"
      },
      {
        "char": "🕖",
        "name": "clock face seven oclock clock7",
        "file": "1f556.png"
      },
      {
        "char": "🕢",
        "name": "clock face seven-thirty clock730",
        "file": "1f562.png"
      },
      {
        "char": "🕗",
        "name": "clock face eight oclock clock8",
        "file": "1f557.png"
      },
      {
        "char": "🕣",
        "name": "clock face eight-thirty clock830",
        "file": "1f563.png"
      },
      {
        "char": "🕘",
        "name": "clock face nine oclock clock9",
        "file": "1f558.png"
      },
      {
        "char": "🕤",
        "name": "clock face nine-thirty clock930",
        "file": "1f564.png"
      },
      {
        "char": "🕙",
        "name": "clock face ten oclock clock10",
        "file": "1f559.png"
      },
      {
        "char": "🕥",
        "name": "clock face ten-thirty clock1030",
        "file": "1f565.png"
      },
      {
        "char": "🕚",
        "name": "clock face eleven oclock clock11",
        "file": "1f55a.png"
      },
      {
        "char": "🕦",
        "name": "clock face eleven-thirty clock1130",
        "file": "1f566.png"
      },
      {
        "char": "🌑",
        "name": "new moon symbol new moon",
        "file": "1f311.png"
      },
      {
        "char": "🌒",
        "name": "waxing crescent moon symbol waxing crescent moon",
        "file": "1f312.png"
      },
      {
        "char": "🌓",
        "name": "first quarter moon symbol first quarter moon",
        "file": "1f313.png"
      },
      {
        "char": "🌔",
        "name": "waxing gibbous moon symbol moon waxing gibbous moon",
        "file": "1f314.png"
      },
      {
        "char": "🌕",
        "name": "full moon symbol full moon",
        "file": "1f315.png"
      },
      {
        "char": "🌖",
        "name": "waning gibbous moon symbol waning gibbous moon",
        "file": "1f316.png"
      },
      {
        "char": "🌗",
        "name": "last quarter moon symbol last quarter moon",
        "file": "1f317.png"
      },
      {
        "char": "🌘",
        "name": "waning crescent moon symbol waning crescent moon",
        "file": "1f318.png"
      },
      {
        "char": "🌙",
        "name": "crescent moon",
        "file": "1f319.png"
      },
      {
        "char": "🌚",
        "name": "new moon with face",
        "file": "1f31a.png"
      },
      {
        "char": "🌛",
        "name": "first quarter moon with face",
        "file": "1f31b.png"
      },
      {
        "char": "🌜",
        "name": "last quarter moon with face",
        "file": "1f31c.png"
      },
      {
        "char": "🌡️",
        "name": "thermometer",
        "file": "1f321-fe0f.png"
      },
      {
        "char": "☀️",
        "name": "black sun with rays sunny",
        "file": "2600-fe0f.png"
      },
      {
        "char": "🌝",
        "name": "full moon with face",
        "file": "1f31d.png"
      },
      {
        "char": "🌞",
        "name": "sun with face",
        "file": "1f31e.png"
      },
      {
        "char": "🪐",
        "name": "ringed planet",
        "file": "1fa90.png"
      },
      {
        "char": "⭐",
        "name": "white medium star star",
        "file": "2b50.png"
      },
      {
        "char": "🌟",
        "name": "glowing star star2",
        "file": "1f31f.png"
      },
      {
        "char": "🌠",
        "name": "shooting star stars",
        "file": "1f320.png"
      },
      {
        "char": "🌌",
        "name": "milky way",
        "file": "1f30c.png"
      },
      {
        "char": "☁️",
        "name": "cloud",
        "file": "2601-fe0f.png"
      },
      {
        "char": "⛅",
        "name": "sun behind cloud partly sunny",
        "file": "26c5.png"
      },
      {
        "char": "⛈️",
        "name": "cloud with lightning and rain thunder cloud and rain",
        "file": "26c8-fe0f.png"
      },
      {
        "char": "🌤️",
        "name": "sun behind small cloud mostly sunny sun small cloud",
        "file": "1f324-fe0f.png"
      },
      {
        "char": "🌥️",
        "name": "sun behind large cloud barely sunny sun behind cloud",
        "file": "1f325-fe0f.png"
      },
      {
        "char": "🌦️",
        "name": "sun behind rain cloud partly sunny rain",
        "file": "1f326-fe0f.png"
      },
      {
        "char": "🌧️",
        "name": "cloud with rain rain cloud",
        "file": "1f327-fe0f.png"
      },
      {
        "char": "🌨️",
        "name": "cloud with snow snow cloud",
        "file": "1f328-fe0f.png"
      },
      {
        "char": "🌩️",
        "name": "cloud with lightning lightning lightning cloud",
        "file": "1f329-fe0f.png"
      },
      {
        "char": "🌪️",
        "name": "tornado tornado cloud",
        "file": "1f32a-fe0f.png"
      },
      {
        "char": "🌫️",
        "name": "fog",
        "file": "1f32b-fe0f.png"
      },
      {
        "char": "🌬️",
        "name": "wind face wind blowing face",
        "file": "1f32c-fe0f.png"
      },
      {
        "char": "🌀",
        "name": "cyclone",
        "file": "1f300.png"
      },
      {
        "char": "🌈",
        "name": "rainbow",
        "file": "1f308.png"
      },
      {
        "char": "🌂",
        "name": "closed umbrella",
        "file": "1f302.png"
      },
      {
        "char": "☂️",
        "name": "umbrella",
        "file": "2602-fe0f.png"
      },
      {
        "char": "☔",
        "name": "umbrella with rain drops",
        "file": "2614.png"
      },
      {
        "char": "⛱️",
        "name": "umbrella on ground",
        "file": "26f1-fe0f.png"
      },
      {
        "char": "⚡",
        "name": "high voltage sign zap",
        "file": "26a1.png"
      },
      {
        "char": "❄️",
        "name": "snowflake",
        "file": "2744-fe0f.png"
      },
      {
        "char": "☃️",
        "name": "snowman",
        "file": "2603-fe0f.png"
      },
      {
        "char": "⛄",
        "name": "snowman without snow",
        "file": "26c4.png"
      },
      {
        "char": "☄️",
        "name": "comet",
        "file": "2604-fe0f.png"
      },
      {
        "char": "🔥",
        "name": "fire",
        "file": "1f525.png"
      },
      {
        "char": "💧",
        "name": "droplet",
        "file": "1f4a7.png"
      },
      {
        "char": "🌊",
        "name": "water wave ocean",
        "file": "1f30a.png"
      }
    ]
  },
  {
    "id": "objects",
    "label": "Objects",
    "icon": "💡",
    "items": [
      {
        "char": "👓",
        "name": "eyeglasses",
        "file": "1f453.png"
      },
      {
        "char": "🕶️",
        "name": "sunglasses dark sunglasses",
        "file": "1f576-fe0f.png"
      },
      {
        "char": "🥽",
        "name": "goggles",
        "file": "1f97d.png"
      },
      {
        "char": "🥼",
        "name": "lab coat",
        "file": "1f97c.png"
      },
      {
        "char": "🦺",
        "name": "safety vest",
        "file": "1f9ba.png"
      },
      {
        "char": "👔",
        "name": "necktie",
        "file": "1f454.png"
      },
      {
        "char": "👕",
        "name": "t-shirt shirt tshirt",
        "file": "1f455.png"
      },
      {
        "char": "👖",
        "name": "jeans",
        "file": "1f456.png"
      },
      {
        "char": "🧣",
        "name": "scarf",
        "file": "1f9e3.png"
      },
      {
        "char": "🧤",
        "name": "gloves",
        "file": "1f9e4.png"
      },
      {
        "char": "🧥",
        "name": "coat",
        "file": "1f9e5.png"
      },
      {
        "char": "🧦",
        "name": "socks",
        "file": "1f9e6.png"
      },
      {
        "char": "👗",
        "name": "dress",
        "file": "1f457.png"
      },
      {
        "char": "👘",
        "name": "kimono",
        "file": "1f458.png"
      },
      {
        "char": "🥻",
        "name": "sari",
        "file": "1f97b.png"
      },
      {
        "char": "🩱",
        "name": "one-piece swimsuit",
        "file": "1fa71.png"
      },
      {
        "char": "🩲",
        "name": "briefs",
        "file": "1fa72.png"
      },
      {
        "char": "🩳",
        "name": "shorts",
        "file": "1fa73.png"
      },
      {
        "char": "👙",
        "name": "bikini",
        "file": "1f459.png"
      },
      {
        "char": "👚",
        "name": "womans clothes",
        "file": "1f45a.png"
      },
      {
        "char": "🪭",
        "name": "folding hand fan",
        "file": "1faad.png"
      },
      {
        "char": "👛",
        "name": "purse",
        "file": "1f45b.png"
      },
      {
        "char": "👜",
        "name": "handbag",
        "file": "1f45c.png"
      },
      {
        "char": "👝",
        "name": "pouch",
        "file": "1f45d.png"
      },
      {
        "char": "🛍️",
        "name": "shopping bags",
        "file": "1f6cd-fe0f.png"
      },
      {
        "char": "🎒",
        "name": "school satchel",
        "file": "1f392.png"
      },
      {
        "char": "🩴",
        "name": "thong sandal",
        "file": "1fa74.png"
      },
      {
        "char": "👞",
        "name": "mans shoe shoe",
        "file": "1f45e.png"
      },
      {
        "char": "👟",
        "name": "athletic shoe",
        "file": "1f45f.png"
      },
      {
        "char": "🥾",
        "name": "hiking boot",
        "file": "1f97e.png"
      },
      {
        "char": "🥿",
        "name": "flat shoe womans flat shoe",
        "file": "1f97f.png"
      },
      {
        "char": "👠",
        "name": "high-heeled shoe high heel",
        "file": "1f460.png"
      },
      {
        "char": "👡",
        "name": "womans sandal sandal",
        "file": "1f461.png"
      },
      {
        "char": "🩰",
        "name": "ballet shoes",
        "file": "1fa70.png"
      },
      {
        "char": "👢",
        "name": "womans boots boot",
        "file": "1f462.png"
      },
      {
        "char": "🪮",
        "name": "hair pick",
        "file": "1faae.png"
      },
      {
        "char": "👑",
        "name": "crown",
        "file": "1f451.png"
      },
      {
        "char": "👒",
        "name": "womans hat",
        "file": "1f452.png"
      },
      {
        "char": "🎩",
        "name": "top hat tophat",
        "file": "1f3a9.png"
      },
      {
        "char": "🎓",
        "name": "graduation cap mortar board",
        "file": "1f393.png"
      },
      {
        "char": "🧢",
        "name": "billed cap",
        "file": "1f9e2.png"
      },
      {
        "char": "🪖",
        "name": "military helmet",
        "file": "1fa96.png"
      },
      {
        "char": "⛑️",
        "name": "rescue worker’s helmet helmet with white cross",
        "file": "26d1-fe0f.png"
      },
      {
        "char": "📿",
        "name": "prayer beads",
        "file": "1f4ff.png"
      },
      {
        "char": "💄",
        "name": "lipstick",
        "file": "1f484.png"
      },
      {
        "char": "💍",
        "name": "ring",
        "file": "1f48d.png"
      },
      {
        "char": "💎",
        "name": "gem stone gem",
        "file": "1f48e.png"
      },
      {
        "char": "🔇",
        "name": "speaker with cancellation stroke mute",
        "file": "1f507.png"
      },
      {
        "char": "🔈",
        "name": "speaker",
        "file": "1f508.png"
      },
      {
        "char": "🔉",
        "name": "speaker with one sound wave sound",
        "file": "1f509.png"
      },
      {
        "char": "🔊",
        "name": "speaker with three sound waves loud sound",
        "file": "1f50a.png"
      },
      {
        "char": "📢",
        "name": "public address loudspeaker loudspeaker",
        "file": "1f4e2.png"
      },
      {
        "char": "📣",
        "name": "cheering megaphone mega",
        "file": "1f4e3.png"
      },
      {
        "char": "📯",
        "name": "postal horn",
        "file": "1f4ef.png"
      },
      {
        "char": "🔔",
        "name": "bell",
        "file": "1f514.png"
      },
      {
        "char": "🔕",
        "name": "bell with cancellation stroke no bell",
        "file": "1f515.png"
      },
      {
        "char": "🎼",
        "name": "musical score",
        "file": "1f3bc.png"
      },
      {
        "char": "🎵",
        "name": "musical note",
        "file": "1f3b5.png"
      },
      {
        "char": "🎶",
        "name": "multiple musical notes notes",
        "file": "1f3b6.png"
      },
      {
        "char": "🎙️",
        "name": "studio microphone",
        "file": "1f399-fe0f.png"
      },
      {
        "char": "🎚️",
        "name": "level slider",
        "file": "1f39a-fe0f.png"
      },
      {
        "char": "🎛️",
        "name": "control knobs",
        "file": "1f39b-fe0f.png"
      },
      {
        "char": "🎤",
        "name": "microphone",
        "file": "1f3a4.png"
      },
      {
        "char": "🎧",
        "name": "headphone headphones",
        "file": "1f3a7.png"
      },
      {
        "char": "📻",
        "name": "radio",
        "file": "1f4fb.png"
      },
      {
        "char": "🎷",
        "name": "saxophone",
        "file": "1f3b7.png"
      },
      {
        "char": "🪗",
        "name": "accordion",
        "file": "1fa97.png"
      },
      {
        "char": "🎸",
        "name": "guitar",
        "file": "1f3b8.png"
      },
      {
        "char": "🎹",
        "name": "musical keyboard",
        "file": "1f3b9.png"
      },
      {
        "char": "🎺",
        "name": "trumpet",
        "file": "1f3ba.png"
      },
      {
        "char": "🎻",
        "name": "violin",
        "file": "1f3bb.png"
      },
      {
        "char": "🪕",
        "name": "banjo",
        "file": "1fa95.png"
      },
      {
        "char": "🥁",
        "name": "drum with drumsticks",
        "file": "1f941.png"
      },
      {
        "char": "🪘",
        "name": "long drum",
        "file": "1fa98.png"
      },
      {
        "char": "🪇",
        "name": "maracas",
        "file": "1fa87.png"
      },
      {
        "char": "🪈",
        "name": "flute",
        "file": "1fa88.png"
      },
      {
        "char": "🪉",
        "name": "harp",
        "file": "1fa89.png"
      },
      {
        "char": "📱",
        "name": "mobile phone iphone",
        "file": "1f4f1.png"
      },
      {
        "char": "📲",
        "name": "mobile phone with rightwards arrow at left calling",
        "file": "1f4f2.png"
      },
      {
        "char": "☎️",
        "name": "black telephone phone telephone",
        "file": "260e-fe0f.png"
      },
      {
        "char": "📞",
        "name": "telephone receiver",
        "file": "1f4de.png"
      },
      {
        "char": "📟",
        "name": "pager",
        "file": "1f4df.png"
      },
      {
        "char": "📠",
        "name": "fax machine fax",
        "file": "1f4e0.png"
      },
      {
        "char": "🔋",
        "name": "battery",
        "file": "1f50b.png"
      },
      {
        "char": "🪫",
        "name": "low battery",
        "file": "1faab.png"
      },
      {
        "char": "🔌",
        "name": "electric plug",
        "file": "1f50c.png"
      },
      {
        "char": "💻",
        "name": "personal computer computer",
        "file": "1f4bb.png"
      },
      {
        "char": "🖥️",
        "name": "desktop computer",
        "file": "1f5a5-fe0f.png"
      },
      {
        "char": "🖨️",
        "name": "printer",
        "file": "1f5a8-fe0f.png"
      },
      {
        "char": "⌨️",
        "name": "keyboard",
        "file": "2328-fe0f.png"
      },
      {
        "char": "🖱️",
        "name": "computer mouse three button mouse",
        "file": "1f5b1-fe0f.png"
      },
      {
        "char": "🖲️",
        "name": "trackball",
        "file": "1f5b2-fe0f.png"
      },
      {
        "char": "💽",
        "name": "minidisc",
        "file": "1f4bd.png"
      },
      {
        "char": "💾",
        "name": "floppy disk",
        "file": "1f4be.png"
      },
      {
        "char": "💿",
        "name": "optical disc cd",
        "file": "1f4bf.png"
      },
      {
        "char": "📀",
        "name": "dvd",
        "file": "1f4c0.png"
      },
      {
        "char": "🧮",
        "name": "abacus",
        "file": "1f9ee.png"
      },
      {
        "char": "🎥",
        "name": "movie camera",
        "file": "1f3a5.png"
      },
      {
        "char": "🎞️",
        "name": "film frames",
        "file": "1f39e-fe0f.png"
      },
      {
        "char": "📽️",
        "name": "film projector",
        "file": "1f4fd-fe0f.png"
      },
      {
        "char": "🎬",
        "name": "clapper board clapper",
        "file": "1f3ac.png"
      },
      {
        "char": "📺",
        "name": "television tv",
        "file": "1f4fa.png"
      },
      {
        "char": "📷",
        "name": "camera",
        "file": "1f4f7.png"
      },
      {
        "char": "📸",
        "name": "camera with flash",
        "file": "1f4f8.png"
      },
      {
        "char": "📹",
        "name": "video camera",
        "file": "1f4f9.png"
      },
      {
        "char": "📼",
        "name": "videocassette vhs",
        "file": "1f4fc.png"
      },
      {
        "char": "🔍",
        "name": "left-pointing magnifying glass mag",
        "file": "1f50d.png"
      },
      {
        "char": "🔎",
        "name": "right-pointing magnifying glass mag right",
        "file": "1f50e.png"
      },
      {
        "char": "🕯️",
        "name": "candle",
        "file": "1f56f-fe0f.png"
      },
      {
        "char": "💡",
        "name": "electric light bulb bulb",
        "file": "1f4a1.png"
      },
      {
        "char": "🔦",
        "name": "electric torch flashlight",
        "file": "1f526.png"
      },
      {
        "char": "🏮",
        "name": "izakaya lantern lantern",
        "file": "1f3ee.png"
      },
      {
        "char": "🪔",
        "name": "diya lamp",
        "file": "1fa94.png"
      },
      {
        "char": "📔",
        "name": "notebook with decorative cover",
        "file": "1f4d4.png"
      },
      {
        "char": "📕",
        "name": "closed book",
        "file": "1f4d5.png"
      },
      {
        "char": "📖",
        "name": "open book book",
        "file": "1f4d6.png"
      },
      {
        "char": "📗",
        "name": "green book",
        "file": "1f4d7.png"
      },
      {
        "char": "📘",
        "name": "blue book",
        "file": "1f4d8.png"
      },
      {
        "char": "📙",
        "name": "orange book",
        "file": "1f4d9.png"
      },
      {
        "char": "📚",
        "name": "books",
        "file": "1f4da.png"
      },
      {
        "char": "📓",
        "name": "notebook",
        "file": "1f4d3.png"
      },
      {
        "char": "📒",
        "name": "ledger",
        "file": "1f4d2.png"
      },
      {
        "char": "📃",
        "name": "page with curl",
        "file": "1f4c3.png"
      },
      {
        "char": "📜",
        "name": "scroll",
        "file": "1f4dc.png"
      },
      {
        "char": "📄",
        "name": "page facing up",
        "file": "1f4c4.png"
      },
      {
        "char": "📰",
        "name": "newspaper",
        "file": "1f4f0.png"
      },
      {
        "char": "🗞️",
        "name": "rolled-up newspaper rolled up newspaper",
        "file": "1f5de-fe0f.png"
      },
      {
        "char": "📑",
        "name": "bookmark tabs",
        "file": "1f4d1.png"
      },
      {
        "char": "🔖",
        "name": "bookmark",
        "file": "1f516.png"
      },
      {
        "char": "🏷️",
        "name": "label",
        "file": "1f3f7-fe0f.png"
      },
      {
        "char": "💰",
        "name": "money bag moneybag",
        "file": "1f4b0.png"
      },
      {
        "char": "🪙",
        "name": "coin",
        "file": "1fa99.png"
      },
      {
        "char": "💴",
        "name": "banknote with yen sign yen",
        "file": "1f4b4.png"
      },
      {
        "char": "💵",
        "name": "banknote with dollar sign dollar",
        "file": "1f4b5.png"
      },
      {
        "char": "💶",
        "name": "banknote with euro sign euro",
        "file": "1f4b6.png"
      },
      {
        "char": "💷",
        "name": "banknote with pound sign pound",
        "file": "1f4b7.png"
      },
      {
        "char": "💸",
        "name": "money with wings",
        "file": "1f4b8.png"
      },
      {
        "char": "💳",
        "name": "credit card",
        "file": "1f4b3.png"
      },
      {
        "char": "🧾",
        "name": "receipt",
        "file": "1f9fe.png"
      },
      {
        "char": "💹",
        "name": "chart with upwards trend and yen sign chart",
        "file": "1f4b9.png"
      },
      {
        "char": "✉️",
        "name": "envelope email",
        "file": "2709-fe0f.png"
      },
      {
        "char": "📧",
        "name": "e-mail symbol e-mail",
        "file": "1f4e7.png"
      },
      {
        "char": "📨",
        "name": "incoming envelope",
        "file": "1f4e8.png"
      },
      {
        "char": "📩",
        "name": "envelope with downwards arrow above envelope with arrow",
        "file": "1f4e9.png"
      },
      {
        "char": "📤",
        "name": "outbox tray",
        "file": "1f4e4.png"
      },
      {
        "char": "📥",
        "name": "inbox tray",
        "file": "1f4e5.png"
      },
      {
        "char": "📦",
        "name": "package",
        "file": "1f4e6.png"
      },
      {
        "char": "📫",
        "name": "closed mailbox with raised flag mailbox",
        "file": "1f4eb.png"
      },
      {
        "char": "📪",
        "name": "closed mailbox with lowered flag mailbox closed",
        "file": "1f4ea.png"
      },
      {
        "char": "📬",
        "name": "open mailbox with raised flag mailbox with mail",
        "file": "1f4ec.png"
      },
      {
        "char": "📭",
        "name": "open mailbox with lowered flag mailbox with no mail",
        "file": "1f4ed.png"
      },
      {
        "char": "📮",
        "name": "postbox",
        "file": "1f4ee.png"
      },
      {
        "char": "🗳️",
        "name": "ballot box with ballot",
        "file": "1f5f3-fe0f.png"
      },
      {
        "char": "✏️",
        "name": "pencil pencil2",
        "file": "270f-fe0f.png"
      },
      {
        "char": "✒️",
        "name": "black nib",
        "file": "2712-fe0f.png"
      },
      {
        "char": "🖋️",
        "name": "fountain pen lower left fountain pen",
        "file": "1f58b-fe0f.png"
      },
      {
        "char": "🖊️",
        "name": "pen lower left ballpoint pen",
        "file": "1f58a-fe0f.png"
      },
      {
        "char": "🖌️",
        "name": "paintbrush lower left paintbrush",
        "file": "1f58c-fe0f.png"
      },
      {
        "char": "🖍️",
        "name": "crayon lower left crayon",
        "file": "1f58d-fe0f.png"
      },
      {
        "char": "📝",
        "name": "memo pencil",
        "file": "1f4dd.png"
      },
      {
        "char": "💼",
        "name": "briefcase",
        "file": "1f4bc.png"
      },
      {
        "char": "📁",
        "name": "file folder",
        "file": "1f4c1.png"
      },
      {
        "char": "📂",
        "name": "open file folder",
        "file": "1f4c2.png"
      },
      {
        "char": "🗂️",
        "name": "card index dividers",
        "file": "1f5c2-fe0f.png"
      },
      {
        "char": "📅",
        "name": "calendar date",
        "file": "1f4c5.png"
      },
      {
        "char": "📆",
        "name": "tear-off calendar calendar",
        "file": "1f4c6.png"
      },
      {
        "char": "🗒️",
        "name": "spiral notepad spiral note pad",
        "file": "1f5d2-fe0f.png"
      },
      {
        "char": "🗓️",
        "name": "spiral calendar spiral calendar pad",
        "file": "1f5d3-fe0f.png"
      },
      {
        "char": "📇",
        "name": "card index",
        "file": "1f4c7.png"
      },
      {
        "char": "📈",
        "name": "chart with upwards trend",
        "file": "1f4c8.png"
      },
      {
        "char": "📉",
        "name": "chart with downwards trend",
        "file": "1f4c9.png"
      },
      {
        "char": "📊",
        "name": "bar chart",
        "file": "1f4ca.png"
      },
      {
        "char": "📋",
        "name": "clipboard",
        "file": "1f4cb.png"
      },
      {
        "char": "📌",
        "name": "pushpin",
        "file": "1f4cc.png"
      },
      {
        "char": "📍",
        "name": "round pushpin",
        "file": "1f4cd.png"
      },
      {
        "char": "📎",
        "name": "paperclip",
        "file": "1f4ce.png"
      },
      {
        "char": "🖇️",
        "name": "linked paperclips",
        "file": "1f587-fe0f.png"
      },
      {
        "char": "📏",
        "name": "straight ruler",
        "file": "1f4cf.png"
      },
      {
        "char": "📐",
        "name": "triangular ruler",
        "file": "1f4d0.png"
      },
      {
        "char": "✂️",
        "name": "black scissors scissors",
        "file": "2702-fe0f.png"
      },
      {
        "char": "🗃️",
        "name": "card file box",
        "file": "1f5c3-fe0f.png"
      },
      {
        "char": "🗄️",
        "name": "file cabinet",
        "file": "1f5c4-fe0f.png"
      },
      {
        "char": "🗑️",
        "name": "wastebasket",
        "file": "1f5d1-fe0f.png"
      },
      {
        "char": "🔒",
        "name": "lock",
        "file": "1f512.png"
      },
      {
        "char": "🔓",
        "name": "open lock unlock",
        "file": "1f513.png"
      },
      {
        "char": "🔏",
        "name": "lock with ink pen",
        "file": "1f50f.png"
      },
      {
        "char": "🔐",
        "name": "closed lock with key",
        "file": "1f510.png"
      },
      {
        "char": "🔑",
        "name": "key",
        "file": "1f511.png"
      },
      {
        "char": "🗝️",
        "name": "old key",
        "file": "1f5dd-fe0f.png"
      },
      {
        "char": "🔨",
        "name": "hammer",
        "file": "1f528.png"
      },
      {
        "char": "🪓",
        "name": "axe",
        "file": "1fa93.png"
      },
      {
        "char": "⛏️",
        "name": "pick",
        "file": "26cf-fe0f.png"
      },
      {
        "char": "⚒️",
        "name": "hammer and pick",
        "file": "2692-fe0f.png"
      },
      {
        "char": "🛠️",
        "name": "hammer and wrench",
        "file": "1f6e0-fe0f.png"
      },
      {
        "char": "🗡️",
        "name": "dagger dagger knife",
        "file": "1f5e1-fe0f.png"
      },
      {
        "char": "⚔️",
        "name": "crossed swords",
        "file": "2694-fe0f.png"
      },
      {
        "char": "💣",
        "name": "bomb",
        "file": "1f4a3.png"
      },
      {
        "char": "🪃",
        "name": "boomerang",
        "file": "1fa83.png"
      },
      {
        "char": "🏹",
        "name": "bow and arrow",
        "file": "1f3f9.png"
      },
      {
        "char": "🛡️",
        "name": "shield",
        "file": "1f6e1-fe0f.png"
      },
      {
        "char": "🪚",
        "name": "carpentry saw",
        "file": "1fa9a.png"
      },
      {
        "char": "🔧",
        "name": "wrench",
        "file": "1f527.png"
      },
      {
        "char": "🪛",
        "name": "screwdriver",
        "file": "1fa9b.png"
      },
      {
        "char": "🔩",
        "name": "nut and bolt",
        "file": "1f529.png"
      },
      {
        "char": "⚙️",
        "name": "gear",
        "file": "2699-fe0f.png"
      },
      {
        "char": "🗜️",
        "name": "clamp compression",
        "file": "1f5dc-fe0f.png"
      },
      {
        "char": "⚖️",
        "name": "balance scale scales",
        "file": "2696-fe0f.png"
      },
      {
        "char": "🦯",
        "name": "probing cane",
        "file": "1f9af.png"
      },
      {
        "char": "🔗",
        "name": "link symbol link",
        "file": "1f517.png"
      },
      {
        "char": "⛓️‍💥",
        "name": "broken chain",
        "file": "26d3-fe0f-200d-1f4a5.png"
      },
      {
        "char": "⛓️",
        "name": "chains",
        "file": "26d3-fe0f.png"
      },
      {
        "char": "🪝",
        "name": "hook",
        "file": "1fa9d.png"
      },
      {
        "char": "🧰",
        "name": "toolbox",
        "file": "1f9f0.png"
      },
      {
        "char": "🧲",
        "name": "magnet",
        "file": "1f9f2.png"
      },
      {
        "char": "🪜",
        "name": "ladder",
        "file": "1fa9c.png"
      },
      {
        "char": "🪏",
        "name": "shovel",
        "file": "1fa8f.png"
      },
      {
        "char": "⚗️",
        "name": "alembic",
        "file": "2697-fe0f.png"
      },
      {
        "char": "🧪",
        "name": "test tube",
        "file": "1f9ea.png"
      },
      {
        "char": "🧫",
        "name": "petri dish",
        "file": "1f9eb.png"
      },
      {
        "char": "🧬",
        "name": "dna double helix dna",
        "file": "1f9ec.png"
      },
      {
        "char": "🔬",
        "name": "microscope",
        "file": "1f52c.png"
      },
      {
        "char": "🔭",
        "name": "telescope",
        "file": "1f52d.png"
      },
      {
        "char": "📡",
        "name": "satellite antenna",
        "file": "1f4e1.png"
      },
      {
        "char": "💉",
        "name": "syringe",
        "file": "1f489.png"
      },
      {
        "char": "🩸",
        "name": "drop of blood",
        "file": "1fa78.png"
      },
      {
        "char": "💊",
        "name": "pill",
        "file": "1f48a.png"
      },
      {
        "char": "🩹",
        "name": "adhesive bandage",
        "file": "1fa79.png"
      },
      {
        "char": "🩼",
        "name": "crutch",
        "file": "1fa7c.png"
      },
      {
        "char": "🩺",
        "name": "stethoscope",
        "file": "1fa7a.png"
      },
      {
        "char": "🩻",
        "name": "x-ray",
        "file": "1fa7b.png"
      },
      {
        "char": "🚪",
        "name": "door",
        "file": "1f6aa.png"
      },
      {
        "char": "🛗",
        "name": "elevator",
        "file": "1f6d7.png"
      },
      {
        "char": "🪞",
        "name": "mirror",
        "file": "1fa9e.png"
      },
      {
        "char": "🪟",
        "name": "window",
        "file": "1fa9f.png"
      },
      {
        "char": "🛏️",
        "name": "bed",
        "file": "1f6cf-fe0f.png"
      },
      {
        "char": "🛋️",
        "name": "couch and lamp",
        "file": "1f6cb-fe0f.png"
      },
      {
        "char": "🪑",
        "name": "chair",
        "file": "1fa91.png"
      },
      {
        "char": "🚽",
        "name": "toilet",
        "file": "1f6bd.png"
      },
      {
        "char": "🪠",
        "name": "plunger",
        "file": "1faa0.png"
      },
      {
        "char": "🚿",
        "name": "shower",
        "file": "1f6bf.png"
      },
      {
        "char": "🛁",
        "name": "bathtub",
        "file": "1f6c1.png"
      },
      {
        "char": "🪤",
        "name": "mouse trap",
        "file": "1faa4.png"
      },
      {
        "char": "🪒",
        "name": "razor",
        "file": "1fa92.png"
      },
      {
        "char": "🧴",
        "name": "lotion bottle",
        "file": "1f9f4.png"
      },
      {
        "char": "🧷",
        "name": "safety pin",
        "file": "1f9f7.png"
      },
      {
        "char": "🧹",
        "name": "broom",
        "file": "1f9f9.png"
      },
      {
        "char": "🧺",
        "name": "basket",
        "file": "1f9fa.png"
      },
      {
        "char": "🧻",
        "name": "roll of paper",
        "file": "1f9fb.png"
      },
      {
        "char": "🪣",
        "name": "bucket",
        "file": "1faa3.png"
      },
      {
        "char": "🧼",
        "name": "bar of soap soap",
        "file": "1f9fc.png"
      },
      {
        "char": "🫧",
        "name": "bubbles",
        "file": "1fae7.png"
      },
      {
        "char": "🪥",
        "name": "toothbrush",
        "file": "1faa5.png"
      },
      {
        "char": "🧽",
        "name": "sponge",
        "file": "1f9fd.png"
      },
      {
        "char": "🧯",
        "name": "fire extinguisher",
        "file": "1f9ef.png"
      },
      {
        "char": "🛒",
        "name": "shopping trolley",
        "file": "1f6d2.png"
      },
      {
        "char": "🚬",
        "name": "smoking symbol smoking",
        "file": "1f6ac.png"
      },
      {
        "char": "⚰️",
        "name": "coffin",
        "file": "26b0-fe0f.png"
      },
      {
        "char": "🪦",
        "name": "headstone",
        "file": "1faa6.png"
      },
      {
        "char": "⚱️",
        "name": "funeral urn",
        "file": "26b1-fe0f.png"
      },
      {
        "char": "🧿",
        "name": "nazar amulet",
        "file": "1f9ff.png"
      },
      {
        "char": "🪬",
        "name": "hamsa",
        "file": "1faac.png"
      },
      {
        "char": "🗿",
        "name": "moyai",
        "file": "1f5ff.png"
      },
      {
        "char": "🪧",
        "name": "placard",
        "file": "1faa7.png"
      },
      {
        "char": "🪪",
        "name": "identification card",
        "file": "1faaa.png"
      }
    ]
  },
  {
    "id": "symbols",
    "label": "Symbols",
    "icon": "❤️",
    "items": [
      {
        "char": "🏧",
        "name": "automated teller machine atm",
        "file": "1f3e7.png"
      },
      {
        "char": "🚮",
        "name": "put litter in its place symbol put litter in its place",
        "file": "1f6ae.png"
      },
      {
        "char": "🚰",
        "name": "potable water symbol potable water",
        "file": "1f6b0.png"
      },
      {
        "char": "♿",
        "name": "wheelchair symbol wheelchair",
        "file": "267f.png"
      },
      {
        "char": "🚹",
        "name": "mens symbol mens",
        "file": "1f6b9.png"
      },
      {
        "char": "🚺",
        "name": "womens symbol womens",
        "file": "1f6ba.png"
      },
      {
        "char": "🚻",
        "name": "restroom",
        "file": "1f6bb.png"
      },
      {
        "char": "🚼",
        "name": "baby symbol",
        "file": "1f6bc.png"
      },
      {
        "char": "🚾",
        "name": "water closet wc",
        "file": "1f6be.png"
      },
      {
        "char": "🛂",
        "name": "passport control",
        "file": "1f6c2.png"
      },
      {
        "char": "🛃",
        "name": "customs",
        "file": "1f6c3.png"
      },
      {
        "char": "🛄",
        "name": "baggage claim",
        "file": "1f6c4.png"
      },
      {
        "char": "🛅",
        "name": "left luggage",
        "file": "1f6c5.png"
      },
      {
        "char": "⚠️",
        "name": "warning sign warning",
        "file": "26a0-fe0f.png"
      },
      {
        "char": "🚸",
        "name": "children crossing",
        "file": "1f6b8.png"
      },
      {
        "char": "⛔",
        "name": "no entry",
        "file": "26d4.png"
      },
      {
        "char": "🚫",
        "name": "no entry sign",
        "file": "1f6ab.png"
      },
      {
        "char": "🚳",
        "name": "no bicycles",
        "file": "1f6b3.png"
      },
      {
        "char": "🚭",
        "name": "no smoking symbol no smoking",
        "file": "1f6ad.png"
      },
      {
        "char": "🚯",
        "name": "do not litter symbol do not litter",
        "file": "1f6af.png"
      },
      {
        "char": "🚱",
        "name": "non-potable water symbol non-potable water",
        "file": "1f6b1.png"
      },
      {
        "char": "🚷",
        "name": "no pedestrians",
        "file": "1f6b7.png"
      },
      {
        "char": "📵",
        "name": "no mobile phones",
        "file": "1f4f5.png"
      },
      {
        "char": "🔞",
        "name": "no one under eighteen symbol underage",
        "file": "1f51e.png"
      },
      {
        "char": "☢️",
        "name": "radioactive radioactive sign",
        "file": "2622-fe0f.png"
      },
      {
        "char": "☣️",
        "name": "biohazard biohazard sign",
        "file": "2623-fe0f.png"
      },
      {
        "char": "⬆️",
        "name": "upwards black arrow arrow up",
        "file": "2b06-fe0f.png"
      },
      {
        "char": "↗️",
        "name": "north east arrow arrow upper right",
        "file": "2197-fe0f.png"
      },
      {
        "char": "➡️",
        "name": "black rightwards arrow arrow right",
        "file": "27a1-fe0f.png"
      },
      {
        "char": "↘️",
        "name": "south east arrow arrow lower right",
        "file": "2198-fe0f.png"
      },
      {
        "char": "⬇️",
        "name": "downwards black arrow arrow down",
        "file": "2b07-fe0f.png"
      },
      {
        "char": "↙️",
        "name": "south west arrow arrow lower left",
        "file": "2199-fe0f.png"
      },
      {
        "char": "⬅️",
        "name": "leftwards black arrow arrow left",
        "file": "2b05-fe0f.png"
      },
      {
        "char": "↖️",
        "name": "north west arrow arrow upper left",
        "file": "2196-fe0f.png"
      },
      {
        "char": "↕️",
        "name": "up down arrow arrow up down",
        "file": "2195-fe0f.png"
      },
      {
        "char": "↔️",
        "name": "left right arrow",
        "file": "2194-fe0f.png"
      },
      {
        "char": "↩️",
        "name": "leftwards arrow with hook",
        "file": "21a9-fe0f.png"
      },
      {
        "char": "↪️",
        "name": "rightwards arrow with hook arrow right hook",
        "file": "21aa-fe0f.png"
      },
      {
        "char": "⤴️",
        "name": "arrow pointing rightwards then curving upwards arrow heading up",
        "file": "2934-fe0f.png"
      },
      {
        "char": "⤵️",
        "name": "arrow pointing rightwards then curving downwards arrow heading down",
        "file": "2935-fe0f.png"
      },
      {
        "char": "🔃",
        "name": "clockwise downwards and upwards open circle arrows arrows clockwise",
        "file": "1f503.png"
      },
      {
        "char": "🔄",
        "name": "anticlockwise downwards and upwards open circle arrows arrows counterclockwise",
        "file": "1f504.png"
      },
      {
        "char": "🔙",
        "name": "back with leftwards arrow above back",
        "file": "1f519.png"
      },
      {
        "char": "🔚",
        "name": "end with leftwards arrow above end",
        "file": "1f51a.png"
      },
      {
        "char": "🔛",
        "name": "on with exclamation mark with left right arrow above on",
        "file": "1f51b.png"
      },
      {
        "char": "🔜",
        "name": "soon with rightwards arrow above soon",
        "file": "1f51c.png"
      },
      {
        "char": "🔝",
        "name": "top with upwards arrow above top",
        "file": "1f51d.png"
      },
      {
        "char": "🛐",
        "name": "place of worship",
        "file": "1f6d0.png"
      },
      {
        "char": "⚛️",
        "name": "atom symbol",
        "file": "269b-fe0f.png"
      },
      {
        "char": "🕉️",
        "name": "om om symbol",
        "file": "1f549-fe0f.png"
      },
      {
        "char": "✡️",
        "name": "star of david",
        "file": "2721-fe0f.png"
      },
      {
        "char": "☸️",
        "name": "wheel of dharma",
        "file": "2638-fe0f.png"
      },
      {
        "char": "☯️",
        "name": "yin yang",
        "file": "262f-fe0f.png"
      },
      {
        "char": "✝️",
        "name": "latin cross",
        "file": "271d-fe0f.png"
      },
      {
        "char": "☦️",
        "name": "orthodox cross",
        "file": "2626-fe0f.png"
      },
      {
        "char": "☪️",
        "name": "star and crescent",
        "file": "262a-fe0f.png"
      },
      {
        "char": "☮️",
        "name": "peace symbol",
        "file": "262e-fe0f.png"
      },
      {
        "char": "🕎",
        "name": "menorah with nine branches",
        "file": "1f54e.png"
      },
      {
        "char": "🔯",
        "name": "six pointed star with middle dot six pointed star",
        "file": "1f52f.png"
      },
      {
        "char": "🪯",
        "name": "khanda",
        "file": "1faaf.png"
      },
      {
        "char": "♈",
        "name": "aries",
        "file": "2648.png"
      },
      {
        "char": "♉",
        "name": "taurus",
        "file": "2649.png"
      },
      {
        "char": "♊",
        "name": "gemini",
        "file": "264a.png"
      },
      {
        "char": "♋",
        "name": "cancer",
        "file": "264b.png"
      },
      {
        "char": "♌",
        "name": "leo",
        "file": "264c.png"
      },
      {
        "char": "♍",
        "name": "virgo",
        "file": "264d.png"
      },
      {
        "char": "♎",
        "name": "libra",
        "file": "264e.png"
      },
      {
        "char": "♏",
        "name": "scorpius",
        "file": "264f.png"
      },
      {
        "char": "♐",
        "name": "sagittarius",
        "file": "2650.png"
      },
      {
        "char": "♑",
        "name": "capricorn",
        "file": "2651.png"
      },
      {
        "char": "♒",
        "name": "aquarius",
        "file": "2652.png"
      },
      {
        "char": "♓",
        "name": "pisces",
        "file": "2653.png"
      },
      {
        "char": "⛎",
        "name": "ophiuchus",
        "file": "26ce.png"
      },
      {
        "char": "🔀",
        "name": "twisted rightwards arrows",
        "file": "1f500.png"
      },
      {
        "char": "🔁",
        "name": "clockwise rightwards and leftwards open circle arrows repeat",
        "file": "1f501.png"
      },
      {
        "char": "🔂",
        "name": "clockwise rightwards and leftwards open circle arrows with circled one overlay repeat one",
        "file": "1f502.png"
      },
      {
        "char": "▶️",
        "name": "black right-pointing triangle arrow forward",
        "file": "25b6-fe0f.png"
      },
      {
        "char": "⏩",
        "name": "black right-pointing double triangle fast forward",
        "file": "23e9.png"
      },
      {
        "char": "⏭️",
        "name": "next track button black right pointing double triangle with vertical bar",
        "file": "23ed-fe0f.png"
      },
      {
        "char": "⏯️",
        "name": "play or pause button black right pointing triangle with double vertical bar",
        "file": "23ef-fe0f.png"
      },
      {
        "char": "◀️",
        "name": "black left-pointing triangle arrow backward",
        "file": "25c0-fe0f.png"
      },
      {
        "char": "⏪",
        "name": "black left-pointing double triangle rewind",
        "file": "23ea.png"
      },
      {
        "char": "⏮️",
        "name": "last track button black left pointing double triangle with vertical bar",
        "file": "23ee-fe0f.png"
      },
      {
        "char": "🔼",
        "name": "up-pointing small red triangle arrow up small",
        "file": "1f53c.png"
      },
      {
        "char": "⏫",
        "name": "black up-pointing double triangle arrow double up",
        "file": "23eb.png"
      },
      {
        "char": "🔽",
        "name": "down-pointing small red triangle arrow down small",
        "file": "1f53d.png"
      },
      {
        "char": "⏬",
        "name": "black down-pointing double triangle arrow double down",
        "file": "23ec.png"
      },
      {
        "char": "⏸️",
        "name": "pause button double vertical bar",
        "file": "23f8-fe0f.png"
      },
      {
        "char": "⏹️",
        "name": "stop button black square for stop",
        "file": "23f9-fe0f.png"
      },
      {
        "char": "⏺️",
        "name": "record button black circle for record",
        "file": "23fa-fe0f.png"
      },
      {
        "char": "⏏️",
        "name": "eject button eject",
        "file": "23cf-fe0f.png"
      },
      {
        "char": "🎦",
        "name": "cinema",
        "file": "1f3a6.png"
      },
      {
        "char": "🔅",
        "name": "low brightness symbol low brightness",
        "file": "1f505.png"
      },
      {
        "char": "🔆",
        "name": "high brightness symbol high brightness",
        "file": "1f506.png"
      },
      {
        "char": "📶",
        "name": "antenna with bars signal strength",
        "file": "1f4f6.png"
      },
      {
        "char": "🛜",
        "name": "wireless",
        "file": "1f6dc.png"
      },
      {
        "char": "📳",
        "name": "vibration mode",
        "file": "1f4f3.png"
      },
      {
        "char": "📴",
        "name": "mobile phone off",
        "file": "1f4f4.png"
      },
      {
        "char": "⚧️",
        "name": "transgender symbol",
        "file": "26a7-fe0f.png"
      },
      {
        "char": "✖️",
        "name": "heavy multiplication x",
        "file": "2716-fe0f.png"
      },
      {
        "char": "➕",
        "name": "heavy plus sign",
        "file": "2795.png"
      },
      {
        "char": "➖",
        "name": "heavy minus sign",
        "file": "2796.png"
      },
      {
        "char": "➗",
        "name": "heavy division sign",
        "file": "2797.png"
      },
      {
        "char": "🟰",
        "name": "heavy equals sign",
        "file": "1f7f0.png"
      },
      {
        "char": "♾️",
        "name": "infinity",
        "file": "267e-fe0f.png"
      },
      {
        "char": "‼️",
        "name": "double exclamation mark bangbang",
        "file": "203c-fe0f.png"
      },
      {
        "char": "⁉️",
        "name": "exclamation question mark interrobang",
        "file": "2049-fe0f.png"
      },
      {
        "char": "❓",
        "name": "black question mark ornament question",
        "file": "2753.png"
      },
      {
        "char": "❔",
        "name": "white question mark ornament grey question",
        "file": "2754.png"
      },
      {
        "char": "❕",
        "name": "white exclamation mark ornament grey exclamation",
        "file": "2755.png"
      },
      {
        "char": "❗",
        "name": "heavy exclamation mark symbol exclamation heavy exclamation mark",
        "file": "2757.png"
      },
      {
        "char": "〰️",
        "name": "wavy dash",
        "file": "3030-fe0f.png"
      },
      {
        "char": "💱",
        "name": "currency exchange",
        "file": "1f4b1.png"
      },
      {
        "char": "💲",
        "name": "heavy dollar sign",
        "file": "1f4b2.png"
      },
      {
        "char": "♻️",
        "name": "black universal recycling symbol recycle",
        "file": "267b-fe0f.png"
      },
      {
        "char": "⚜️",
        "name": "fleur-de-lis fleur de lis",
        "file": "269c-fe0f.png"
      },
      {
        "char": "🔱",
        "name": "trident emblem trident",
        "file": "1f531.png"
      },
      {
        "char": "📛",
        "name": "name badge",
        "file": "1f4db.png"
      },
      {
        "char": "🔰",
        "name": "japanese symbol for beginner beginner",
        "file": "1f530.png"
      },
      {
        "char": "⭕",
        "name": "heavy large circle o",
        "file": "2b55.png"
      },
      {
        "char": "✅",
        "name": "white heavy check mark white check mark",
        "file": "2705.png"
      },
      {
        "char": "☑️",
        "name": "ballot box with check",
        "file": "2611-fe0f.png"
      },
      {
        "char": "✔️",
        "name": "heavy check mark",
        "file": "2714-fe0f.png"
      },
      {
        "char": "❌",
        "name": "cross mark x",
        "file": "274c.png"
      },
      {
        "char": "❎",
        "name": "negative squared cross mark",
        "file": "274e.png"
      },
      {
        "char": "➰",
        "name": "curly loop",
        "file": "27b0.png"
      },
      {
        "char": "➿",
        "name": "double curly loop loop",
        "file": "27bf.png"
      },
      {
        "char": "〽️",
        "name": "part alternation mark",
        "file": "303d-fe0f.png"
      },
      {
        "char": "✳️",
        "name": "eight spoked asterisk",
        "file": "2733-fe0f.png"
      },
      {
        "char": "✴️",
        "name": "eight pointed black star",
        "file": "2734-fe0f.png"
      },
      {
        "char": "❇️",
        "name": "sparkle",
        "file": "2747-fe0f.png"
      },
      {
        "char": "©️",
        "name": "copyright sign copyright",
        "file": "00a9-fe0f.png"
      },
      {
        "char": "®️",
        "name": "registered sign registered",
        "file": "00ae-fe0f.png"
      },
      {
        "char": "™️",
        "name": "trade mark sign tm",
        "file": "2122-fe0f.png"
      },
      {
        "char": "🫟",
        "name": "splatter",
        "file": "1fadf.png"
      },
      {
        "char": "#️⃣",
        "name": "hash key hash",
        "file": "0023-fe0f-20e3.png"
      },
      {
        "char": "*️⃣",
        "name": "keycap: * keycap star",
        "file": "002a-fe0f-20e3.png"
      },
      {
        "char": "0️⃣",
        "name": "keycap 0 zero",
        "file": "0030-fe0f-20e3.png"
      },
      {
        "char": "1️⃣",
        "name": "keycap 1 one",
        "file": "0031-fe0f-20e3.png"
      },
      {
        "char": "2️⃣",
        "name": "keycap 2 two",
        "file": "0032-fe0f-20e3.png"
      },
      {
        "char": "3️⃣",
        "name": "keycap 3 three",
        "file": "0033-fe0f-20e3.png"
      },
      {
        "char": "4️⃣",
        "name": "keycap 4 four",
        "file": "0034-fe0f-20e3.png"
      },
      {
        "char": "5️⃣",
        "name": "keycap 5 five",
        "file": "0035-fe0f-20e3.png"
      },
      {
        "char": "6️⃣",
        "name": "keycap 6 six",
        "file": "0036-fe0f-20e3.png"
      },
      {
        "char": "7️⃣",
        "name": "keycap 7 seven",
        "file": "0037-fe0f-20e3.png"
      },
      {
        "char": "8️⃣",
        "name": "keycap 8 eight",
        "file": "0038-fe0f-20e3.png"
      },
      {
        "char": "9️⃣",
        "name": "keycap 9 nine",
        "file": "0039-fe0f-20e3.png"
      },
      {
        "char": "🔟",
        "name": "keycap ten",
        "file": "1f51f.png"
      },
      {
        "char": "🔠",
        "name": "input symbol for latin capital letters capital abcd",
        "file": "1f520.png"
      },
      {
        "char": "🔡",
        "name": "input symbol for latin small letters abcd",
        "file": "1f521.png"
      },
      {
        "char": "🔢",
        "name": "input symbol for numbers 1234",
        "file": "1f522.png"
      },
      {
        "char": "🔣",
        "name": "input symbol for symbols symbols",
        "file": "1f523.png"
      },
      {
        "char": "🔤",
        "name": "input symbol for latin letters abc",
        "file": "1f524.png"
      },
      {
        "char": "🅰️",
        "name": "negative squared latin capital letter a a",
        "file": "1f170-fe0f.png"
      },
      {
        "char": "🆎",
        "name": "negative squared ab ab",
        "file": "1f18e.png"
      },
      {
        "char": "🅱️",
        "name": "negative squared latin capital letter b b",
        "file": "1f171-fe0f.png"
      },
      {
        "char": "🆑",
        "name": "squared cl cl",
        "file": "1f191.png"
      },
      {
        "char": "🆒",
        "name": "squared cool cool",
        "file": "1f192.png"
      },
      {
        "char": "🆓",
        "name": "squared free free",
        "file": "1f193.png"
      },
      {
        "char": "ℹ️",
        "name": "information source",
        "file": "2139-fe0f.png"
      },
      {
        "char": "🆔",
        "name": "squared id id",
        "file": "1f194.png"
      },
      {
        "char": "Ⓜ️",
        "name": "circled latin capital letter m m",
        "file": "24c2-fe0f.png"
      },
      {
        "char": "🆕",
        "name": "squared new new",
        "file": "1f195.png"
      },
      {
        "char": "🆖",
        "name": "squared ng ng",
        "file": "1f196.png"
      },
      {
        "char": "🅾️",
        "name": "negative squared latin capital letter o o2",
        "file": "1f17e-fe0f.png"
      },
      {
        "char": "🆗",
        "name": "squared ok ok",
        "file": "1f197.png"
      },
      {
        "char": "🅿️",
        "name": "negative squared latin capital letter p parking",
        "file": "1f17f-fe0f.png"
      },
      {
        "char": "🆘",
        "name": "squared sos sos",
        "file": "1f198.png"
      },
      {
        "char": "🆙",
        "name": "squared up with exclamation mark up",
        "file": "1f199.png"
      },
      {
        "char": "🆚",
        "name": "squared vs vs",
        "file": "1f19a.png"
      },
      {
        "char": "🈁",
        "name": "squared katakana koko koko",
        "file": "1f201.png"
      },
      {
        "char": "🈂️",
        "name": "squared katakana sa sa",
        "file": "1f202-fe0f.png"
      },
      {
        "char": "🈷️",
        "name": "squared cjk unified ideograph-6708 u6708",
        "file": "1f237-fe0f.png"
      },
      {
        "char": "🈶",
        "name": "squared cjk unified ideograph-6709 u6709",
        "file": "1f236.png"
      },
      {
        "char": "🈯",
        "name": "squared cjk unified ideograph-6307 u6307",
        "file": "1f22f.png"
      },
      {
        "char": "🉐",
        "name": "circled ideograph advantage ideograph advantage",
        "file": "1f250.png"
      },
      {
        "char": "🈹",
        "name": "squared cjk unified ideograph-5272 u5272",
        "file": "1f239.png"
      },
      {
        "char": "🈚",
        "name": "squared cjk unified ideograph-7121 u7121",
        "file": "1f21a.png"
      },
      {
        "char": "🈲",
        "name": "squared cjk unified ideograph-7981 u7981",
        "file": "1f232.png"
      },
      {
        "char": "🉑",
        "name": "circled ideograph accept accept",
        "file": "1f251.png"
      },
      {
        "char": "🈸",
        "name": "squared cjk unified ideograph-7533 u7533",
        "file": "1f238.png"
      },
      {
        "char": "🈴",
        "name": "squared cjk unified ideograph-5408 u5408",
        "file": "1f234.png"
      },
      {
        "char": "🈳",
        "name": "squared cjk unified ideograph-7a7a u7a7a",
        "file": "1f233.png"
      },
      {
        "char": "㊗️",
        "name": "circled ideograph congratulation congratulations",
        "file": "3297-fe0f.png"
      },
      {
        "char": "㊙️",
        "name": "circled ideograph secret secret",
        "file": "3299-fe0f.png"
      },
      {
        "char": "🈺",
        "name": "squared cjk unified ideograph-55b6 u55b6",
        "file": "1f23a.png"
      },
      {
        "char": "🈵",
        "name": "squared cjk unified ideograph-6e80 u6e80",
        "file": "1f235.png"
      },
      {
        "char": "🔴",
        "name": "large red circle red circle",
        "file": "1f534.png"
      },
      {
        "char": "🟠",
        "name": "large orange circle",
        "file": "1f7e0.png"
      },
      {
        "char": "🟡",
        "name": "large yellow circle",
        "file": "1f7e1.png"
      },
      {
        "char": "🟢",
        "name": "large green circle",
        "file": "1f7e2.png"
      },
      {
        "char": "🔵",
        "name": "large blue circle",
        "file": "1f535.png"
      },
      {
        "char": "🟣",
        "name": "large purple circle",
        "file": "1f7e3.png"
      },
      {
        "char": "🟤",
        "name": "large brown circle",
        "file": "1f7e4.png"
      },
      {
        "char": "⚫",
        "name": "medium black circle black circle",
        "file": "26ab.png"
      },
      {
        "char": "⚪",
        "name": "medium white circle white circle",
        "file": "26aa.png"
      },
      {
        "char": "🟥",
        "name": "large red square",
        "file": "1f7e5.png"
      },
      {
        "char": "🟧",
        "name": "large orange square",
        "file": "1f7e7.png"
      },
      {
        "char": "🟨",
        "name": "large yellow square",
        "file": "1f7e8.png"
      },
      {
        "char": "🟩",
        "name": "large green square",
        "file": "1f7e9.png"
      },
      {
        "char": "🟦",
        "name": "large blue square",
        "file": "1f7e6.png"
      },
      {
        "char": "🟪",
        "name": "large purple square",
        "file": "1f7ea.png"
      },
      {
        "char": "🟫",
        "name": "large brown square",
        "file": "1f7eb.png"
      },
      {
        "char": "⬛",
        "name": "black large square",
        "file": "2b1b.png"
      },
      {
        "char": "⬜",
        "name": "white large square",
        "file": "2b1c.png"
      },
      {
        "char": "◼️",
        "name": "black medium square",
        "file": "25fc-fe0f.png"
      },
      {
        "char": "◻️",
        "name": "white medium square",
        "file": "25fb-fe0f.png"
      },
      {
        "char": "◾",
        "name": "black medium small square",
        "file": "25fe.png"
      },
      {
        "char": "◽",
        "name": "white medium small square",
        "file": "25fd.png"
      },
      {
        "char": "▪️",
        "name": "black small square",
        "file": "25aa-fe0f.png"
      },
      {
        "char": "▫️",
        "name": "white small square",
        "file": "25ab-fe0f.png"
      },
      {
        "char": "🔶",
        "name": "large orange diamond",
        "file": "1f536.png"
      },
      {
        "char": "🔷",
        "name": "large blue diamond",
        "file": "1f537.png"
      },
      {
        "char": "🔸",
        "name": "small orange diamond",
        "file": "1f538.png"
      },
      {
        "char": "🔹",
        "name": "small blue diamond",
        "file": "1f539.png"
      },
      {
        "char": "🔺",
        "name": "up-pointing red triangle small red triangle",
        "file": "1f53a.png"
      },
      {
        "char": "🔻",
        "name": "down-pointing red triangle small red triangle down",
        "file": "1f53b.png"
      },
      {
        "char": "💠",
        "name": "diamond shape with a dot inside",
        "file": "1f4a0.png"
      },
      {
        "char": "🔘",
        "name": "radio button",
        "file": "1f518.png"
      },
      {
        "char": "🔳",
        "name": "white square button",
        "file": "1f533.png"
      },
      {
        "char": "🔲",
        "name": "black square button",
        "file": "1f532.png"
      }
    ]
  },
  {
    "id": "flags",
    "label": "Flags",
    "icon": "🇧🇩",
    "items": [
      {
        "char": "🏁",
        "name": "chequered flag checkered flag",
        "file": "1f3c1.png"
      },
      {
        "char": "🚩",
        "name": "triangular flag on post",
        "file": "1f6a9.png"
      },
      {
        "char": "🎌",
        "name": "crossed flags",
        "file": "1f38c.png"
      },
      {
        "char": "🏴",
        "name": "waving black flag",
        "file": "1f3f4.png"
      },
      {
        "char": "🏳️",
        "name": "white flag waving white flag",
        "file": "1f3f3-fe0f.png"
      },
      {
        "char": "🏳️‍🌈",
        "name": "rainbow flag rainbow-flag",
        "file": "1f3f3-fe0f-200d-1f308.png"
      },
      {
        "char": "🏳️‍⚧️",
        "name": "transgender flag",
        "file": "1f3f3-fe0f-200d-26a7-fe0f.png"
      },
      {
        "char": "🏴‍☠️",
        "name": "pirate flag",
        "file": "1f3f4-200d-2620-fe0f.png"
      },
      {
        "char": "🇦🇨",
        "name": "ascension island flag flag-ac",
        "file": "1f1e6-1f1e8.png"
      },
      {
        "char": "🇦🇩",
        "name": "andorra flag flag-ad",
        "file": "1f1e6-1f1e9.png"
      },
      {
        "char": "🇦🇪",
        "name": "united arab emirates flag flag-ae",
        "file": "1f1e6-1f1ea.png"
      },
      {
        "char": "🇦🇫",
        "name": "afghanistan flag flag-af",
        "file": "1f1e6-1f1eb.png"
      },
      {
        "char": "🇦🇬",
        "name": "antigua & barbuda flag flag-ag",
        "file": "1f1e6-1f1ec.png"
      },
      {
        "char": "🇦🇮",
        "name": "anguilla flag flag-ai",
        "file": "1f1e6-1f1ee.png"
      },
      {
        "char": "🇦🇱",
        "name": "albania flag flag-al",
        "file": "1f1e6-1f1f1.png"
      },
      {
        "char": "🇦🇲",
        "name": "armenia flag flag-am",
        "file": "1f1e6-1f1f2.png"
      },
      {
        "char": "🇦🇴",
        "name": "angola flag flag-ao",
        "file": "1f1e6-1f1f4.png"
      },
      {
        "char": "🇦🇶",
        "name": "antarctica flag flag-aq",
        "file": "1f1e6-1f1f6.png"
      },
      {
        "char": "🇦🇷",
        "name": "argentina flag flag-ar",
        "file": "1f1e6-1f1f7.png"
      },
      {
        "char": "🇦🇸",
        "name": "american samoa flag flag-as",
        "file": "1f1e6-1f1f8.png"
      },
      {
        "char": "🇦🇹",
        "name": "austria flag flag-at",
        "file": "1f1e6-1f1f9.png"
      },
      {
        "char": "🇦🇺",
        "name": "australia flag flag-au",
        "file": "1f1e6-1f1fa.png"
      },
      {
        "char": "🇦🇼",
        "name": "aruba flag flag-aw",
        "file": "1f1e6-1f1fc.png"
      },
      {
        "char": "🇦🇽",
        "name": "åland islands flag flag-ax",
        "file": "1f1e6-1f1fd.png"
      },
      {
        "char": "🇦🇿",
        "name": "azerbaijan flag flag-az",
        "file": "1f1e6-1f1ff.png"
      },
      {
        "char": "🇧🇦",
        "name": "bosnia & herzegovina flag flag-ba",
        "file": "1f1e7-1f1e6.png"
      },
      {
        "char": "🇧🇧",
        "name": "barbados flag flag-bb",
        "file": "1f1e7-1f1e7.png"
      },
      {
        "char": "🇧🇩",
        "name": "bangladesh flag flag-bd",
        "file": "1f1e7-1f1e9.png"
      },
      {
        "char": "🇧🇪",
        "name": "belgium flag flag-be",
        "file": "1f1e7-1f1ea.png"
      },
      {
        "char": "🇧🇫",
        "name": "burkina faso flag flag-bf",
        "file": "1f1e7-1f1eb.png"
      },
      {
        "char": "🇧🇬",
        "name": "bulgaria flag flag-bg",
        "file": "1f1e7-1f1ec.png"
      },
      {
        "char": "🇧🇭",
        "name": "bahrain flag flag-bh",
        "file": "1f1e7-1f1ed.png"
      },
      {
        "char": "🇧🇮",
        "name": "burundi flag flag-bi",
        "file": "1f1e7-1f1ee.png"
      },
      {
        "char": "🇧🇯",
        "name": "benin flag flag-bj",
        "file": "1f1e7-1f1ef.png"
      },
      {
        "char": "🇧🇱",
        "name": "st. barthélemy flag flag-bl",
        "file": "1f1e7-1f1f1.png"
      },
      {
        "char": "🇧🇲",
        "name": "bermuda flag flag-bm",
        "file": "1f1e7-1f1f2.png"
      },
      {
        "char": "🇧🇳",
        "name": "brunei flag flag-bn",
        "file": "1f1e7-1f1f3.png"
      },
      {
        "char": "🇧🇴",
        "name": "bolivia flag flag-bo",
        "file": "1f1e7-1f1f4.png"
      },
      {
        "char": "🇧🇶",
        "name": "caribbean netherlands flag flag-bq",
        "file": "1f1e7-1f1f6.png"
      },
      {
        "char": "🇧🇷",
        "name": "brazil flag flag-br",
        "file": "1f1e7-1f1f7.png"
      },
      {
        "char": "🇧🇸",
        "name": "bahamas flag flag-bs",
        "file": "1f1e7-1f1f8.png"
      },
      {
        "char": "🇧🇹",
        "name": "bhutan flag flag-bt",
        "file": "1f1e7-1f1f9.png"
      },
      {
        "char": "🇧🇻",
        "name": "bouvet island flag flag-bv",
        "file": "1f1e7-1f1fb.png"
      },
      {
        "char": "🇧🇼",
        "name": "botswana flag flag-bw",
        "file": "1f1e7-1f1fc.png"
      },
      {
        "char": "🇧🇾",
        "name": "belarus flag flag-by",
        "file": "1f1e7-1f1fe.png"
      },
      {
        "char": "🇧🇿",
        "name": "belize flag flag-bz",
        "file": "1f1e7-1f1ff.png"
      },
      {
        "char": "🇨🇦",
        "name": "canada flag flag-ca",
        "file": "1f1e8-1f1e6.png"
      },
      {
        "char": "🇨🇨",
        "name": "cocos (keeling) islands flag flag-cc",
        "file": "1f1e8-1f1e8.png"
      },
      {
        "char": "🇨🇩",
        "name": "congo - kinshasa flag flag-cd",
        "file": "1f1e8-1f1e9.png"
      },
      {
        "char": "🇨🇫",
        "name": "central african republic flag flag-cf",
        "file": "1f1e8-1f1eb.png"
      },
      {
        "char": "🇨🇬",
        "name": "congo - brazzaville flag flag-cg",
        "file": "1f1e8-1f1ec.png"
      },
      {
        "char": "🇨🇭",
        "name": "switzerland flag flag-ch",
        "file": "1f1e8-1f1ed.png"
      },
      {
        "char": "🇨🇮",
        "name": "côte d’ivoire flag flag-ci",
        "file": "1f1e8-1f1ee.png"
      },
      {
        "char": "🇨🇰",
        "name": "cook islands flag flag-ck",
        "file": "1f1e8-1f1f0.png"
      },
      {
        "char": "🇨🇱",
        "name": "chile flag flag-cl",
        "file": "1f1e8-1f1f1.png"
      },
      {
        "char": "🇨🇲",
        "name": "cameroon flag flag-cm",
        "file": "1f1e8-1f1f2.png"
      },
      {
        "char": "🇨🇳",
        "name": "china flag cn flag-cn",
        "file": "1f1e8-1f1f3.png"
      },
      {
        "char": "🇨🇴",
        "name": "colombia flag flag-co",
        "file": "1f1e8-1f1f4.png"
      },
      {
        "char": "🇨🇵",
        "name": "clipperton island flag flag-cp",
        "file": "1f1e8-1f1f5.png"
      },
      {
        "char": "🇨🇶",
        "name": "sark flag flag-sark",
        "file": "1f1e8-1f1f6.png"
      },
      {
        "char": "🇨🇷",
        "name": "costa rica flag flag-cr",
        "file": "1f1e8-1f1f7.png"
      },
      {
        "char": "🇨🇺",
        "name": "cuba flag flag-cu",
        "file": "1f1e8-1f1fa.png"
      },
      {
        "char": "🇨🇻",
        "name": "cape verde flag flag-cv",
        "file": "1f1e8-1f1fb.png"
      },
      {
        "char": "🇨🇼",
        "name": "curaçao flag flag-cw",
        "file": "1f1e8-1f1fc.png"
      },
      {
        "char": "🇨🇽",
        "name": "christmas island flag flag-cx",
        "file": "1f1e8-1f1fd.png"
      },
      {
        "char": "🇨🇾",
        "name": "cyprus flag flag-cy",
        "file": "1f1e8-1f1fe.png"
      },
      {
        "char": "🇨🇿",
        "name": "czechia flag flag-cz",
        "file": "1f1e8-1f1ff.png"
      },
      {
        "char": "🇩🇪",
        "name": "germany flag de flag-de",
        "file": "1f1e9-1f1ea.png"
      },
      {
        "char": "🇩🇬",
        "name": "diego garcia flag flag-dg",
        "file": "1f1e9-1f1ec.png"
      },
      {
        "char": "🇩🇯",
        "name": "djibouti flag flag-dj",
        "file": "1f1e9-1f1ef.png"
      },
      {
        "char": "🇩🇰",
        "name": "denmark flag flag-dk",
        "file": "1f1e9-1f1f0.png"
      },
      {
        "char": "🇩🇲",
        "name": "dominica flag flag-dm",
        "file": "1f1e9-1f1f2.png"
      },
      {
        "char": "🇩🇴",
        "name": "dominican republic flag flag-do",
        "file": "1f1e9-1f1f4.png"
      },
      {
        "char": "🇩🇿",
        "name": "algeria flag flag-dz",
        "file": "1f1e9-1f1ff.png"
      },
      {
        "char": "🇪🇦",
        "name": "ceuta & melilla flag flag-ea",
        "file": "1f1ea-1f1e6.png"
      },
      {
        "char": "🇪🇨",
        "name": "ecuador flag flag-ec",
        "file": "1f1ea-1f1e8.png"
      },
      {
        "char": "🇪🇪",
        "name": "estonia flag flag-ee",
        "file": "1f1ea-1f1ea.png"
      },
      {
        "char": "🇪🇬",
        "name": "egypt flag flag-eg",
        "file": "1f1ea-1f1ec.png"
      },
      {
        "char": "🇪🇭",
        "name": "western sahara flag flag-eh",
        "file": "1f1ea-1f1ed.png"
      },
      {
        "char": "🇪🇷",
        "name": "eritrea flag flag-er",
        "file": "1f1ea-1f1f7.png"
      },
      {
        "char": "🇪🇸",
        "name": "spain flag es flag-es",
        "file": "1f1ea-1f1f8.png"
      },
      {
        "char": "🇪🇹",
        "name": "ethiopia flag flag-et",
        "file": "1f1ea-1f1f9.png"
      },
      {
        "char": "🇪🇺",
        "name": "european union flag flag-eu",
        "file": "1f1ea-1f1fa.png"
      },
      {
        "char": "🇫🇮",
        "name": "finland flag flag-fi",
        "file": "1f1eb-1f1ee.png"
      },
      {
        "char": "🇫🇯",
        "name": "fiji flag flag-fj",
        "file": "1f1eb-1f1ef.png"
      },
      {
        "char": "🇫🇰",
        "name": "falkland islands flag flag-fk",
        "file": "1f1eb-1f1f0.png"
      },
      {
        "char": "🇫🇲",
        "name": "micronesia flag flag-fm",
        "file": "1f1eb-1f1f2.png"
      },
      {
        "char": "🇫🇴",
        "name": "faroe islands flag flag-fo",
        "file": "1f1eb-1f1f4.png"
      },
      {
        "char": "🇫🇷",
        "name": "france flag fr flag-fr",
        "file": "1f1eb-1f1f7.png"
      },
      {
        "char": "🇬🇦",
        "name": "gabon flag flag-ga",
        "file": "1f1ec-1f1e6.png"
      },
      {
        "char": "🇬🇧",
        "name": "united kingdom flag gb uk flag-gb",
        "file": "1f1ec-1f1e7.png"
      },
      {
        "char": "🇬🇩",
        "name": "grenada flag flag-gd",
        "file": "1f1ec-1f1e9.png"
      },
      {
        "char": "🇬🇪",
        "name": "georgia flag flag-ge",
        "file": "1f1ec-1f1ea.png"
      },
      {
        "char": "🇬🇫",
        "name": "french guiana flag flag-gf",
        "file": "1f1ec-1f1eb.png"
      },
      {
        "char": "🇬🇬",
        "name": "guernsey flag flag-gg",
        "file": "1f1ec-1f1ec.png"
      },
      {
        "char": "🇬🇭",
        "name": "ghana flag flag-gh",
        "file": "1f1ec-1f1ed.png"
      },
      {
        "char": "🇬🇮",
        "name": "gibraltar flag flag-gi",
        "file": "1f1ec-1f1ee.png"
      },
      {
        "char": "🇬🇱",
        "name": "greenland flag flag-gl",
        "file": "1f1ec-1f1f1.png"
      },
      {
        "char": "🇬🇲",
        "name": "gambia flag flag-gm",
        "file": "1f1ec-1f1f2.png"
      },
      {
        "char": "🇬🇳",
        "name": "guinea flag flag-gn",
        "file": "1f1ec-1f1f3.png"
      },
      {
        "char": "🇬🇵",
        "name": "guadeloupe flag flag-gp",
        "file": "1f1ec-1f1f5.png"
      },
      {
        "char": "🇬🇶",
        "name": "equatorial guinea flag flag-gq",
        "file": "1f1ec-1f1f6.png"
      },
      {
        "char": "🇬🇷",
        "name": "greece flag flag-gr",
        "file": "1f1ec-1f1f7.png"
      },
      {
        "char": "🇬🇸",
        "name": "south georgia & south sandwich islands flag flag-gs",
        "file": "1f1ec-1f1f8.png"
      },
      {
        "char": "🇬🇹",
        "name": "guatemala flag flag-gt",
        "file": "1f1ec-1f1f9.png"
      },
      {
        "char": "🇬🇺",
        "name": "guam flag flag-gu",
        "file": "1f1ec-1f1fa.png"
      },
      {
        "char": "🇬🇼",
        "name": "guinea-bissau flag flag-gw",
        "file": "1f1ec-1f1fc.png"
      },
      {
        "char": "🇬🇾",
        "name": "guyana flag flag-gy",
        "file": "1f1ec-1f1fe.png"
      },
      {
        "char": "🇭🇰",
        "name": "hong kong sar china flag flag-hk",
        "file": "1f1ed-1f1f0.png"
      },
      {
        "char": "🇭🇲",
        "name": "heard & mcdonald islands flag flag-hm",
        "file": "1f1ed-1f1f2.png"
      },
      {
        "char": "🇭🇳",
        "name": "honduras flag flag-hn",
        "file": "1f1ed-1f1f3.png"
      },
      {
        "char": "🇭🇷",
        "name": "croatia flag flag-hr",
        "file": "1f1ed-1f1f7.png"
      },
      {
        "char": "🇭🇹",
        "name": "haiti flag flag-ht",
        "file": "1f1ed-1f1f9.png"
      },
      {
        "char": "🇭🇺",
        "name": "hungary flag flag-hu",
        "file": "1f1ed-1f1fa.png"
      },
      {
        "char": "🇮🇨",
        "name": "canary islands flag flag-ic",
        "file": "1f1ee-1f1e8.png"
      },
      {
        "char": "🇮🇩",
        "name": "indonesia flag flag-id",
        "file": "1f1ee-1f1e9.png"
      },
      {
        "char": "🇮🇪",
        "name": "ireland flag flag-ie",
        "file": "1f1ee-1f1ea.png"
      },
      {
        "char": "🇮🇱",
        "name": "israel flag flag-il",
        "file": "1f1ee-1f1f1.png"
      },
      {
        "char": "🇮🇲",
        "name": "isle of man flag flag-im",
        "file": "1f1ee-1f1f2.png"
      },
      {
        "char": "🇮🇳",
        "name": "india flag flag-in",
        "file": "1f1ee-1f1f3.png"
      },
      {
        "char": "🇮🇴",
        "name": "british indian ocean territory flag flag-io",
        "file": "1f1ee-1f1f4.png"
      },
      {
        "char": "🇮🇶",
        "name": "iraq flag flag-iq",
        "file": "1f1ee-1f1f6.png"
      },
      {
        "char": "🇮🇷",
        "name": "iran flag flag-ir",
        "file": "1f1ee-1f1f7.png"
      },
      {
        "char": "🇮🇸",
        "name": "iceland flag flag-is",
        "file": "1f1ee-1f1f8.png"
      },
      {
        "char": "🇮🇹",
        "name": "italy flag it flag-it",
        "file": "1f1ee-1f1f9.png"
      },
      {
        "char": "🇯🇪",
        "name": "jersey flag flag-je",
        "file": "1f1ef-1f1ea.png"
      },
      {
        "char": "🇯🇲",
        "name": "jamaica flag flag-jm",
        "file": "1f1ef-1f1f2.png"
      },
      {
        "char": "🇯🇴",
        "name": "jordan flag flag-jo",
        "file": "1f1ef-1f1f4.png"
      },
      {
        "char": "🇯🇵",
        "name": "japan flag jp flag-jp",
        "file": "1f1ef-1f1f5.png"
      },
      {
        "char": "🇰🇪",
        "name": "kenya flag flag-ke",
        "file": "1f1f0-1f1ea.png"
      },
      {
        "char": "🇰🇬",
        "name": "kyrgyzstan flag flag-kg",
        "file": "1f1f0-1f1ec.png"
      },
      {
        "char": "🇰🇭",
        "name": "cambodia flag flag-kh",
        "file": "1f1f0-1f1ed.png"
      },
      {
        "char": "🇰🇮",
        "name": "kiribati flag flag-ki",
        "file": "1f1f0-1f1ee.png"
      },
      {
        "char": "🇰🇲",
        "name": "comoros flag flag-km",
        "file": "1f1f0-1f1f2.png"
      },
      {
        "char": "🇰🇳",
        "name": "st. kitts & nevis flag flag-kn",
        "file": "1f1f0-1f1f3.png"
      },
      {
        "char": "🇰🇵",
        "name": "north korea flag flag-kp",
        "file": "1f1f0-1f1f5.png"
      },
      {
        "char": "🇰🇷",
        "name": "south korea flag kr flag-kr",
        "file": "1f1f0-1f1f7.png"
      },
      {
        "char": "🇰🇼",
        "name": "kuwait flag flag-kw",
        "file": "1f1f0-1f1fc.png"
      },
      {
        "char": "🇰🇾",
        "name": "cayman islands flag flag-ky",
        "file": "1f1f0-1f1fe.png"
      },
      {
        "char": "🇰🇿",
        "name": "kazakhstan flag flag-kz",
        "file": "1f1f0-1f1ff.png"
      },
      {
        "char": "🇱🇦",
        "name": "laos flag flag-la",
        "file": "1f1f1-1f1e6.png"
      },
      {
        "char": "🇱🇧",
        "name": "lebanon flag flag-lb",
        "file": "1f1f1-1f1e7.png"
      },
      {
        "char": "🇱🇨",
        "name": "st. lucia flag flag-lc",
        "file": "1f1f1-1f1e8.png"
      },
      {
        "char": "🇱🇮",
        "name": "liechtenstein flag flag-li",
        "file": "1f1f1-1f1ee.png"
      },
      {
        "char": "🇱🇰",
        "name": "sri lanka flag flag-lk",
        "file": "1f1f1-1f1f0.png"
      },
      {
        "char": "🇱🇷",
        "name": "liberia flag flag-lr",
        "file": "1f1f1-1f1f7.png"
      },
      {
        "char": "🇱🇸",
        "name": "lesotho flag flag-ls",
        "file": "1f1f1-1f1f8.png"
      },
      {
        "char": "🇱🇹",
        "name": "lithuania flag flag-lt",
        "file": "1f1f1-1f1f9.png"
      },
      {
        "char": "🇱🇺",
        "name": "luxembourg flag flag-lu",
        "file": "1f1f1-1f1fa.png"
      },
      {
        "char": "🇱🇻",
        "name": "latvia flag flag-lv",
        "file": "1f1f1-1f1fb.png"
      },
      {
        "char": "🇱🇾",
        "name": "libya flag flag-ly",
        "file": "1f1f1-1f1fe.png"
      },
      {
        "char": "🇲🇦",
        "name": "morocco flag flag-ma",
        "file": "1f1f2-1f1e6.png"
      },
      {
        "char": "🇲🇨",
        "name": "monaco flag flag-mc",
        "file": "1f1f2-1f1e8.png"
      },
      {
        "char": "🇲🇩",
        "name": "moldova flag flag-md",
        "file": "1f1f2-1f1e9.png"
      },
      {
        "char": "🇲🇪",
        "name": "montenegro flag flag-me",
        "file": "1f1f2-1f1ea.png"
      },
      {
        "char": "🇲🇫",
        "name": "st. martin flag flag-mf",
        "file": "1f1f2-1f1eb.png"
      },
      {
        "char": "🇲🇬",
        "name": "madagascar flag flag-mg",
        "file": "1f1f2-1f1ec.png"
      },
      {
        "char": "🇲🇭",
        "name": "marshall islands flag flag-mh",
        "file": "1f1f2-1f1ed.png"
      },
      {
        "char": "🇲🇰",
        "name": "north macedonia flag flag-mk",
        "file": "1f1f2-1f1f0.png"
      },
      {
        "char": "🇲🇱",
        "name": "mali flag flag-ml",
        "file": "1f1f2-1f1f1.png"
      },
      {
        "char": "🇲🇲",
        "name": "myanmar (burma) flag flag-mm",
        "file": "1f1f2-1f1f2.png"
      },
      {
        "char": "🇲🇳",
        "name": "mongolia flag flag-mn",
        "file": "1f1f2-1f1f3.png"
      },
      {
        "char": "🇲🇴",
        "name": "macao sar china flag flag-mo",
        "file": "1f1f2-1f1f4.png"
      },
      {
        "char": "🇲🇵",
        "name": "northern mariana islands flag flag-mp",
        "file": "1f1f2-1f1f5.png"
      },
      {
        "char": "🇲🇶",
        "name": "martinique flag flag-mq",
        "file": "1f1f2-1f1f6.png"
      },
      {
        "char": "🇲🇷",
        "name": "mauritania flag flag-mr",
        "file": "1f1f2-1f1f7.png"
      },
      {
        "char": "🇲🇸",
        "name": "montserrat flag flag-ms",
        "file": "1f1f2-1f1f8.png"
      },
      {
        "char": "🇲🇹",
        "name": "malta flag flag-mt",
        "file": "1f1f2-1f1f9.png"
      },
      {
        "char": "🇲🇺",
        "name": "mauritius flag flag-mu",
        "file": "1f1f2-1f1fa.png"
      },
      {
        "char": "🇲🇻",
        "name": "maldives flag flag-mv",
        "file": "1f1f2-1f1fb.png"
      },
      {
        "char": "🇲🇼",
        "name": "malawi flag flag-mw",
        "file": "1f1f2-1f1fc.png"
      },
      {
        "char": "🇲🇽",
        "name": "mexico flag flag-mx",
        "file": "1f1f2-1f1fd.png"
      },
      {
        "char": "🇲🇾",
        "name": "malaysia flag flag-my",
        "file": "1f1f2-1f1fe.png"
      },
      {
        "char": "🇲🇿",
        "name": "mozambique flag flag-mz",
        "file": "1f1f2-1f1ff.png"
      },
      {
        "char": "🇳🇦",
        "name": "namibia flag flag-na",
        "file": "1f1f3-1f1e6.png"
      },
      {
        "char": "🇳🇨",
        "name": "new caledonia flag flag-nc",
        "file": "1f1f3-1f1e8.png"
      },
      {
        "char": "🇳🇪",
        "name": "niger flag flag-ne",
        "file": "1f1f3-1f1ea.png"
      },
      {
        "char": "🇳🇫",
        "name": "norfolk island flag flag-nf",
        "file": "1f1f3-1f1eb.png"
      },
      {
        "char": "🇳🇬",
        "name": "nigeria flag flag-ng",
        "file": "1f1f3-1f1ec.png"
      },
      {
        "char": "🇳🇮",
        "name": "nicaragua flag flag-ni",
        "file": "1f1f3-1f1ee.png"
      },
      {
        "char": "🇳🇱",
        "name": "netherlands flag flag-nl",
        "file": "1f1f3-1f1f1.png"
      },
      {
        "char": "🇳🇴",
        "name": "norway flag flag-no",
        "file": "1f1f3-1f1f4.png"
      },
      {
        "char": "🇳🇵",
        "name": "nepal flag flag-np",
        "file": "1f1f3-1f1f5.png"
      },
      {
        "char": "🇳🇷",
        "name": "nauru flag flag-nr",
        "file": "1f1f3-1f1f7.png"
      },
      {
        "char": "🇳🇺",
        "name": "niue flag flag-nu",
        "file": "1f1f3-1f1fa.png"
      },
      {
        "char": "🇳🇿",
        "name": "new zealand flag flag-nz",
        "file": "1f1f3-1f1ff.png"
      },
      {
        "char": "🇴🇲",
        "name": "oman flag flag-om",
        "file": "1f1f4-1f1f2.png"
      },
      {
        "char": "🇵🇦",
        "name": "panama flag flag-pa",
        "file": "1f1f5-1f1e6.png"
      },
      {
        "char": "🇵🇪",
        "name": "peru flag flag-pe",
        "file": "1f1f5-1f1ea.png"
      },
      {
        "char": "🇵🇫",
        "name": "french polynesia flag flag-pf",
        "file": "1f1f5-1f1eb.png"
      },
      {
        "char": "🇵🇬",
        "name": "papua new guinea flag flag-pg",
        "file": "1f1f5-1f1ec.png"
      },
      {
        "char": "🇵🇭",
        "name": "philippines flag flag-ph",
        "file": "1f1f5-1f1ed.png"
      },
      {
        "char": "🇵🇰",
        "name": "pakistan flag flag-pk",
        "file": "1f1f5-1f1f0.png"
      },
      {
        "char": "🇵🇱",
        "name": "poland flag flag-pl",
        "file": "1f1f5-1f1f1.png"
      },
      {
        "char": "🇵🇲",
        "name": "st. pierre & miquelon flag flag-pm",
        "file": "1f1f5-1f1f2.png"
      },
      {
        "char": "🇵🇳",
        "name": "pitcairn islands flag flag-pn",
        "file": "1f1f5-1f1f3.png"
      },
      {
        "char": "🇵🇷",
        "name": "puerto rico flag flag-pr",
        "file": "1f1f5-1f1f7.png"
      },
      {
        "char": "🇵🇸",
        "name": "palestinian territories flag flag-ps",
        "file": "1f1f5-1f1f8.png"
      },
      {
        "char": "🇵🇹",
        "name": "portugal flag flag-pt",
        "file": "1f1f5-1f1f9.png"
      },
      {
        "char": "🇵🇼",
        "name": "palau flag flag-pw",
        "file": "1f1f5-1f1fc.png"
      },
      {
        "char": "🇵🇾",
        "name": "paraguay flag flag-py",
        "file": "1f1f5-1f1fe.png"
      },
      {
        "char": "🇶🇦",
        "name": "qatar flag flag-qa",
        "file": "1f1f6-1f1e6.png"
      },
      {
        "char": "🇷🇪",
        "name": "réunion flag flag-re",
        "file": "1f1f7-1f1ea.png"
      },
      {
        "char": "🇷🇴",
        "name": "romania flag flag-ro",
        "file": "1f1f7-1f1f4.png"
      },
      {
        "char": "🇷🇸",
        "name": "serbia flag flag-rs",
        "file": "1f1f7-1f1f8.png"
      },
      {
        "char": "🇷🇺",
        "name": "russia flag ru flag-ru",
        "file": "1f1f7-1f1fa.png"
      },
      {
        "char": "🇷🇼",
        "name": "rwanda flag flag-rw",
        "file": "1f1f7-1f1fc.png"
      },
      {
        "char": "🇸🇦",
        "name": "saudi arabia flag flag-sa",
        "file": "1f1f8-1f1e6.png"
      },
      {
        "char": "🇸🇧",
        "name": "solomon islands flag flag-sb",
        "file": "1f1f8-1f1e7.png"
      },
      {
        "char": "🇸🇨",
        "name": "seychelles flag flag-sc",
        "file": "1f1f8-1f1e8.png"
      },
      {
        "char": "🇸🇩",
        "name": "sudan flag flag-sd",
        "file": "1f1f8-1f1e9.png"
      },
      {
        "char": "🇸🇪",
        "name": "sweden flag flag-se",
        "file": "1f1f8-1f1ea.png"
      },
      {
        "char": "🇸🇬",
        "name": "singapore flag flag-sg",
        "file": "1f1f8-1f1ec.png"
      },
      {
        "char": "🇸🇭",
        "name": "st. helena flag flag-sh",
        "file": "1f1f8-1f1ed.png"
      },
      {
        "char": "🇸🇮",
        "name": "slovenia flag flag-si",
        "file": "1f1f8-1f1ee.png"
      },
      {
        "char": "🇸🇯",
        "name": "svalbard & jan mayen flag flag-sj",
        "file": "1f1f8-1f1ef.png"
      },
      {
        "char": "🇸🇰",
        "name": "slovakia flag flag-sk",
        "file": "1f1f8-1f1f0.png"
      },
      {
        "char": "🇸🇱",
        "name": "sierra leone flag flag-sl",
        "file": "1f1f8-1f1f1.png"
      },
      {
        "char": "🇸🇲",
        "name": "san marino flag flag-sm",
        "file": "1f1f8-1f1f2.png"
      },
      {
        "char": "🇸🇳",
        "name": "senegal flag flag-sn",
        "file": "1f1f8-1f1f3.png"
      },
      {
        "char": "🇸🇴",
        "name": "somalia flag flag-so",
        "file": "1f1f8-1f1f4.png"
      },
      {
        "char": "🇸🇷",
        "name": "suriname flag flag-sr",
        "file": "1f1f8-1f1f7.png"
      },
      {
        "char": "🇸🇸",
        "name": "south sudan flag flag-ss",
        "file": "1f1f8-1f1f8.png"
      },
      {
        "char": "🇸🇹",
        "name": "são tomé & príncipe flag flag-st",
        "file": "1f1f8-1f1f9.png"
      },
      {
        "char": "🇸🇻",
        "name": "el salvador flag flag-sv",
        "file": "1f1f8-1f1fb.png"
      },
      {
        "char": "🇸🇽",
        "name": "sint maarten flag flag-sx",
        "file": "1f1f8-1f1fd.png"
      },
      {
        "char": "🇸🇾",
        "name": "syria flag flag-sy",
        "file": "1f1f8-1f1fe.png"
      },
      {
        "char": "🇸🇿",
        "name": "eswatini flag flag-sz",
        "file": "1f1f8-1f1ff.png"
      },
      {
        "char": "🇹🇦",
        "name": "tristan da cunha flag flag-ta",
        "file": "1f1f9-1f1e6.png"
      },
      {
        "char": "🇹🇨",
        "name": "turks & caicos islands flag flag-tc",
        "file": "1f1f9-1f1e8.png"
      },
      {
        "char": "🇹🇩",
        "name": "chad flag flag-td",
        "file": "1f1f9-1f1e9.png"
      },
      {
        "char": "🇹🇫",
        "name": "french southern territories flag flag-tf",
        "file": "1f1f9-1f1eb.png"
      },
      {
        "char": "🇹🇬",
        "name": "togo flag flag-tg",
        "file": "1f1f9-1f1ec.png"
      },
      {
        "char": "🇹🇭",
        "name": "thailand flag flag-th",
        "file": "1f1f9-1f1ed.png"
      },
      {
        "char": "🇹🇯",
        "name": "tajikistan flag flag-tj",
        "file": "1f1f9-1f1ef.png"
      },
      {
        "char": "🇹🇰",
        "name": "tokelau flag flag-tk",
        "file": "1f1f9-1f1f0.png"
      },
      {
        "char": "🇹🇱",
        "name": "timor-leste flag flag-tl",
        "file": "1f1f9-1f1f1.png"
      },
      {
        "char": "🇹🇲",
        "name": "turkmenistan flag flag-tm",
        "file": "1f1f9-1f1f2.png"
      },
      {
        "char": "🇹🇳",
        "name": "tunisia flag flag-tn",
        "file": "1f1f9-1f1f3.png"
      },
      {
        "char": "🇹🇴",
        "name": "tonga flag flag-to",
        "file": "1f1f9-1f1f4.png"
      },
      {
        "char": "🇹🇷",
        "name": "türkiye flag flag-tr",
        "file": "1f1f9-1f1f7.png"
      },
      {
        "char": "🇹🇹",
        "name": "trinidad & tobago flag flag-tt",
        "file": "1f1f9-1f1f9.png"
      },
      {
        "char": "🇹🇻",
        "name": "tuvalu flag flag-tv",
        "file": "1f1f9-1f1fb.png"
      },
      {
        "char": "🇹🇼",
        "name": "taiwan flag flag-tw",
        "file": "1f1f9-1f1fc.png"
      },
      {
        "char": "🇹🇿",
        "name": "tanzania flag flag-tz",
        "file": "1f1f9-1f1ff.png"
      },
      {
        "char": "🇺🇦",
        "name": "ukraine flag flag-ua",
        "file": "1f1fa-1f1e6.png"
      },
      {
        "char": "🇺🇬",
        "name": "uganda flag flag-ug",
        "file": "1f1fa-1f1ec.png"
      },
      {
        "char": "🇺🇲",
        "name": "u.s. outlying islands flag flag-um",
        "file": "1f1fa-1f1f2.png"
      },
      {
        "char": "🇺🇳",
        "name": "united nations flag flag-un",
        "file": "1f1fa-1f1f3.png"
      },
      {
        "char": "🇺🇸",
        "name": "united states flag us flag-us",
        "file": "1f1fa-1f1f8.png"
      },
      {
        "char": "🇺🇾",
        "name": "uruguay flag flag-uy",
        "file": "1f1fa-1f1fe.png"
      },
      {
        "char": "🇺🇿",
        "name": "uzbekistan flag flag-uz",
        "file": "1f1fa-1f1ff.png"
      },
      {
        "char": "🇻🇦",
        "name": "vatican city flag flag-va",
        "file": "1f1fb-1f1e6.png"
      },
      {
        "char": "🇻🇨",
        "name": "st. vincent & grenadines flag flag-vc",
        "file": "1f1fb-1f1e8.png"
      },
      {
        "char": "🇻🇪",
        "name": "venezuela flag flag-ve",
        "file": "1f1fb-1f1ea.png"
      },
      {
        "char": "🇻🇬",
        "name": "british virgin islands flag flag-vg",
        "file": "1f1fb-1f1ec.png"
      },
      {
        "char": "🇻🇮",
        "name": "u.s. virgin islands flag flag-vi",
        "file": "1f1fb-1f1ee.png"
      },
      {
        "char": "🇻🇳",
        "name": "vietnam flag flag-vn",
        "file": "1f1fb-1f1f3.png"
      },
      {
        "char": "🇻🇺",
        "name": "vanuatu flag flag-vu",
        "file": "1f1fb-1f1fa.png"
      },
      {
        "char": "🇼🇫",
        "name": "wallis & futuna flag flag-wf",
        "file": "1f1fc-1f1eb.png"
      },
      {
        "char": "🇼🇸",
        "name": "samoa flag flag-ws",
        "file": "1f1fc-1f1f8.png"
      },
      {
        "char": "🇽🇰",
        "name": "kosovo flag flag-xk",
        "file": "1f1fd-1f1f0.png"
      },
      {
        "char": "🇾🇪",
        "name": "yemen flag flag-ye",
        "file": "1f1fe-1f1ea.png"
      },
      {
        "char": "🇾🇹",
        "name": "mayotte flag flag-yt",
        "file": "1f1fe-1f1f9.png"
      },
      {
        "char": "🇿🇦",
        "name": "south africa flag flag-za",
        "file": "1f1ff-1f1e6.png"
      },
      {
        "char": "🇿🇲",
        "name": "zambia flag flag-zm",
        "file": "1f1ff-1f1f2.png"
      },
      {
        "char": "🇿🇼",
        "name": "zimbabwe flag flag-zw",
        "file": "1f1ff-1f1fc.png"
      },
      {
        "char": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
        "name": "england flag flag-england",
        "file": "1f3f4-e0067-e0062-e0065-e006e-e0067-e007f.png"
      },
      {
        "char": "🏴󠁧󠁢󠁳󠁣󠁴󠁿",
        "name": "scotland flag flag-scotland",
        "file": "1f3f4-e0067-e0062-e0073-e0063-e0074-e007f.png"
      },
      {
        "char": "🏴󠁧󠁢󠁷󠁬󠁳󠁿",
        "name": "wales flag flag-wales",
        "file": "1f3f4-e0067-e0062-e0077-e006c-e0073-e007f.png"
      }
    ]
  }
];

const EMOJI_CHAR_TO_FILE = new Map<string, string>();
const EMOJI_NO_VS16_TO_FILE = new Map<string, string>();

for (const cat of IOS_EMOJI_CATEGORIES) {
  for (const item of cat.items) {
    EMOJI_CHAR_TO_FILE.set(item.char, item.file);
    const stripped = item.char.replace(/\uFE0F/g, '');
    if (!EMOJI_NO_VS16_TO_FILE.has(stripped)) {
      EMOJI_NO_VS16_TO_FILE.set(stripped, item.file);
    }
  }
}

export function getAppleEmojiUrl(char: string): string | null {
  if (!char) return null;
  const direct = EMOJI_CHAR_TO_FILE.get(char);
  if (direct) return `/apple-emojis/${direct}`;
  const noVs16 = char.replace(/\uFE0F/g, '');
  const alt = EMOJI_NO_VS16_TO_FILE.get(noVs16);
  if (alt) return `/apple-emojis/${alt}`;
  // Strip Fitzpatrick skin-tone modifiers (U+1F3FB..U+1F3FF) cleanly to base Apple artwork
  const noSkin = noVs16.replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '');
  if (noSkin !== noVs16) {
    const baseFile = EMOJI_CHAR_TO_FILE.get(noSkin) || EMOJI_NO_VS16_TO_FILE.get(noSkin);
    if (baseFile) return `/apple-emojis/${baseFile}`;
  }
  return null;
}

export type EmojiTextToken =
  | { type: 'text'; value: string }
  | { type: 'emoji'; value: string; url: string };

const graphemeSegmenter =
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;

export function tokenizeAppleEmojiText(text: string): EmojiTextToken[] {
  if (!text) return [];
  const tokens: EmojiTextToken[] = [];
  let textBuffer = '';

  const segments: Iterable<string> = graphemeSegmenter
    ? (function* () {
        for (const s of graphemeSegmenter.segment(text)) {
          yield s.segment;
        }
      })()
    : Array.from(text);

  for (const seg of segments) {
    const url = getAppleEmojiUrl(seg);
    if (url) {
      if (textBuffer) {
        tokens.push({ type: 'text', value: textBuffer });
        textBuffer = '';
      }
      tokens.push({ type: 'emoji', value: seg, url });
    } else {
      textBuffer += seg;
    }
  }

  if (textBuffer) {
    tokens.push({ type: 'text', value: textBuffer });
  }
  return tokens;
}

export function getPureEmojiCount(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const tokens = tokenizeAppleEmojiText(trimmed);
  let emojiCount = 0;
  for (const t of tokens) {
    if (t.type === 'emoji') {
      emojiCount++;
    } else if (t.value.trim().length > 0) {
      return 0;
    }
  }
  return emojiCount;
}

const RECENT_STORAGE_KEY = 'misc_ios_recent_emojis_v1';
const DEFAULT_RECENTS = ['❤️', '😂', '😍', '🔥', '👍', '😭', '🙏', '✨', '🥰', '🎉', '💀', '💯'];

export function getRecentEmojis(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_STORAGE_KEY);
    if (!raw) return DEFAULT_RECENTS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.filter((x): x is string => typeof x === 'string').slice(0, 24);
    }
  } catch {
    // Ignore storage read issues
  }
  return DEFAULT_RECENTS;
}

export function saveRecentEmoji(char: string): string[] {
  const current = getRecentEmojis();
  const next = [char, ...current.filter((c) => c !== char)].slice(0, 24);
  try {
    localStorage.setItem(RECENT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota issues
  }
  return next;
}
