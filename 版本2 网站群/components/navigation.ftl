<ul class="ls-links">
  <#list list_menu as item>
    <li><a href="${item.url?html}"<#if item.isFocus> aria-current="true"</#if>>${item.title?html}</a></li>
  </#list>
</ul>
