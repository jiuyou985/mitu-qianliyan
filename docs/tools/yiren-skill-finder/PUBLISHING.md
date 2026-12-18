# 版本发布约定

当前网页版本：1.1.1。此号码是工具版本，不代表游戏版本或实机验证记录。

今后每次公开更新都提供带新版本参数的入口，例如：

`https://jiuyou985.github.io/mitu-qianliyan/tools/yiren-skill-finder/?v=1.1.1`

发布步骤：

1. 递增版本号，并同步更新本文件、index.html 的 app-version、页脚版本和资源引用，以及 manifest.webmanifest 的 start_url。
2. 保持 `/tools/yiren-skill-finder/` 路径不变。资源引用均使用相同的版本参数，包括隐藏数据脚本、横幅和 manifest；更新页面时同步刷新资源缓存。
3. 检查网页的分区切换、22 条隐藏数据、筛选、搜索与收藏，随后推送仓库。
4. 等待 Pages 部署成功，检查新版本 URL 的 app-version 与隐藏数据脚本请求版本一致，再向用户提供新链接。

旧入口仍可使用。版本参数用于区分浏览器缓存，不是历史版本快照。
