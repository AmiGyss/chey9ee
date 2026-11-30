export const commonCommands = [
  { cmd: 'swap', desc: '和另一个tee互换位置和状态', note: '钩子强度不互换', copyText: '/swap' },
  { cmd: 'map', desc: '投票换地图', note: '', copyText: '/map' },
  { cmd: 'points', desc: '查询玩家分数', note: '', copyText: '/points' },
  { cmd: 'rank', desc: '查询玩家排名', note: '', copyText: '/rank' },
  { cmd: 'teamrank', desc: '查询队伍排名', note: '', copyText: '/teamrank' },
  { cmd: 'w', desc: '私聊玩家', note: '', copyText: '/w' },
  { cmd: 'ninjajetpack', desc: '忍者状态喷气背包', note: '', copyText: '/ninjajetpack' },
  { cmd: 'spec', desc: '无体积观战', note: '结束观战会重置钩子强度', copyText: '/spec' },
  { cmd: 'timeout', desc: '设置超时保护', note: '', copyText: '/timeout' },
  { cmd: 'top', desc: '查询全球排名和区域排名', note: '', copyText: '/top' },
]

export const teamCommands = [
  { cmd: 'team', desc: '加入队伍', note: '队伍数字随服务器改变，为0时退出队伍', copyText: '/team' },
  { cmd: 'team0mode', desc: '使队伍像在队伍0时一样', note: '', copyText: '/team0mode' },
  { cmd: 'lock', desc: '锁队伍', note: '队外玩家无法新加入', copyText: '/lock' },
  { cmd: 'invite', desc: '邀请玩家进入已锁队伍', note: '', copyText: '/invite' },
  { cmd: 'practice', desc: '练习模式', note: '', copyText: '/practice' },
  { cmd: 'save', desc: '存档', note: '保留队伍进度且所有人返回起点', copyText: '/save' },
  { cmd: 'load', desc: '读档', note: '', copyText: '/load' },
]

export const practiceCommands = [
  { cmd: 'unsolo', desc: '退出单人模', note: '', copyText: '/unsolo' },
  { cmd: 'r', desc: '返回上一个安全位置', note: '', copyText: '/r' },
  { cmd: 'tp', desc: '传送至屏幕中心位置', note: '', copyText: '/tp' },
  { cmd: 'tc', desc: '传送至准心位置', note: '', copyText: '/tc' },
  { cmd: 'lasttp', desc: '传送回上一次传送位置', note: '', copyText: '/lasttp' },
  { cmd: 'endless', desc: '开启无限钩模式', note: '', copyText: '/endless' },
  { cmd: 'infjump', desc: '开启无限跳模式', note: '', copyText: '/infjump' },
  { cmd: 'jetpack', desc: '开启喷气背包模式', note: '', copyText: '/jetpack' },
  { cmd: 'shotgun', desc: '给予霰弹枪', note: '', copyText: '/shotgun' },
  { cmd: 'grenade', desc: '给予榴弹炮', note: '', copyText: '/grenade' },
  { cmd: 'laser', desc: '给予激光枪', note: '', copyText: '/laser' },
  { cmd: 'ninja', desc: '开启忍者模式', note: '', copyText: '/ninja' },
  { cmd: 'weapons', desc: '给予所有武器', note: '', copyText: '/weapons' },
  { cmd: 'invincible', desc: '开启无敌模式', note: '', copyText: '/invincible' },
]
