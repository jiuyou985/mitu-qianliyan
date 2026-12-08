(() => {
  const repository='jiuyou985/mitu-qianliyan';
  const releases=`https://github.com/${repository}/releases`;
  fetch(`https://api.github.com/repos/${repository}/releases/latest`,{headers:{Accept:'application/vnd.github+json'}})
    .then(response=>{if(!response.ok)throw Error('暂时无法获取版本信息');return response.json();})
    .then(release=>{
      const installer=release.assets?.find(asset=>/^MituQianliyan-Setup.*\.exe$/i.test(asset.name));
      const allowed=url=>{try{const u=new URL(url);return u.protocol==='https:'&&u.hostname==='github.com'&&u.pathname.startsWith('/'+repository+'/releases/');}catch{return false;}};
      if(installer&&allowed(installer.browser_download_url))document.querySelectorAll('.download').forEach(link=>link.href=installer.browser_download_url);
      document.querySelector('#release-version').textContent=release.tag_name.replace(/^v/i,'V');
      const date=new Date(release.published_at);if(Number.isFinite(date.getTime()))document.querySelector('#release-date').textContent=date.toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'});
      if(allowed(release.html_url))document.querySelector('#latest-notes').href=release.html_url;
      if(installer)document.querySelector('.download-meta').textContent=`${release.tag_name.replace(/^v/i,'V')} · Windows 64 位 · 安装包约 ${Math.round(installer.size/1048576)} MiB`;
      if(release.tag_name!=='v3.1.7'){
        document.querySelector('.update-card h3').textContent=release.name||'新版本已发布';
        document.querySelector('.update-card ul').replaceChildren();
        document.querySelector('#release-status').textContent='新版本已发布，请查看版本说明。';
      }
    }).catch(()=>{
      document.querySelector('#release-status').textContent='暂时无法获取最新版本，下载按钮将打开发布页。';
      document.querySelectorAll('.download').forEach(link=>link.href=releases+'/latest');
    });
})();
