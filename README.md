# 美甲花园 (meijia-garden)

一个纯静态的网页小游戏：给娃娃做美甲，6 个关卡、试衣间、幸运转盘、排行榜。原生 JS，无任何依赖，无需构建，浏览器直接打开即可玩。

## 怎么运行

本仓库的 `assets/` 图片由 [Git LFS](https://git-lfs.github.com) 管理，克隆后需要多执行一步拉取真实图片：

```bash
# 1. 克隆仓库
git clone https://github.com/docnj/meijia-garden
cd meijia-garden

# 2. 让 git clone 自动拉取 LFS 图片（一次性安装全局钩子）
git lfs install

# 3. 拉取 LFS 真实图片
git lfs pull

# 4. 运行：浏览器直接打开 index.html，或用本地静态服务器
python -m http.server 8000
# 然后访问 http://localhost:8000
```

> 纯静态站点：把整个目录丢进任意静态服务器即可。

## 关于图片资源（LFS）

- `assets/`（娃娃、UI、美甲、衣服等 PNG）走 Git LFS 管理，克隆后必须 `git lfs pull` 才能拿到真实图片；否则看到的是 LFS 指针文本。
- 背景图 `assets/ai/`（豆包 AI 生成）**不随本仓库公开**，`.gitignore` 已排除；本地开发请自行放置同名图片。

## License

[MIT](./LICENSE)
