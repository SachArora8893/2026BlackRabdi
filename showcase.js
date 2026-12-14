function mountShowcase(play) {
  const root=document.getElementById('work'), find=s=>root.querySelector(s);
  const entries=[
    {key:'dhindora',video:'SEk-A8OjqBs',title:'Dhindora 2',client:'Netflix India',role:'Kareena Kapoor × Bhuvan Bam'},
    {key:'eetha',video:'nCa4BGy3MJ8',title:'Eetha',client:'Maddock Films',role:'Official trailer'},
    {key:'prahaar',video:'GPL2zRbQ_qw',title:'Prahaar',client:'Netflix India',role:'The Untold Story of Ujjwal Nikam · Official trailer'},
    {key:'khali',url:'https://www.thesun.co.uk/sport/40743711/wwe-the-great-khali-pink-onesie-in-netflix-photoshoot/',title:'Khali goes K-Paglu',client:'Netflix India',role:'The Great Khali in The Sun'},
    ...Array.from(root.querySelectorAll('article'),el=>({
      key:el.dataset.video,video:el.dataset.video,start:el.dataset.start,
      title:el.querySelector('h3').textContent,client:el.querySelector('.eyebrow').textContent,
      role:el.querySelector('.work-role span').textContent,fallback:el.querySelector('img').src
    }))
  ];
  const query=new URLSearchParams(location.search).get('show')?.split(',');
  let items=entries.filter(x=>!query||query.includes(x.key));
  if(!items.length) items=entries;
  root.innerHTML=`
    <div class="aura" aria-hidden="true"><i></i><i></i><i></i></div><div class="brHead"><h2><em>Selected Work</em><i>.</i></h2>
    <div class="brTools"><button id="workOnlyButton">Work only</button>
    <details><summary>Curate <span id="total"></span> ▾</summary>
    <div class="picks"><div>Include in your link</div><div id="options"></div>
    <div class="pickTools"><button id="resetPicks">Select all</button><button id="apply">Apply</button></div></div></details>
    <button id="copyWorkButton">Copy link</button></div></div>
    <div class="brBar"><div class="modes"><button aria-pressed="true">Cinema</button><button aria-pressed="false">Posters</button><button aria-pressed="false">Index</button></div>
    <div class="brNav"><span></span><button aria-label="Previous poster">←</button><button aria-label="Next poster">→</button></div></div>
    <div class="theatre">
    <div class="shelves" aria-label="Browse by type"></div>
    <div class="belt" aria-label="Select a project"></div>
    <div class="now"><div aria-live="polite"><small></small><h3></h3><p></p></div>
    <div class="controls"><button class="screen">Preview</button><button class="start">Play</button></div></div>
    </div>
    <div class="posters" aria-label="Work collection"></div>
    <div class="track"><div></div></div>
    <dialog class="peek"><div class="peekHead"><span></span><button aria-label="Close preview">×</button></div>
    <div class="sample"></div><div class="peekFoot"><span></span><button>Play full film</button></div></dialog>`;
  const strip=find('.posters'),menu=find('details'),dialog=find('dialog');
  const pad=n=>String(n).padStart(2,'0');
  const crops=[
    [84,0,1.24,'Campaign film'],[32,0,1.08,'Trailer'],[50,0,1.12,'Trailer'],[74,0,1,'The Sun · UK'],
    [46,0,1,'Campaign film'],[50,0,1.02,'Trailer'],[36,0,1.08,'Launch film'],
    [36,0,1,'Promo'],[49,0,1.06,'Social'],[68,0,1,'Announcement']
  ];
  const names=['Dhindora 2','Eetha','Prahaar','K-Paglu','Happy Patel','Cocktail 2','Ikkis','Happy Patel','Subedaar','Happy Patel'];
  const credits=['Kareena Kapoor × Bhuvan Bam','Official trailer','The Untold Story of Ujjwal Nikam','The Great Khali × Netflix India'];
  const pressImage='https://staticimg.publishstory.co/thumb/135070124.cms?imgsize=2352105&width=1280&height=720&resizemode=8';
  let list=false;
  function preview(x,n,trigger){
    find('.peekHead span').textContent=names[n]+' / Muted preview';
    find('.peekFoot span').textContent=x.title;
    const frame=document.createElement('iframe');
    frame.src='https://www.youtube.com/embed/'+x.video+'?autoplay=1&mute=1&playsinline=1&rel=0&start='+(x.start||3);
    frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
    frame.title=x.title+' preview';
    frame.referrerPolicy='strict-origin-when-cross-origin';
    find('.sample').replaceChildren(frame);
    find('.peekFoot button').onclick=()=>{dialog.close();play(trigger)};
    dialog.showModal();
  }
  find('.peekHead button').onclick=()=>dialog.close();
  dialog.onclose=()=>find('.sample').replaceChildren();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
  const belt=find('.belt'),shelves=find('.shelves'),start=find('.start'),screen=find('.screen');
  let cinema=false,group=0,current=0,collection=[];
  const groups=[['All work',()=>true],['Campaigns',n=>![1,2,5,3].includes(n)],['Trailers',n=>[1,2,5].includes(n)],['Press',n=>n===3]];
  let buffer=0,wrapTimer;
  const mod=i=>(i%collection.length+collection.length)%collection.length;
  function nav(){
    find('.brNav').hidden=collection.length===1;
    find('.brNav span').textContent=pad(current+1)+' / '+pad(collection.length);
    find('.brNav button').disabled=false;
    find('.brNav button:last-child').disabled=false;
  }
  function select(i,move=true){
    current=mod(i);
    const x=collection[current],n=entries.indexOf(x);
    Array.from(belt.children).forEach((b,j)=>{
      b.setAttribute('aria-pressed',j===buffer+i);
      b.tabIndex=j===buffer+i?0:-1;
    });
    nav();
    find('.now small').textContent=x.client.split(' · ')[0]+'   /   '+crops[n][3];
    find('.now h3').textContent=names[n];
    find('.now p').textContent=x.url?'The Sun reports thousands of comments on Netflix India’s post.':credits[n]||(n===5?'Official trailer':x.title);
    screen.hidden=!!x.url;
    start.textContent=x.url?'Read article':'Play film';
    start.dataset.video=x.video||'';
    start.dataset.start=x.start||'0';
    start.setAttribute('aria-label',x.url?'Read article in The Sun':'Play '+x.title);
    start.onclick=()=>x.url?window.open(x.url,'_blank','noopener,noreferrer'):play(start);
    screen.onclick=()=>preview(x,n,start);
    if(move)belt.scrollTo({left:(buffer+i)*(belt.children[1]?.offsetLeft-belt.children[0].offsetLeft||0),behavior:move==='instant'||matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  }
  function shelf(g){
    group=g;
    collection=items.filter(x=>groups[g][1](entries.indexOf(x)));
    Array.from(shelves.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===g));
    belt.replaceChildren();
    buffer=collection.length>=5?3:0;
    Array.from({length:collection.length+2*buffer},(_,j)=>{
      const i=j-buffer,x=collection[mod(i)];
      const b=document.createElement('button'),n=entries.indexOf(x);
      const art=strip.children[items.indexOf(x)].querySelector('img');
      const img=new Image();
      img.alt='';img.draggable=false;
      img.src=art?.src||pressImage;
      img.style.objectPosition=crops[n][0]+'% top';
      img.style.setProperty('--z',crops[n][2]);
      img.style.transformOrigin=crops[n][0]+'% top';
      img.onerror=()=>{img.onerror=null;if(x.fallback)img.src=x.fallback;else if(x.video)img.src='https://i.ytimg.com/vi/'+x.video+'/hqdefault.jpg';else img.remove()};
      const caption=document.createElement('span');caption.textContent=names[n];
      b.append(img,caption);b.setAttribute('aria-label',x.title);
      b.onclick=()=>current===mod(i)?(x.url?start.click():screen.click()):select(i);
      belt.append(b);
    });
    select(0,'instant');
  }
  groups.forEach(([label],i)=>{
    const b=document.createElement('button');b.textContent=label;b.onclick=()=>shelf(i);shelves.append(b);
  });
  function settle(){
    if(!cinema||!buffer)return;
    const step=belt.children[1].offsetLeft-belt.children[0].offsetLeft;
    const i=Math.round(belt.scrollLeft/step)-buffer;
    if(i<0||i>=collection.length)select(mod(i),'instant');
  }
  belt.onscroll=()=>{
    if(!cinema||belt.children.length<2)return;
    const step=belt.children[1].offsetLeft-belt.children[0].offsetLeft;
    const i=Math.round(belt.scrollLeft/step)-buffer;
    if(step&&mod(i)!==current)select(i,false);
    clearTimeout(wrapTimer);wrapTimer=setTimeout(settle,160);
  };
  function update(){
    if(cinema){nav();find('.track').hidden=true;return}
    const max=strip.scrollWidth-strip.clientWidth, progress=max>0?strip.scrollLeft/max:0;
    const frac=strip.clientWidth/strip.scrollWidth;
    const at=Math.round(strip.scrollLeft/((strip.children[1]?.offsetLeft||1)-strip.children[0].offsetLeft));
    find('.brNav span').textContent=pad(Math.max(1,at+1))+' / '+pad(items.length);
    find('.track div').style.cssText='width:'+frac*100+'%;margin-left:'+progress*(1-frac)*100+'%';
    find('.brNav button').disabled=strip.scrollLeft<2;
    find('.brNav button:last-child').disabled=strip.scrollLeft>=max-2;
    find('.brNav').hidden=find('.track').hidden=list||max<2;
  }
  function shift(dir){
    if(cinema){select(buffer?current+dir:mod(current+dir));return} if(strip.children.length<2)return;
    strip.scrollBy({left:dir*(strip.children[1].offsetLeft-strip.children[0].offsetLeft),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  }
  find('.brNav button').onclick=()=>shift(-1);
  find('.brNav button:last-child').onclick=()=>shift(1);
  strip.onscroll=update;
  new ResizeObserver(update).observe(strip);
  root.querySelectorAll('.modes button').forEach((b,i)=>b.onclick=()=>{
    cinema=i===0;
    list=i===2;
    root.classList.toggle('cinema',cinema);
    find('.theatre').hidden=!cinema;
    strip.hidden=cinema;
    if(cinema)select(current,'instant');
    strip.classList.toggle('list',list);
    root.querySelectorAll('.modes button').forEach(t=>t.setAttribute('aria-pressed',t===b));
    strip.scrollLeft=0;update();
  });
  root.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&menu.open){menu.open=false;find('summary').focus()}
    if(cinema&&!menu.open&&!dialog.open&&['ArrowUp','ArrowDown'].includes(e.key)){
      const available=Array.from(shelves.children).filter(b=>!b.hidden);
      const b=available[available.indexOf(shelves.children[group])+(e.key==='ArrowUp'?-1:1)];
      if(b){e.preventDefault();b.click();b.focus({preventScroll:true})}
      return;
    }
    if(list||menu.open||dialog.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const dir=e.key==='ArrowLeft'?-1:1;
    if(cinema){shift(dir);if(belt.contains(e.target))belt.children[current+buffer].focus({preventScroll:true});return}
    const card=e.target.closest('.brCard');
    if(card)(dir>0?card.nextElementSibling:card.previousElementSibling)?.querySelector('button')?.focus();
    else shift(dir);
  });
  function render(){
    find('#total').textContent='('+items.length+')';
    strip.replaceChildren();
    items.forEach((x,i)=>{
      const n=entries.indexOf(x),[cx,cy,scale,type]=crops[n];
      const card=document.createElement('article');
      card.className='brCard';
      card.innerHTML=`<button class="cover"><span class="art"><img alt="" draggable="false"></span>
      <span class="num">${pad(i+1)}</span><span class="cap"><span class="studio"></span><strong></strong><span class="credit"></span></span></button>
      <div class="under"><span></span><button class="watch"></button></div>`;
      const q=s=>card.querySelector(s),cover=q('.cover'),watch=q('.watch'),img=q('img');
      img.style.objectPosition=cx+'% '+cy+'%';
      img.style.setProperty('--zoom',scale);
      img.style.transformOrigin=cx+'% 0';
      img.onerror=()=>{img.onerror=null;if(x.fallback)img.src=x.fallback;else if(x.video)img.src='https://i.ytimg.com/vi/'+x.video+'/hqdefault.jpg';else img.remove()};
      img.src=x.url?pressImage:'https://i.ytimg.com/vi/'+x.video+'/maxresdefault.jpg';
      q('.studio').textContent=x.client.split(' · ')[0];
      q('strong').textContent=names[n];
      q('.credit').textContent=credits[n]||(n===5?'Official trailer':x.title);
      q('.under span').textContent=type;
      watch.textContent=x.url?'Read article':'Play';
      watch.dataset.video=x.video||'';
      watch.dataset.start=x.start||'0';
      watch.setAttribute('aria-label',x.url?'View article in The Sun':'Play '+x.title);
      watch.onclick=()=>x.url?window.open(x.url,'_blank','noopener,noreferrer'):play(watch);
      cover.setAttribute('aria-label',x.url?'Open article in The Sun':'Preview '+x.title);
      cover.onclick=()=>x.url?watch.click():preview(x,n,watch);
      card.style.setProperty('--delay',Math.min(4,i)*55+'ms');
      strip.append(card);
    });
    groups.forEach(([,filter],i)=>shelves.children[i].hidden=!items.some(x=>filter(entries.indexOf(x))));
    shelf(0);
    strip.scrollLeft=0;update();
  }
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
    if(!cinema&&!list)url.searchParams.set('layout','posters');else url.searchParams.delete('layout');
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
  const modes=root.querySelectorAll('.modes button');
  modes[new URLSearchParams(location.search).get('layout')==='posters'?1:0].click();
}
