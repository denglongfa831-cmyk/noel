# Noël · 3D 粒子圣诞树

[打开圣诞树](https://denglongfa831-cmyk.github.io/noel/) · [下载单文件 HTML](https://github.com/denglongfa831-cmyk/noel/raw/refs/heads/main/index.html) · [下载完整源码](https://github.com/denglongfa831-cmyk/noel/archive/refs/heads/main.zip)

爱心光轨、粒子圣诞树和烟花随音乐依次出现。轻点天空可发射烟花，拖动旋转，双指缩放。若浏览器拦截音乐，轻点画面即可播放。

## 送出祝福

1. 点「定制祝福」，只填朋友的名字即可沿用原版祝福，也可改写正文并署名。
2. 点「预览效果」，确认后生成并复制专属链接。朋友打开后会从头播放，自动隐藏编辑入口。
3. 离线发送可选「导出独立 HTML」。收件人保存文件后，用支持 WebGL 2 的浏览器打开。

链接中包含可读的祝福原文，请只分享给合适的人。

## 修改与发布

可直接打开 `index.html`。它已内嵌音乐、字体和脚本。源码在 `src/`，默认文案与分享网址在 `src/config.js`。自行部署时请将 `shareBase` 改为自己的正式网址。

修改源码后，在仓库根目录运行 `python3 build.py` 重新生成 `index.html`，无需安装第三方依赖。将源码与生成的文件一起提交到 `main`，GitHub Pages 会从根目录发布。字体和 Three.js 许可见 `src/*-license.txt`。
