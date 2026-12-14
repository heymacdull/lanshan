<div id="ls-list">
  <ol class="ls-entries">
    <#list list_news as entry>
      <li id="${entry.lineID}" style="${entry.lineShowStyle}">
        <a class="ls-entry" href="${entry.url?html}">
          <div class="ls-summary">
            <h2>${(entry.title!'')?html}</h2>
            <p>${(entry.abstract!'')?html}</p>
          </div>
          <span class="ls-status<#if ((entry.fields.lsstate)!'') == 'done'> ls-done</#if>">${((entry.fields.lslabel)!'项目')?html}</span>
          <span class="ls-year">${((entry.fields.lsyear)!'')?html}</span>
          <span class="ls-arrow" aria-hidden="true"></span>
        </a>
      </li>
    </#list>
  </ol>
  <#if !list_news?has_content><p>项目资料暂未发布。</p></#if>
</div>
<div class="ls-end"><div id="ls-pagination">${cssPageBar!''}</div></div>
