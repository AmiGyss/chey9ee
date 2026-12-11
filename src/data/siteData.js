import juziImg from '../assets/材质/皮肤/Juzi.png'
import juziNinjaImg from '../assets/材质/皮肤/Juzi_x_ninja.png'
import mangguoImg from '../assets/材质/皮肤/Mangguo.png'
import qiezImg from '../assets/材质/皮肤/Qiez.png'
import qiezi53Img from '../assets/材质/皮肤/Qiezi5.3.png'
import qieziGlowImg from '../assets/材质/皮肤/Qiezi_glow.png'
import qieziNinjaImg from '../assets/材质/皮肤/Qiezi_x_ninja.png'
import taoziImg from '../assets/材质/皮肤/Taozi.png'
import yiupPigImg from '../assets/材质/皮肤/yiup_pig.png'
import yiupig2Img from '../assets/材质/皮肤/yiupig2.png'
import focus4kImg from '../assets/材质/武器/Focus+.4K.png'
import fishgameKinmnImg from '../assets/材质/武器/fishgame_kinmn.png'
import coloarImg from '../assets/材质/表情/coloar.png'
import guiCursorImg from '../assets/材质/光标/gui_cursor.png'
import purpleImg from '../assets/材质/光标/purple.png'
import trianglecursorImg from '../assets/材质/光标/trianglecursor.png'
import homemadeArrowImg from '../assets/材质/箭头/自制.png'
import arrow4Img from '../assets/材质/箭头/箭头4.png'
import bluePinkStarsPreviewImg from '../assets/材质/背景/蓝粉星星预览.png'
import harmonyHudImg from '../assets/材质/其它/Harmony-hud-08.png'
import gazeExtrasImg from '../assets/材质/其它/Gaze-extras-04.png'
import heartOtherImg from '../assets/材质/其它/爱心.png'
import strongWeakImg from '../assets/材质/其它/strong_weak.png'
import hudImg from '../assets/材质/其它/hud.png'
import flash3Img from '../assets/材质/其它/闪3.png'
import starOtherImg from '../assets/材质/其它/星.png'
import { copywritingData } from './copywritingData'
import { commonCommands, teamCommands, practiceCommands } from './tableData'
import { keyboardKeys, mouseKeys } from './keyboardData'

const skinItems = {
  皮肤: [
    { label: 'Juzi', img: juziImg, file: '/downloads/材质/皮肤/Juzi.png' },
    { label: 'Juzi_x_ninja', img: juziNinjaImg, file: '/downloads/材质/皮肤/Juzi_x_ninja.png' },
    { label: 'Mangguo', img: mangguoImg, file: '/downloads/材质/皮肤/Mangguo.png' },
    { label: 'Qiez', img: qiezImg, file: '/downloads/材质/皮肤/Qiez.png' },
    { label: 'Qiezi5.3', img: qiezi53Img, file: '/downloads/材质/皮肤/Qiezi5.3.png' },
    { label: 'Qiezi_glow', img: qieziGlowImg, file: '/downloads/材质/皮肤/Qiezi_glow.png' },
    { label: 'Qiezi_x_ninja', img: qieziNinjaImg, file: '/downloads/材质/皮肤/Qiezi_x_ninja.png' },
    { label: 'Taozi', img: taoziImg, file: '/downloads/材质/皮肤/Taozi.png' },
    { label: 'yiup_pig', img: yiupPigImg, file: '/downloads/材质/皮肤/yiup_pig.png' },
    { label: 'yiupig2', img: yiupig2Img, file: '/downloads/材质/皮肤/yiupig2.png' },
  ],
  武器: [
    { label: 'Focus+.4K', img: focus4kImg, file: '/downloads/材质/武器/Focus+.4K.png' },
    { label: 'fishgame_kinmn', img: fishgameKinmnImg, file: '/downloads/材质/武器/fishgame_kinmn.png' },
  ],
  表情: [
    { label: 'coloar', img: coloarImg, file: '/downloads/材质/表情/coloar.png' },
  ],
  光标: [
    { label: 'gui_cursor', img: guiCursorImg, file: '/downloads/材质/光标/gui_cursor.png' },
    { label: 'purple', img: purpleImg, file: '/downloads/材质/光标/purple.png' },
    { label: 'trianglecursor', img: trianglecursorImg, file: '/downloads/材质/光标/trianglecursor.png' },
  ],
  箭头: [
    { label: '自制', img: homemadeArrowImg, file: '/downloads/材质/箭头/自制.png' },
    { label: '箭头4', img: arrow4Img, file: '/downloads/材质/箭头/箭头4.png' },
  ],
  背景: [
    { label: '蓝粉星星', img: bluePinkStarsPreviewImg, file: '/downloads/材质/背景/蓝粉星星.map' },
  ],
  其它: [
    { label: 'Harmony-hud-08', img: harmonyHudImg, file: '/downloads/材质/其它/Harmony-hud-08.png' },
    { label: 'Gaze-extras-04', img: gazeExtrasImg, file: '/downloads/材质/其它/Gaze-extras-04.png' },
    { label: '爱心', img: heartOtherImg, file: '/downloads/材质/其它/爱心.png' },
    { label: 'strong_weak', img: strongWeakImg, file: '/downloads/材质/其它/strong_weak.png' },
    { label: 'hud', img: hudImg, file: '/downloads/材质/其它/hud.png' },
    { label: '闪3', img: flash3Img, file: '/downloads/材质/其它/闪3.png' },
    { label: '星', img: starOtherImg, file: '/downloads/材质/其它/星.png' },
  ],
}

