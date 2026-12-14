<div class="ls-article-head">
  <h1>${(title!'')?html}</h1>
  <div class="ls-meta">
    <#if (fields.lslabel)?has_content><span class="ls-status">${fields.lslabel?html}</span></#if>
    <#if (fields.lsyear)?has_content><span>${fields.lsyear?html}</span></#if>
    <#if (fields.lsowner)?has_content><span>${fields.lsowner?html}</span></#if>
    <#if (showDate)?has_content><span>发布于 ${showDate?html}</span></#if>
  </div>
</div>
<div class="ls-prose">
  <div id="${vsb_contentid}">${content!''}</div>
  <#if (list_page)?has_content && list_page?size gt 1>
    <nav aria-label="正文分页">
      <#list list_page as part>
        <a href="${part.url?html}">第 ${part.pos} 页</a>
      </#list>
    </nav>
  </#if>
</div>
<#if (columnUrl)?has_content>
  <div id="ls-return"><a href="${columnUrl?html}"><span class="ls-arrow" aria-hidden="true"></span>返回${(columnName!'项目图鉴')?html}</a></div>
</#if>
