<#list list_menu as crumb>
  <#if crumb_index gt 0><span class="ls-sep" aria-hidden="true"></span></#if>
  <#if (crumb.linkUrl)?has_content && crumb_has_next>
    <a href="${crumb.linkUrl?html}">${crumb.name?html}</a>
  <#else>
    <span<#if !crumb_has_next> aria-current="page"</#if>>${crumb.name?html}</span>
  </#if>
</#list>