const CONSOLE_CODE = [
  { label: '社区皮肤下载', code: 'cl_download_community_skins 1; cl_skin_community_download_url "https://skins.ddstats.tw/"' },
]

const CHATBOX_ITEMS = [
  { label: '聊天', code: '按下 T 键打开聊天框', group: '基本操作' },
  { label: '队伍', code: '按下 U 键打开队伍聊天', group: '基本操作' },
  { label: '全局', code: '按下 Y 键打开全局聊天', group: '基本操作' },
  { label: '私聊', code: '按下 F 键打开私聊', group: '高级功能' },
  { label: '好友', code: '按下 O 键打开好友列表', group: '高级功能' },
  { label: '设置', code: '按下 ESC 键打开设置', group: '高级功能' },
]

const EMOTE_CODES = [
  { zh: '哀哉', en: 'oop', code: 0 },
  { zh: '爆筋', en: 'sushi', code: 8 },
  { zh: '感叹', en: 'exclamation', code: 1 },
  { zh: '炸毛', en: 'splattee', code: 9 },
  { zh: '爱心', en: 'hearts', code: 2 },
  { zh: '魔鬼', en: 'deviltee', code: 10 },
  { zh: '汗滴', en: 'drop', code: 3 },
  { zh: '恶言', en: 'zomg', code: 11 },
  { zh: '缄默', en: 'dotdot', code: 4 },
  { zh: '困觉', en: 'zzz', code: 12 },
  { zh: '闻歌', en: 'music', code: 5 },
  { zh: '惊疑', en: 'wtf', code: 13 },
  { zh: '抱歉', en: 'sorry', code: 6 },
  { zh: '笑眼', en: 'eyes', code: 14 },
  { zh: '懵鬼', en: 'ghost', code: 7 },
  { zh: '问号', en: 'question', code: 15 },
]

const navGroups = [
  {
    title: 'DDNet',
    defaultExpanded: true,
    items: [
      {
        label: '皮肤材质',
        defaultTab: '皮肤',
        layoutType: 'skin-cards',
        tabs: [
          { label: '皮肤', items: skinItems.皮肤 },
          { label: '武器', items: skinItems.武器 },
          { label: '表情', items: skinItems.表情 },
          { label: '光标', items: skinItems.光标 },
          { label: '箭头', items: skinItems.箭头 },
          { label: '背景', items: skinItems.背景 },
          { label: '其它', items: skinItems.其它 },
        ],
      },
      {
        label: '绑键命令',
        defaultTab: '控制台',
        layoutType: 'bind',
        tabs: [
          { label: '控制台', renderType: 'bind-console', items: CONSOLE_CODE },
          { label: '聊天框', renderType: 'bind-chatbox', items: CHATBOX_ITEMS },
        ],
      },
      {
        label: '复制文案',
        defaultTab: '经典',
        layoutType: 'copywriting',
        tabs: [
          { label: '经典', items: copywritingData.经典 },
          { label: '求救', items: copywritingData.求救 },
          { label: '夸赞', items: copywritingData.夸赞 },
          { label: '负面', items: copywritingData.负面 },
          { label: '嘴硬', items: copywritingData.嘴硬 },
          { label: '乱回', items: copywritingData.乱回 },
          { label: '恶心', items: copywritingData.恶心 },
          { label: '引用', renderType: 'copy-subgroup', items: copywritingData.引用 },
        ],
      },
    ],
  },
  {
    title: 'Minecraft',
    defaultExpanded: false,
    items: [
      {
        label: '实用工具',
        defaultTab: null,
        layoutType: 'cards',
        tabs: [],
      },
    ],
  },
  {
    title: '社交',
    defaultExpanded: true,
    items: [
      {
        label: '交流建议',
        defaultTab: null,
        layoutType: 'guestbook',
        tabs: [],
      },
      {
        label: '也可以这里找我:D',
        defaultTab: null,
        layoutType: 'cards',
        tabs: [],
      },
    ],
  },
]

export {
  navGroups,
  copywritingData,
  commonCommands,
  teamCommands,
  practiceCommands,
  keyboardKeys,
  mouseKeys,
  EMOTE_CODES,
}

export default {
  navGroups,
  copywritingData,
  commonCommands,
  teamCommands,
  practiceCommands,
  keyboardKeys,
  mouseKeys,
  EMOTE_CODES,
}
