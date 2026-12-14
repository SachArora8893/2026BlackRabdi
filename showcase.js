function mountShowcase(play) {
  const root=document.getElementById('work'), find=s=>root.querySelector(s);
  const entries=[
    {key:'dhindora',video:'SEk-A8OjqBs',title:'Dhindora 2',client:'Netflix India',role:'Kareena Kapoor × Bhuvan Bam'},
    {key:'eetha',video:'nCa4BGy3MJ8',title:'Eetha',client:'Maddock Films',role:'Official trailer'},
    {key:'prahaar',video:'GPL2zRbQ_qw',title:'Prahaar',client:'Netflix India',role:'The Untold Story of Ujjwal Nikam · Official trailer'},
    {key:'khali',url:'https://www.instagram.com/p/DeuEjmyEei0/',title:'Khali goes K-Paglu',client:'Netflix India',role:'The Great Khali in Complex’s Instagram coverage'},
    ...Array.from(root.querySelectorAll('article'),el=>({
      key:el.dataset.video,video:el.dataset.video,start:el.dataset.start,
      title:el.querySelector('h3').textContent,client:el.querySelector('.eyebrow').textContent,
      role:el.querySelector('.work-role span').textContent,fallback:el.querySelector('img').src
    }))
  ];
  const query=new URLSearchParams(location.search).get('show')?.split(',');
  let items=entries.filter(x=>!query||query.includes(x.key)), index=0;
  if(!items.length) items=entries;
  root.innerHTML=`
    <div class="reelTop"><h2>Selected work</h2><div class="reelActions">
    <button id="workOnlyButton">Work only</button>
    <details><summary>Choose work (<span id="total"></span>)</summary>
    <div class="picks"><div>Show in this collection</div><div id="options"></div>
    <div class="pickTools"><button id="resetPicks">Select all</button><button id="apply">Apply</button></div></div></details>
    <button id="copyWorkButton">Copy link</button></div></div>
    <div class="stage" role="group" aria-label="Featured project">
    <div class="reelText"><div aria-live="polite"><div class="reelCredit"></div><h3></h3><div class="reelRole"></div></div>
    <button class="reelAction"></button></div><button class="poster"></button></div>
    <div class="reelBottom"><span>Browse work</span><div class="reelArrows"><span></span>
    <button aria-label="Previous project">←</button><button aria-label="Next project">→</button></div></div>
    <div class="strip" aria-label="Project previews"></div>`;
  const strip=find('.strip'), stage=find('.stage'), menu=find('details');
  function art(x) {
    if(x.url) return '<span class="pink"><strong>THE GREAT KHALI</strong><b>K-Paglu</b></span>';
    return `<img alt="" draggable="false" src="https://i.ytimg.com/vi/${x.video}/maxresdefault.jpg">`;
  }
  function fill(el,x){
    el.innerHTML=art(x);
    const img=el.querySelector('img');
    if(img) img.onerror=()=>{
      img.onerror=()=>{img.onerror=null;if(x.fallback) img.src=x.fallback;else img.replaceWith(x.title)};
      img.src='https://i.ytimg.com/vi/'+x.video+'/hqdefault.jpg';
    };
  }
  const number=n=>String(n).padStart(2,'0');
  function show(i,scroll=true){
    index=(i+items.length)%items.length;
    const x=items[index];
    find('.reelCredit').textContent=x.client;
    find('h3').textContent=x.title;
    find('.reelRole').textContent=x.role;
    find('.reelAction').textContent=x.url?'View Complex post':'Play film';
    for(const button of [find('.reelAction'),find('.poster')]){
      button.dataset.video=x.video||'';
      button.dataset.start=x.start||'0';
      button.setAttribute('aria-label',(x.url?'Open Complex post for ':'Play ')+x.title);
    }
    fill(find('.poster'),x);
    find('.reelArrows span').textContent=number(index+1)+' / '+number(items.length);
    Array.from(strip.children).forEach((tile,n)=>tile.setAttribute('aria-pressed',n===index));
    const tile=strip.children[index];
    if(scroll) strip.scrollTo({left:tile.offsetLeft-(strip.clientWidth-tile.clientWidth)/2,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  function render(){
    find('#total').textContent=items.length;
    strip.replaceChildren();
    items.forEach((x,i)=>{
      const tile=document.createElement('button');
      tile.className='tile';
      tile.innerHTML='<span class="tilePic"></span><small></small>';
      fill(tile.firstChild,x);
      tile.lastChild.textContent=x.title;
      tile.setAttribute('aria-label','Preview '+x.title);
      tile.onclick=()=>show(i);
      strip.append(tile);
    });
    root.querySelectorAll('.reelArrows button').forEach(b=>b.hidden=items.length===1);
    strip.hidden=items.length===1;
    find('.reelBottom').hidden=items.length===1;
    show(0,false);
    strip.scrollLeft=0;
  }
  let start,swiped=false;
  stage.onpointerdown=e=>{start=[e.clientX,e.clientY];swiped=false};
  stage.onpointerup=e=>{
    if(!start)return;
    const dx=e.clientX-start[0],dy=e.clientY-start[1];
    start=null;
    if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){swiped=true;show(index+(dx<0?1:-1))}
  };
  stage.onpointercancel=()=>start=null;
  stage.onclick=e=>{
    const button=e.target.closest('button');
    if(!button||(swiped&&e.detail))return;
    const x=items[index];
    if(x.url) window.open(x.url,'_blank','noopener,noreferrer');
    else play(button);
  };
  find('.reelArrows button').onclick=()=>show(index-1);
  find('.reelArrows button:last-child').onclick=()=>show(index+1);
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.open){menu.open=false;find('summary').focus()}
    if(menu.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));
    if(strip.contains(e.target))strip.children[index].focus({preventScroll:true});
  });
  const checks=entries.map(x=>{
    const label=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';
    label.append(input,x.title);
    find('#options').append(label);
    input.onchange=()=>find('#apply').disabled=!checks.some(c=>c.checked);
    return input;
  });
  find('summary').onclick=()=>{if(!menu.open){checks.forEach((c,i)=>c.checked=items.includes(entries[i]));find('#apply').disabled=false}};
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
  find('#resetPicks').onclick=()=>{checks.forEach(c=>c.checked=true);find('#apply').disabled=false};
  function selection(url){
    if(items.length===entries.length)url.searchParams.delete('show');
    else url.searchParams.set('show',items.map(x=>x.key).join(','));
    return url.href;
  }
  find('#apply').onclick=()=>{
    items=entries.filter((x,i)=>checks[i].checked);
    menu.open=false;find('summary').focus();render();
    history.replaceState({},'',selection(new URL(location.href)));
  };
  find('#copyWorkButton').onclick=async e=>{
    const button=e.currentTarget,url=selection(new URL('/work/',location.origin));
    try{await navigator.clipboard.writeText(url);button.textContent='Copied ✓'}
    catch{prompt('Copy showcase link',url)}
    setTimeout(()=>button.textContent='Copy link',1600);
  };
  render();
}
