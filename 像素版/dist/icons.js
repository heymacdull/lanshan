const icon = (() => {
  const paths = {
    heart: '<path fill="#862540" d="M2 1h4v1h1v1h2V2h1V1h4v1h1v1h1v5h-1v1h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4v-1H3v-1H2V9H1V8H0V3h1V2h1z"/><path fill="#ff4653" d="M2 3h1V2h3v1h1v1h2V3h1V2h3v1h1v1h1v3h-1v1h-1v1h-1v1h-1v1h-1v1H9v1H7v-1H6v-1H5v-1H4V9H3V8H2V7H1V4h1z"/><path fill="#ff9590" d="M2 4h1V3h3v1H4v1H3v1H2z"/><path fill="white" d="M3 4h2v1H3z"/>',
    star:'<path fill="#ed8d0d" d="M7 0h2v4h2v2h2v1h3v2h-3v1h-2v2H9v4H7v-4H5v-2H3V9H0V7h3V6h2V4h2z"/><path fill="#ffcf2f" d="M7 0h2v4h1v2h2v1h3v1h-4v1H9v2H8v3H7v-3H6V9H4V8H1V7h3V6h2V4h1z"/><path fill="#fff7bf" d="M7 5h1v2h2v1H8v2H7V8H5V7h2z"/>',
    flag:'<path d="M2 1h2v1h5v1h6v7h-6V9H4v6H2z"/>',
    sun:'<path d="M7 0h2v3H7zM7 13h2v3H7zM0 7h3v2H0zM13 7h3v2h-3zM2 2h2v2H2zM12 2h2v2h-2zM2 12h2v2H2zM12 12h2v2h-2zM6 3h4v1h2v2h1v4h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2z"/><path fill="#ffad12" d="M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z"/><path fill="#ffdf43" d="M6 4h4v1h1v4h-1v1H5V9H4V6h1V5h1z"/><path fill="white" d="M6 5h2v1H7v1H6z"/>',
    moon:'<path fill="#fff39f" d="M6 1h3v1H7v2H6v4h1v2h2v1h4v-1h2v2h-2v2h-2v1H5v-1H3v-2H1V5h2V3h2V2h1z"/><path d="M12 1h1v2h2v1h-2v2h-1V4h-2V3h2z"/>',
    play:'<path d="M3 1h2v1h2v1h1v1h2v1h2v1h1v1h2v2h-2v1h-1v1h-2v1H8v1H7v1H5v1H3z"/>',
    book:'<path fill-rule="evenodd" d="M1 2h5v1h4V2h5v1h1v11h-6v1H6v-1H0V3h1zM2 4v8h4v1h1V5H6V4zM9 5v8h1v-1h4V4h-4v1z"/>',
    note:'<path d="M5 3h3V2h4V1h3v11h-1v1h-4v-1H9v-2h1V9h3V5h-3v1H7v8H6v1H2v-1H1v-2h1v-1h3z"/>',
    pin:'<path fill-rule="evenodd" d="M5 0h6v1h2v2h1v6h-1v1h-1v2h-1v1h-1v1H9v2H7v-2H6v-1H5v-1H4v-2H3V9H2V3h1V1h2zM6 4v4h4V4z"/>',
    close:'<path d="M2 2h2v2h2v2h4V4h2V2h2v3h-2v2h-2v2h2v2h2v3h-2v-2h-2v-2H6v2H4v2H2v-3h2V9h2V7H4V5H2z"/>',
    compass:'<path fill-rule="evenodd" d="M5 0h6v1h2v2h2v2h1v6h-1v2h-2v2h-2v1H5v-1H3v-2H1v-2H0V5h1V3h2V1h2zM5 2v1H3v2H2v6h1v2h2v1h6v-1h2v-2h1V5h-1V3h-2V2z"/><path d="M11 4h1v2h-1v2h-1v2H8v1H6v1H4v-2h1V8h1V6h2V5h2V4z"/>'
  };
  return name => '<svg class="icon" aria-hidden="true" viewBox="0 0 16 16" fill="currentColor" shape-rendering="crispEdges">'+paths[name]+'</svg>';
})();
const lettering = (() => {
  const letters = {
    A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
    D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],
    G:[15,16,16,23,17,17,15],H:[17,17,17,31,17,17,17],I:[31,4,4,4,4,4,31],
    J:[7,2,2,2,2,18,12],K:[17,18,20,24,20,18,17],L:[16,16,16,16,16,16,31],
    M:[17,27,21,21,17,17,17],N:[17,25,25,21,19,19,17],O:[14,17,17,17,17,17,14],
    P:[30,17,17,30,16,16,16],Q:[14,17,17,17,21,18,13],R:[30,17,17,30,20,18,17],
    S:[15,16,16,14,1,1,30],T:[31,4,4,4,4,4,4],U:[17,17,17,17,17,17,14],
    V:[17,17,17,17,17,10,4],W:[17,17,17,21,21,21,10],X:[17,17,10,4,10,17,17],
    Y:[17,17,10,4,4,4,4],Z:[31,1,2,4,8,16,31],
    '0':[14,17,19,21,25,17,14],'1':[4,12,4,4,4,4,14],'2':[30,1,1,14,16,16,31],
    '3':[30,1,1,14,1,1,30],'4':[2,6,10,18,31,2,2],'5':[31,16,16,30,1,1,30],
    '6':[14,16,16,30,17,17,14],'7':[31,1,2,4,8,8,8],'8':[14,17,17,14,17,17,14],
    '9':[14,17,17,15,1,1,14],':':[0,4,4,0,4,4,0]
  };
  return str=>{
    let d='', x=0;
    for (const c of str) {
      if(c===':')x-=1;
      (letters[c]||[]).forEach((n,y)=>{
        for (let k=0;k<5;k++) if(n & (16>>k))d+='M'+(x+k)+' '+y+'h1.42v1.16h-1.42z';
      });
      x+=c===' '?4:c===':'?6:7.5;
    }
    return '<svg class="letters" aria-hidden="true" viewBox="0 0 '+(x-2)+' 7.16" fill="currentColor" shape-rendering="crispEdges"><path d="'+d+'"/></svg>';
  };
})();
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
document.querySelectorAll('[data-pixel]').forEach(el=>{
  el.setAttribute('aria-label',el.dataset.pixel);
  el.innerHTML=lettering(el.dataset.pixel);
});
if (window.pixelTitle) document.querySelector('#title').innerHTML=window.pixelTitle();
