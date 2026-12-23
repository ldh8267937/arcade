# 本地街机模拟器（忍者棒球）

在浏览器本地运行的街机模拟器工程，复刻 `wgame80.com` 游戏详情页的实现方式：
前端页面 + 开源模拟器内核（EmulatorJS，街机使用 FBNeo 核心），游戏 ROM 由本地读取，不依赖公网后端。

## 一、技术实现对照

| 站点线上实现 | 本本地工程 |
| --- | --- |
| 详情页（封面、开始遮罩、键位表）+ iframe 播放器 | `index.html` + `player.html` |
| EmulatorJS loader / emulator.min.js / 核心 wasm | `data/` 目录，全部本地静态文件 |
| 街机核心 FBNeo（`fbneo-*-wasm.data`） | `data/cores/` 已下载四个变体（含 legacy / thread） |
| 远程 ROM `nbbatman.zip` | 改为本地 `roms/nbbatman.zip`，需自行放置 |
| 中文语言包 | `data/localization/zh.json` |

模拟器逻辑全部在浏览器内通过 WebAssembly 执行，服务器（或本地静态服务）只负责下发静态文件，不在服务端运行游戏。

## 二、目录结构

```
local-arcade/
├── index.html              # 游戏详情页（封面 / 开始按钮 / 键位说明）
├── player.html             # iframe 播放器，配置 EmulatorJS 并加载本地 ROM
├── covers/
│   └── neobombe.webp       # 游戏封面
├── data/                   # EmulatorJS 运行资料（开源模拟器层）
│   ├── loader.js
│   ├── emulator.min.js
│   ├── emulator.min.css
│   ├── localization/zh.json
│   ├── compression/        # 解压依赖（7z / zip / rar）
│   └── cores/             # FBNeo 核心与核心报告
└── roms/                   # 游戏 ROM 放置目录（本工程不含 ROM）
    └── README.txt
```

## 三、运行前提

1. **必须通过 HTTP 静态服务访问，不能直接双击 `index.html`（`file://` 协议会被浏览器安全策略拦截 WASM、fetch 读 ROM）。**
2. 浏览器为现代 Chrome / Edge / Firefox，且支持 WebGL（模拟器画面渲染依赖）。
3. 至少 2 核 2G 内存的普通桌面环境即可；云服务器/无显卡的无头环境可能因缺少 WebGL 上下文无法画面输出。

## 四、放置游戏 ROM

1. 将你**合法持有**的《忍者棒球》（Ninja Baseball Bat Man，FBNeo/MAME 快照名 `nbbatman`）街机 ROM 压缩包放入 `roms/` 目录；
2. 文件名必须为 `nbbatman.zip`（与 `player.html` 中 `ROM_PATH` 一致）；
3. ROM 版本必须与 FBNeo 核心快照匹配，版本不符会黑屏或无法启动；若核心提示缺少 BIOS/父 ROM，按提示把对应 BIOS 包一并放入 `roms/` 并在播放器中配置。

### ROM 合法获取说明

模拟器内核是开源软件，但**游戏 ROM 受版权保护**。请仅在你拥有原始基板/卡带、或持有合法授权的前提下使用：

- 用兼容的读取设备，从自己拥有的原始街机基板/卡带自行 dump 出 ROM；
- 使用官方授权的复刻合集、合法发行渠道中允许备份/使用的 ROM；
- 开源/公有领域作品（homebrew、公域游戏）可直接使用。

请勿从不具备授权的第三方站点下载、传播盗版 ROM；本工程不附带任何游戏 ROM，也不提供盗版下载地址。

## 五、启动本地服务

在 `local-arcade/` 目录下任选一种方式：

```bash
# 方式 1：Python（系统自带）
python3 -m http.server 8099

# 方式 2：Node（如已安装）
npx serve . -l 8099

# 方式 3：Nginx / Caddy 等静态服务器，根目录指向本目录即可
```

浏览器访问：

```
http://127.0.0.1:8099/index.html
```

> 端口可自行更换；手机/局域网内其他设备访问时，把 `127.0.0.1` 换成本机局域网 IP。

## 六、默认键位（玩家 1）

| 操作 | 按键 |
| --- | --- |
| 方向（上 / 下 / 左 / 右） | `W` `S` `A` `D` |
| 动作 B / Y | `J` `U` |
| 动作 A / X | `K` `I` |
| 肩键 L / R | `L` `O` |
| 投币（SELECT） | `Shift` |
| 开始（START） | `Enter` |

支持 USB 手柄（浏览器 Gamepad API）；存档、截图、全屏、改键在模拟器工具栏内。

## 七、常见问题

- **提示“未找到游戏 ROM”**：检查 `roms/nbbatman.zip` 文件名与路径，确认是通过 HTTP 服务打开页面。
- **核心/JS 加载失败（404）**：确认 `data/` 目录完整，未丢失 `compression/`、`cores/reports/` 子目录。
- **黑屏 / 卡在加载**：多为 ROM 快照版本与 FBNeo 不匹配，或缺少 BIOS/父 ROM；更换对应版本 ROM 后重试。
- **画面/音频异常**：换用最新版 Chrome/Edge，确认浏览器开启了 WebGL；无头云主机无显卡环境不保证可显示画面。
- **想清掉旧缓存重试**：模拟器把核心/ROM 缓存在浏览器 IndexedDB（库名 `EmulatorJS-Cache`），清除站点数据后刷新即可，存档在单独的存储中不受影响。
- **想加更多游戏**：在 `roms/` 放入对应 ROM，仿照 `player.html` 改 `EJS_gameUrl` 与核心；多游戏列表可用一个 JSON 清单配合 `index.html` 动态跳转。

## 八、合规与售后边界

- 模拟器层基于开源 EmulatorJS；游戏 ROM 的版权归原版权方所有。
- 本工程仅用于个人本地学习、研究与合法备份用途；公网对外提供 ROM 下载/分享存在侵权与合规风险，请勿在公网站点分发 ROM。
- 开源模拟器本身不附带游戏内容；因 ROM 来源、版本或使用方式引发的责任由使用者自行承担。
