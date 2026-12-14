<#list list_images as image>
  <#if image_index lt 3 && (image.picUrl)?has_content>
    <img class="scene<#if image_index == 0> in</#if>" src="${image.picUrl?html}" alt="${(image.title!'')?html}" draggable="false"<#if image_index == 0> fetchpriority="high"</#if>>
  </#if>
</#list>
