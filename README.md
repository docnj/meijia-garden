# 美甲花园 (meijia-garden)

一个纯静态的网页小游戏：给娃娃做美甲，6 个关卡、试衣间、幸运转盘、排行榜。原生 JS，无任何依赖，无需构建，浏览器直接打开即可玩。

## 怎么运行

```bash
git clone git lfs install  # 需要 Git LFS 拉取图片
# 或者安装 LFS 后：
git clone https://github.com/docnj/meijia-garden
git lfs pull
cd meijia-garden
# 直接用浏览器打开 index.html（或本地静态服务器）
python -m http.server 8000   # 然后访问 http://localhost:8000
```

> 纯静态站点：把整个目录丢进任意静态服务器即可。

## 关于图片资源（LFS）

本仓库使用 [Git LFS](https://git-lfs.github.com) 管理 `assets/` 下的 PNG 图片以减小仓库体积。克隆后请执行：

```bash
git lfs install
git clone https://github.com/docnj/meijia-garden
cd meijia-garden
git lfs pull
```

如果不拉取 LFS，图片会显示为「指针文件」而非真实图片。

## 说明

- 背景图（`assets/ai/`）为 AI（豆包）生成，**不随本仓库公开**，故不提交进开源仓库。
- 其余素材（娃娃、UI 图标、美甲、衣服等）已按 LFS 公开。

## License

[MIT](./LICENSE)
