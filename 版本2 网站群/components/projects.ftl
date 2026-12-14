<#list list_news as entry>
  <article class="ls-project" data-key="${((entry.fields.lskey)!'')?html}" data-state="${((entry.fields.lsstate)!'live')?html}">
    <#if (entry.picUrl)?has_content>
      <img src="${entry.picUrl?html}" alt="${(entry.title!'')?html}界面" width="1440" height="900" loading="lazy">
    </#if>
    <h3><a href="${(entry.url!'')?html}">${(entry.title!'')?html}</a></h3>
    <p class="ls-summary">${(entry.abstract!'')?html}</p>
    <span class="ls-label">${((entry.fields.lslabel)!'')?html}</span>
    <span class="ls-year">${((entry.fields.lsyear)!'')?html}</span>
    <span class="ls-owner">${((entry.fields.lsowner)!'')?html}</span>
    <span class="ls-tech">${((entry.fields.lstech)!'')?html}</span>
    <p class="ls-desc">${((entry.fields.lsdesc)!'')?html}</p>
    <p class="ls-issue">${((entry.fields.lsissue)!'')?html}</p>
    <p class="ls-solution">${((entry.fields.lssolution)!'')?html}</p>
  </article>
</#list>
