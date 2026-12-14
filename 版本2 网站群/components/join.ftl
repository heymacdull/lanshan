<#list list_news as entry>
  <#if entry_index == 0>
    <h3>${(entry.title!'')?html}</h3>
    <p>${(entry.abstract!'')?html}</p>
    <#if (entry.picUrl)?has_content>
      <button type="button" class="qr-frame" id="zoom-qr" aria-label="放大招新群二维码" aria-haspopup="dialog">
        <span class="qr-window"><img src="${entry.picUrl?html}" width="592" height="592" alt="${(entry.title!'')?html}二维码"></span>
        <i></i><i></i><i></i><i></i>
      </button>
      <span class="qr-hint">点击二维码放大</span>
    </#if>
    <#if (entry.fields.lsqq)?has_content>
      <div class="group-number"><span>QQ群号 <b id="qq-number">${entry.fields.lsqq?html}</b></span><button type="button" id="copy-qq">复制群号</button></div>
    </#if>
    <small>招新时间及报名方式以群内最新通知为准。</small>
  </#if>
</#list>
