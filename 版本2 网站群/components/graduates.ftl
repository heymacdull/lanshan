<#list list_news as entry>
  <div class="ls-graduate" data-demo="${((entry.fields.lsdemo)!'')?html}" data-team="${((entry.fields.lsteam)!'')?html}">
    <span class="ls-name">${(entry.title!'')?html}</span>
    <span class="ls-team">${((entry.fields.lsteam)!'')?html}</span>
    <span class="ls-city">${((entry.fields.lscity)!'')?html}</span>
    <span class="ls-dest">${((entry.fields.lsdest)!'')?html}</span>
    <span class="ls-year">${((entry.fields.lsyear)!'')?html}</span>
    <span class="ls-role">${((entry.fields.lsrole)!'')?html}</span>
  </div>
</#list>
