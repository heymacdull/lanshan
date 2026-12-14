<#list list_news as entry>
  <div class="ls-team" data-key="${((entry.fields.lskey)!'')?html}">
    <h3>${(entry.title!'')?html}</h3>
    <p>${(entry.abstract!'')?html}</p>
    <span class="ls-tech">${((entry.fields.lstech)!'')?html}</span>
  </div>
</#list>
