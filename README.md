# Noël · 3D 粒子圣诞树

[打开圣诞树](https://denglongfa831-cmyk.github.io/noel/) · [下载独立 HTML](https://github.com/denglongfa831-cmyk/noel/raw/refs/heads/main/index.html) · [下载源码](https://github.com/denglongfa831-cmyk/noel/archive/refs/heads/main.zip) · [时间表和测试记录](REPORT.md)

音乐采用项目方提供的 Mariah Carey《All I Want for Christmas Is You》片段。53.55 秒内，光轨闭合成心，星星随重音亮起。祝福浮现后，镜头拉远再回到树前，手写文字与双侧烟花一同迎来副歌尾音。音乐按项目授权使用，其他用途请自行确认权利。

## 观看与分享

1. 用支持 WebGL 2 的浏览器打开网页或保存的 index.html。遇到自动播放限制时，点「轻点开启音乐」。静音保持进度，重播从头开始。
2. 切换极光和星河主题，试试星海远眺或 3D 全景。轻点天空放烟花，拖动旋转，双指或滚轮缩放。
3. 点「定制祝福」，填写姓名、祝福语和署名。正文最多 160 字、8 行。预览从姓名出现前 0.12 秒开始。
4. 生成并复制专属链接。链接包含可读的祝福原文，请只发给合适的人。旧查询参数和 #gift=1 链接继续可用，收件人模式自动隐藏编辑入口。
5. 点「导出独立 HTML」可将祝福、音乐、字体和程序一起保存。下载后用浏览器打开，无需网络。部分手机内置文件预览器不支持 WebGL 或音频播放。

## 修改与构建

- 安装 Python 3 和 FFmpeg（含 ffprobe），在仓库根目录执行 `python3 build.py`。构建会检查 src/music.mp3 与 src/markers.json 的文件指纹、时长和坐标顺序，重新生成单文件 index.html。
- src/config.js 管理文字和正式站地址。src/app.js 管理媒体、镜头、手写及单一渲染循环。src/gift.js 负责定制与导出。src/scene.js 和 src/effects.js 保留 GPU 粒子、批量烟花、倒影和辉光。字体及 Three.js 许可见 src/*-license.txt。
- src/markers.json 每对数值依次为录音秒数和原场景坐标。src/sync.js 进行单调三次插值、反向求时和重音脉冲计算。前 32 枚烟花由场景坐标反求爆点，后 16 枚在 src/effects.js 中直接按录音秒数编排。切换录音时须重新校准这两组数据及脉冲。
- 分析已有授权文件可执行 `python3 -m pip install librosa==0.11.0` 和 `python3 analyze.py src/music.mp3 > analysis.json`。输出为候选拍点、起音强度和能量，需审听确认并填写 points。请勿用未校准的分析结果覆盖发布标记。
- 执行 `node test-sync.js` 检查时钟与全部标记。tests 下的浏览器测试使用 Python Playwright 和 /usr/bin/chromium。在临时输出目录中运行脚本可避免把截图和测试祝福加入源码。
- 发布时将源码与构建结果一起推送至 main。回滚参考为上一版 82be0ff。
