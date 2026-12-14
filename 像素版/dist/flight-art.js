/* Pixel sprites for the flight board. All artwork is drawn on integer grids. */
(() => {
  'use strict';
  const navy = '#102747';
  const svg = (name, width, height, body) =>
    '<svg xmlns="http://www.w3.org/2000/svg" class="' + name + '" aria-hidden="true" viewBox="0 0 ' +
    width + ' ' + height + '" shape-rendering="crispEdges">' + body + '</svg>';
  const paint = (fill, d) => '<path fill="' + fill + '" d="' + d + '"/>';

  const jet = svg('jet-art', 48, 28, [
    // Tail fin, far wing and horizontal stabilizer.
    [navy, 'M1 1H7V2H9V4H11V6H13V8H15V12H4V9H3V6H2V3H1ZM15 3H21V4H24V6H27V8H30V11H21V9H19V7H17V5H15Z'],
    ['#fe542d', 'M3 2H7V3H8V5H10V7H12V9H13V10H5V8H4V5H3Z'],
    ['#ffaf41','M3 2H6V3H3Z'],
    ['#fffef4','M4 6H6V5H9V7H7V8H4Z'],
    ['#a0deff','M18 4H21V5H23V7H26V9H23V8H21V7H20V6H18Z'],
    // Main body, cockpit, boarding door and windows.
    [navy, 'M4 9H12V8H37V9H40V10H42V12H44V13H46V14H47V15H48V18H47V19H46V20H43V21H17V20H13V19H10V18H8V17H6V15H4V14H2V12H0V10H4Z'],
    ['#fffef6', 'M6 10H12V9H37V10H39V11H41V13H43V14H45V15H46V16H47V17H44V18H14V17H9V16H7V14H6Z'],
    ['#4e9ff5','M2 11H11V12H10V13H4V12H2Z'],
    ['#9addff','M7 14H11V15H35V16H47V18H46V19H42V20H18V19H13V18H10V17H8V16H7Z'],
    ['#2670d7','M9 16H24V17H46V18H45V19H42V20H18V19H14V18H11V17H9Z'],
    [navy,'M36 11H41V12H43V13H44V14H38V13H36ZM13 12H15V14H13ZM17 12H19V14H17ZM21 12H23V14H21ZM25 12H27V14H25ZM29 12H31V14H29Z'],
    ['#318ae4','M37 11H39V13H37ZM40 12H42V13H40Z'],
    ['#aeeeff','M37 11H38V12H37ZM40 12H41V13H40Z'],
    ['#6496c0','M32 11H35V16H32Z'], ['#e7f7ff','M33 12H34V15H33Z'],
    // Near wing and engine.
    [navy, 'M19 16H31V18H29V20H26V22H23V24H20V26H17V27H9V25H11V23H13V21H15V19H17V17H19Z'],
    ['#67baff','M20 17H28V19H25V21H22V23H19V25H16V26H12V25H13V23H15V21H17V19H19V18H20Z'],
    ['#fffef6','M20 17H28V18H22V19H20V20H18V22H16V23H14V22H15V20H17V19H19V18H20Z'],
    ['#ff582d','M12 25H16V26H12ZM14 24H17V25H14Z'],
    [navy,'M24 19H33V20H34V24H33V25H25V24H22V20H24Z'],
    ['#ff753c','M25 20H30V24H26V23H23V21H25Z'],
    ['#fffdf3','M25 20H30V21H25Z'],
    ['#409bee','M30 20H32V21H33V23H32V24H30Z'],
    [navy,'M31 21H32V23H31Z']
  ].map(pair => paint(...pair)).join(''));
  window.jetArt = () => jet;

  // Each portrait has a separate hairstyle, outfit and accessory.
  const looks = [
    ['#643949','#b56040','#fdaf67','#ffdaa9','#efa377','#ff634b','#b53648'],
    ['#213a64','#304d86','#688dd2','#ffd2a1','#e09061','#308dff','#2251ac'],
    ['#61414d','#904547','#f4854b','#ffe0b2','#f1a374','#11c49d','#13758c'],
    ['#24204e','#3f3974','#7774ae','#f2b782','#cf785e','#ffba28','#da591f'],
    ['#262953','#45366a','#9064a2','#ffdcaf','#ef9a78','#ab79ff','#6743b9'],
    ['#52303a','#77393d','#bb6146','#e6a975','#c57654','#3cc8eb','#3261b6'],
    ['#162843','#243e64','#4c6995','#ffdfae','#eb9d74','#f85d90','#b73266'],
    ['#2f2441','#654053','#ae6770','#ffd29b','#db8766','#12b694','#086470']
  ];

  function makePortrait([shadow,hair,shine,skin,tan,shirt,seam],i) {
    let body = '';
    const draw = (fill,d) => {body+=paint(fill,d)};
    const rect = (fill,x,y,w,h) => draw(fill,'M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'z');
    const white = '#fffcec';
    const gold = '#ffd840';
    // Hair behind face.
    if(i===0||i===4||i===6){
      draw(navy,'M6 10H26V21H27V26H25V28H7V26H5V21H6Z');
      draw(shadow,'M7 12H25V22H26V25H6V22H7Z');
      if(i===4){
        draw(navy,'M12 0H20V1H22V3H23V7H9V3H10V1H12Z');
        draw(hair,'M12 1H19V2H21V3H22V6H10V3H11V2H12Z');
        rect(shine,12,2,4,1);rect(gold,11,5,10,2);
      }
    }
    const shift=i===4?2:0;
    body+='<g transform="translate(0 '+shift+')">';
    draw(navy,'M11 2H21V3H24V5H26V7H27V15H26V17H6V15H5V7H6V5H8V3H11Z');
    draw(shadow,'M11 3H21V4H23V5H25V7H26V14H25V16H7V14H6V7H7V5H9V4H11Z');
    draw(hair,'M11 3H21V4H23V5H24V10H6V7H7V5H9V4H11Z');
    body+='</g>';
    // Jacket and neckline.
    draw(navy,'M12 21H20V23H23V24H26V25H28V27H30V32H2V27H4V25H6V24H9V23H12Z');
    draw(seam,'M11 24H21V25H25V26H27V28H29V32H3V28H5V26H7V25H11Z');
    draw(shirt,'M10 25H22V26H26V28H27V31H24V30H23V32H9V30H8V31H5V28H6V26H10Z');
    draw(white,'M11 24H21V27H20V29H18V32H14V29H12V27H11Z');
    draw(navy,'M12 22H20V26H18V27H14V26H12Z');
    rect(tan,13,22,6,3);rect(skin,14,25,4,1);
    // Face, ears and cheeks.
    draw(navy,'M8 10H24V14H26V15H27V19H26V20H24V21H23V22H21V23H19V24H13V23H11V22H9V21H8V20H6V19H5V15H6V14H8Z');
    draw(tan,'M8 14H24V15H26V19H23V21H21V22H19V23H13V22H11V21H9V19H6V15H8Z');
    draw(skin,'M9 10H23V20H21V21H19V22H13V21H11V20H9Z');
    rect('#ef8876',9,18,3,1);rect('#ef8876',20,18,3,1);
    for(const x of [11,19]){
      rect(shadow,x,13,3,1);
      rect(navy,x+1,15,2,3);
      rect(white,x+1,15,1,1);
    }
    if(i===2||i===4)draw(navy,'M14 19H15V20H17V19H18V21H14Z');
    else draw('#903e42','M14 20H17V19H18V21H14Z');
    // Bangs and identifying details.
    switch(i){
      case 0:
        draw(hair,'M7 8H24V15H22V13H20V11H19V9H17V10H15V11H13V12H10V14H9V17H7Z');
        rect(shine,10,6,5,1);rect(shine,8,7,3,1);
        rect(gold,21,8,3,1);rect(gold,22,9,2,1);
        rect(gold,7,19,1,2);rect(gold,24,19,1,2);
        break;
      case 1:
        draw(navy,'M10 2H13V1H18V4H10ZM5 6H8V9H4V8H5ZM21 2H25V4H23V5H21Z');
        draw(hair,'M6 8H25V11H24V15H22V12H20V11H16V10H15V12H11V11H10V14H8V12H6ZM14 2H17V4H14Z');
        rect(shine,10,5,4,1);rect(shine,15,5,2,1);rect(shine,8,6,3,1);
        draw(navy,'M7 14H15V15H17V14H25V16H24V19H18V18H17V16H15V18H14V19H8V16H7ZM9 15V18H14V15ZM18 15V18H23V15Z');
        break;
      case 2:
        draw(hair,'M6 8H25V15H23V18H22V12H20V10H19V12H16V10H15V12H10V17H9V19H8V17H7V14H6Z');
        rect(shine,8,6,4,1);rect(shine,13,6,2,1);rect(shine,10,7,2,1);
        for(const x of [4,23]){
          rect(navy,x+1,12,3,9);rect(navy,x,14,5,5);rect(seam,x+1,14,3,5);rect(shirt,x+1,14,2,4);
          rect(white,x+1,14,2,1);
        }
        rect(seam,12,26,1,4);rect(seam,19,26,1,4);
        break;
      case 3:
        draw(hair,'M7 9H25V15H23V12H19V11H17V12H15V11H13V12H10V15H8Z');
        draw(navy,'M9 3H12V1H20V2H23V4H25V6H27V8H30V11H4V6H6V4H9Z');
        draw(seam,'M10 4H12V2H20V3H23V5H25V7H26V9H5V7H7V5H10Z');
        draw(shirt,'M11 4H13V2H20V3H22V5H24V8H9V6H11Z');
        rect(gold,5,8,23,2);rect(seam,11,8,18,2);rect(navy,12,8,17,1);
        rect(white,17,4,4,2);rect(white,18,3,2,4);
        break;
      case 4:
        draw(hair,'M7 10H25V15H23V14H22V12H20V11H19V10H18V11H15V12H11V13H9V16H7Z');
        rect(shine,9,8,4,1);rect(shine,14,8,3,1);
        rect(gold,21,10,5,1);rect(gold,23,8,1,5);rect(white,23,10,1,1);
        draw(shirt,'M8 23H10V24H13V26H19V24H22V23H24V26H22V27H20V28H12V27H10V26H8Z');
        rect(seam,12,28,8,1);
        break;
      case 5:
        draw(hair,'M6 9H25V14H23V12H20V11H16V12H11V11H9V14H7Z');
        draw(navy,'M11 2H13V1H20V2H23V3H25V5H27V9H5V5H7V3H11Z');
        draw(hair,'M11 3H13V2H20V3H23V4H24V6H26V9H6V6H8V4H11Z');
        rect(shine,9,5,3,1);rect(shine,12,4,3,1);rect(shine,17,5,3,1);
        rect(navy,8,15,2,1);rect(navy,22,15,2,1);
        rect(seam,11,27,1,5);rect(seam,20,27,1,5);
        break;
      case 6:
        draw(hair,'M7 8H25V21H24V22H22V19H23V13H21V11H19V12H17V9H16V11H14V12H10V13H9V20H10V22H7Z');
        rect(shine,16,5,4,1);rect(shine,19,6,3,1);
        draw(navy,'M4 2H8V3H10V2H14V9H11V8H8V9H4Z');
        draw(shirt,'M5 3H7V4H12V3H13V8H12V7H7V8H5Z');
        rect(gold,8,4,2,3);rect(white,5,3,2,1);
        rect(seam,14,27,4,2);rect(shirt,15,29,2,3);
        break;
      case 7:
        draw(hair,'M6 9H26V15H24V13H22V12H19V11H17V12H13V11H11V13H9V16H7Z');
        draw(navy,'M4 11V7H6V4H8V2H11V1H21V2H24V4H26V7H28V11Z');
        draw(seam,'M6 9V7H7V4H9V3H11V2H21V3H23V4H25V7H26V9Z');
        draw(shirt,'M8 7V4H10V3H13V2H20V3H22V4H24V7Z');
        rect(shirt,5,8,22,2);rect(white,19,7,5,3);rect(gold,20,8,3,1);
        for(const x of [10,20])rect(gold,x,26,2,6);
        break;
    }
    return svg('portrait-art',32,32,body);
  }
  const portraits=looks.map(makePortrait);
  window.portraitArt=(i=0)=>portraits[Math.abs(Math.trunc(Number(i)||0))%portraits.length]||portraits[0];
})();
