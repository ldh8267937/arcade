/* 本地游戏厅数据：机型分类 + 游戏目录 */
window.ARCADE_DATA = {
    categories: [
        { key: 'gba', name: 'GBA', icon: './icons/gba.png' },
        { key: 'nds', name: 'NDS', icon: './icons/nds.png' },
        { key: 'arcade', name: '街机', icon: './icons/arcade.png' },
        { key: 'fc', name: 'FC', icon: './icons/fc.png' },
        { key: 'sfc', name: 'SFC', icon: './icons/sfc.png' },
        { key: 'capcom', name: 'CAPCOM', icon: './icons/capcom.png' },
        { key: 'neogeo', name: 'Neo Geo', icon: './icons/neogeo.png' },
        { key: 'pgm', name: 'PGM', icon: './icons/pgm.png' }
    ],
    games: [
        {
            id: 'ariaofsorrow',
            hidden: true,
            name: '恶魔城：晓月圆舞曲',
            category: 'gba',
            core: 'gba',
            rom: './roms/ariaofsorrow.gba',
            cover: './covers/ariaofsorrow.png',
            tag: '动作 / 探索'
        },
        {
            id: 'ariaofsorrowjp',
            name: '恶魔城：晓月圆舞曲（日版）',
            category: 'gba',
            core: 'gba',
            rom: './roms/ariaofsorrow-jp.gba',
            cover: './covers/ariaofsorrow-jp.png',
            tag: '动作 / 探索 / 日版'
        },
        {
            id: 'harmonyofdissonance',
            name: '恶魔城：白夜协奏曲',
            category: 'gba',
            core: 'gba',
            rom: './roms/harmonyofdissonance-jp.gba',
            cover: './covers/harmonyofdissonance.png',
            tag: '动作 / 探索 / 汉化版'
        },
        {
            id: 'yyhfinal',
            name: '幽游白书Final 魔界最强列传',
            category: 'sfc',
            core: 'snes',
            rom: './roms/yyhfinal.zip',
            cover: './covers/yyhfinal.webp',
            tag: '格斗 / 中文版'
        },
        {
            id: 'fe3chs',
            name: '火焰之纹章3 - 纹章之谜（简体中文）',
            category: 'sfc',
            core: 'snes',
            rom: './roms/fe3-chs.sfc',
            cover: './covers/fe3-chs.webp',
            tag: '战棋 / 角色扮演 / 中文版'
        },
        {
            id: 'fe4chs',
            name: '火焰之纹章4 - 圣战之系谱（简体中文）',
            category: 'sfc',
            core: 'snes',
            rom: './roms/fe4-chs.sfc',
            cover: './covers/fe4-chs.webp',
            tag: '战棋 / 角色扮演 / 中文版'
        },
        {
            id: 'fe5chs',
            name: '火焰之纹章5 - 多拉基亚776（简体中文）',
            category: 'sfc',
            core: 'snes',
            rom: './roms/fe5-chs.sfc',
            cover: './covers/fe5-chs.webp',
            tag: '战棋 / 角色扮演 / 中文版'
        },
        {
            id: 'mm2chs',
            name: '重装机兵2（简体中文）',
            category: 'sfc',
            core: 'snes',
            rom: './roms/mm2-chs.sfc',
            cover: './covers/mm2-chs.webp',
            tag: '角色扮演 / 战车 / 中文版'
        },
        {
            id: 'mmrchs',
            name: '重装机兵R（简体中文）',
            category: 'sfc',
            core: 'snes',
            rom: './roms/mmr-chs.sfc',
            cover: './covers/mmr-chs.webp',
            tag: '角色扮演 / 战车 / 中文版'
        },
        {
            id: 'nbbatman',
            name: '忍者棒球',
            category: 'arcade',
            core: 'arcade',
            rom: './roms/nbbatman.zip',
            cover: './covers/nbbatman.webp',
            tag: '动作 / 多人合作'
        },
        {
            id: 'oldsplus',
            name: '西游释厄传 - 群魔乱舞',
            category: 'pgm',
            core: 'arcade',
            rom: './roms/oldsplus.zip',
            bios: './roms/pgm.zip',
            cover: './covers/oldsplus.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'kovytzy',
            name: '三国战纪 - 一统中原',
            category: 'pgm',
            core: 'arcade',
            rom: './roms/kovytzy.zip',
            bios: './roms/pgm.zip',
            cover: './covers/kovytzy.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'kovsh',
            name: '三国战纪 - 风云再起',
            category: 'pgm',
            core: 'arcade',
            rom: './roms/kovsh.zip',
            bios: './roms/pgm.zip',
            cover: './covers/kovsh.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'kov2p',
            name: '三国战纪 2 - 群雄争霸',
            category: 'pgm',
            core: 'arcade',
            rom: './roms/kov2p.zip',
            bios: './roms/pgm.zip',
            cover: './covers/kov2p.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'gunsmoke',
            name: '荒野大镖客',
            category: 'fc',
            core: 'nes',
            rom: './roms/Gunsmoke.zip',
            cover: './covers/gunsmoke.webp',
            tag: '射击 / 西部'
        },
        {
            id: 'kiddracula',
            name: '恶魔城外传 - 王子传奇',
            category: 'fc',
            core: 'nes',
            rom: './roms/kid-dracula-cn.nes',
            cover: './covers/kiddracula.webp',
            tag: '动作 / 平台 / 恶魔城系列'
        },
        {
            id: 'bubblebobble2',
            name: '泡泡龙2',
            category: 'fc',
            core: 'nes',
            rom: './roms/bubblebobble2.nes',
            cover: './covers/bubblebobble2.webp',
            tag: '益智 / 休闲'
        },
        {
            id: 'salamander',
            name: '沙罗曼蛇（无敌版）',
            category: 'fc',
            core: 'nes',
            rom: './roms/salamander.nes',
            cover: './covers/salamander.webp',
            tag: '射击 / 无敌版'
        },
        {
            id: 'kof97',
            hidden: true,
            name: '拳皇97',
            category: 'fc',
            core: 'nes',
            rom: './roms/kof97.nes',
            cover: './covers/kof97.webp',
            tag: '格斗 / 移植版'
        },
        {
            id: 'ikari1',
            hidden: true,
            name: '怒1',
            category: 'fc',
            core: 'nes',
            rom: './roms/ikari1.nes',
            cover: './covers/ikari1.webp',
            tag: '射击 / 经典'
        },
        {
            id: 'ikari2',
            hidden: true,
            name: '怒2：胜利之路',
            category: 'fc',
            core: 'nes',
            rom: './roms/ikari2.zip',
            cover: './covers/ikari2.webp',
            tag: '射击 / 经典'
        },
        {
            id: 'ikari3',
            hidden: true,
            name: '怒3',
            category: 'fc',
            core: 'nes',
            rom: './roms/ikari3.zip',
            cover: './covers/ikari3.webp',
            tag: '射击 / 经典'
        },
        {
            id: 'finalfight',
            name: '快打旋风',
            category: 'fc',
            core: 'nes',
            rom: './roms/finalfight.zip',
            cover: './covers/finalfight.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'finalfightcn',
            name: '快打旋风中文版',
            category: 'fc',
            core: 'nes',
            rom: './roms/finalfight-cn.nes',
            cover: './covers/finalfight-cn.webp',
            tag: '动作 / 中文版'
        },
        {
            id: 'finalfight3',
            hidden: true,
            name: '快打旋风3',
            category: 'fc',
            core: 'nes',
            rom: './roms/finalfight3.zip',
            cover: './covers/finalfight3.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'tmnt1',
            name: '忍者龟',
            category: 'fc',
            core: 'nes',
            rom: './roms/tmnt1.zip',
            cover: './covers/tmnt1.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'tmnt2',
            name: '忍者龟2',
            category: 'fc',
            core: 'nes',
            rom: './roms/tmnt2.zip',
            cover: './covers/tmnt2.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'tmnt3',
            name: '忍者龟3',
            category: 'fc',
            core: 'nes',
            rom: './roms/tmnt3.zip',
            cover: './covers/tmnt3.webp',
            tag: '动作 / 横版过关'
        },
        {
            id: 'ninjagaiden1',
            hidden: true,
            name: '忍者龙剑传1代无敌版',
            category: 'fc',
            core: 'nes',
            rom: './roms/ninjagaiden1.nes',
            cover: './covers/ninjagaiden1.webp',
            tag: '动作 / 无敌版'
        },
        {
            id: 'ninjagaiden2',
            hidden: true,
            name: '忍者龙剑传2 无敌版',
            category: 'fc',
            core: 'nes',
            rom: './roms/ninjagaiden2.nes',
            cover: './covers/ninjagaiden2.webp',
            tag: '动作 / 无敌版'
        },
        {
            id: 'ninjagaiden3',
            hidden: true,
            name: '忍者龙剑传3-无敌版',
            category: 'fc',
            core: 'nes',
            rom: './roms/ninjagaiden3.nes',
            cover: './covers/ninjagaiden3.webp',
            tag: '动作 / 无敌版'
        },
        {
            id: 'yyhfc',
            name: '幽游白书-魔界最强列传',
            category: 'fc',
            core: 'nes',
            rom: './roms/yyh-fc.nes',
            cover: './covers/yyhfc.webp',
            tag: '格斗 / 经典'
        },
        {
            id: 'skydestroyer',
            hidden: true,
            name: '天空毁灭者',
            category: 'fc',
            core: 'nes',
            rom: './roms/skydestroyer.nes',
            cover: './covers/skydestroyer.webp',
            tag: '射击 / 经典'
        },
        {
            id: 'seiya2',
            name: '圣斗士星矢2',
            category: 'fc',
            core: 'nes',
            rom: './roms/seiya2.nes',
            cover: './covers/seiya2.webp',
            tag: '动作 / 经典'
        },
        {
            id: 'tunshitiandi2',
            name: '吞食天地2简体中文名字版',
            category: 'fc',
            core: 'nes',
            rom: './roms/tunshi-tiandi2.nes',
            cover: './covers/tunshi-tiandi2.webp',
            tag: '角色扮演 / 中文版'
        },
        {
            id: 'dd2invincible',
            name: '双截龙2终极无敌版（by czy000）',
            category: 'fc',
            core: 'nes',
            rom: './roms/dd2-invincible.nes',
            cover: './covers/dd2-invincible.webp',
            tag: '动作 / 无敌版'
        },
        {
            id: 'dd3ht',
            name: '双截龙III（全人物版,血值为255）BY HT',
            category: 'fc',
            core: 'nes',
            rom: './roms/dd3-ht.nes',
            cover: './covers/dd3ht.webp',
            tag: '动作 / 修改版'
        },
        {
            id: 'dq3cn',
            name: '勇者斗恶龙3（中文）',
            category: 'fc',
            core: 'nes',
            rom: './roms/dq3cn.zip',
            cover: './covers/dq3cn.webp',
            tag: '角色扮演 / 中文版'
        },
        {
            id: 'deadfox',
            name: '人间兵器',
            category: 'fc',
            core: 'nes',
            rom: './roms/ningenheiki.nes',
            cover: './covers/ningenheiki.webp',
            tag: '动作 / 射击'
        },
        {
            id: 'kof97ng',
            name: '拳皇97',
            category: 'neogeo',
            core: 'arcade',
            rom: './roms/kof97.zip',
            bios: './bios/neogeo.zip',
            cover: './covers/kof97-neogeo.webp',
            tag: '格斗 / 经典'
        }
    ]
};
