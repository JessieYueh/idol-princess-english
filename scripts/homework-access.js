(() => {
  'use strict';
  const base = new URL('../',document.currentScript.src);
  const config=window.HOMEWORK_CONFIG;
  if(document.currentScript.hasAttribute('data-parent-editable')&&
    new URLSearchParams(location.search).get('view')==='parent-editor'&&parent!==window&&
    document.referrer&&new URL(document.referrer).origin===location.origin&&
    new URL(document.referrer).pathname.replace(/index\.html$/,'')===new URL('devices/',base).pathname)return;
  const standalone=Boolean(document.currentScript.dataset.required);
  const siteEntry=document.currentScript.hasAttribute('data-site-entry');
  if (!siteEntry && !standalone && !config?.gateAllPages) return;
  const html=document.documentElement;
  html.dataset.homeworkCheck='on';
  const css=document.createElement('style');
  css.textContent=`
    html[data-homework-check] body > :not(#homework-access) {display:none!important}
    html[data-homework-check] body {overflow:auto!important}
    #homework-access[hidden], #homework-access [hidden] {display:none!important}
    #homework-access {min-height:100svh;display:grid;place-items:center;padding:24px;box-sizing:border-box;background:#e4f3ef;color:#23313d;font-family:system-ui,-apple-system,sans-serif}
    #homework-access section {width:min(100%,540px);box-sizing:border-box;border-radius:25px;background:#fff;box-shadow:0 8px 28px #263b391a;padding:24px}
    #homework-access h1 {font-size:clamp(26px,6vw,42px);margin:0 0 14px;color:#243b40;background:none}
    #homework-access p,#homework-access label {font-size:17px;line-height:1.5}
    #homework-access input {box-sizing:border-box;width:100%;padding:12px;font-size:16px;font-family:monospace;border:1px solid #84989c;border-radius:9px}
    #homework-access a,#homework-access button {display:inline-flex;min-height:44px;align-items:center;box-sizing:border-box;margin:9px 9px 0 0;padding:10px 14px;border-radius:9px;border:1px solid #0e675c;background:#0e675c;color:white;text-decoration:none;font-size:16px;font-weight:700}
  `;
  document.head.append(css);
  const mount=()=>{
    const gate=document.createElement('div');gate.id='homework-access';
    gate.innerHTML='<section aria-labelledby="homework-access-title"><h1 id="homework-access-title">🌿 家庭作業通行證</h1><p id="homework-access-status" role="status" aria-live="polite">正在確認這個瀏覽器的裝置授權…</p><div id="homework-access-code" hidden><label for="homework-access-uid">把這串裝置代碼交給家長：</label><input id="homework-access-uid" type="text" readonly><button type="button" id="homework-copy">複製裝置代碼</button></div><a id="homework-parent-link">家長管理裝置</a><a id="homework-back-link">回到學習中心</a><button type="button" id="homework-retry" hidden>重新確認</button></section>';
    document.body.prepend(gate);
    const loading=document.getElementById('homework-loading');
    if(loading)loading.hidden=true;
    const find=id=>gate.querySelector('#'+id);
    find('homework-parent-link').href=new URL('devices/',base);
    const home=find('homework-back-link');
    home.href=base.href;home.hidden=!standalone;
    find('homework-retry').onclick=()=>location.reload();
    find('homework-copy').onclick=async()=>{
      const input=find('homework-access-uid');
      const button=find('homework-copy');
      try {await navigator.clipboard.writeText(input.value);button.textContent='已複製';}
      catch {input.focus();input.select();button.textContent='請長按複製';}
    };
    const status=find('homework-access-status'),code=find('homework-access-code');
    const render=({phase,uid})=>{
      window.homeworkAccessState=phase;
      gate.hidden=phase==='allowed';
      if (gate.hidden) delete html.dataset.homeworkCheck; else html.dataset.homeworkCheck='on';
      status.textContent=({
        disabled:'家庭同步尚未啟用。現有的課程和筆跡不會被改動。',
        checking:'正在確認這個瀏覽器的裝置授權…',
        pending:'第一次使用請由家長核准。核准後，這個瀏覽器以後不用輸入密碼。',
        revoked:'這個裝置的授權已停用，請家長重新啟用。',
        offline:'目前無法向伺服器確認裝置授權，請連線後重試。',
        error:'這次無法確認授權。請重新整理；如果還是不行，請聯絡家長。',
        allowed:'這個裝置已核准。'
      })[phase];
      code.hidden=!uid||!['pending','revoked'].includes(phase);
      if(uid)find('homework-access-uid').value=uid;
      find('homework-retry').hidden=!['error','offline'].includes(phase);
      window.dispatchEvent(new CustomEvent('homework-access-change',{detail:phase}));
    };
    if (!config?.enabled) return render({phase:'disabled'});
    import(new URL('scripts/homework-cloud.js?v=runtime-config1',base)).then(m=>m.watchDevice(render)).catch(()=>render({phase:'error'}));
  };
  document.addEventListener('DOMContentLoaded',mount,{once:true});
})();
