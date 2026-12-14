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
    <div class="brHead"><h2><em>Selected Work</em><i>.</i></h2>
    <div class="brTools"><button id="workOnlyButton">Work only</button>
    <details><summary>Curate <span id="total"></span> ▾</summary>
    <div class="picks"><div>Include in your link</div><div id="options"></div>
    <div class="pickTools"><button id="resetPicks">Select all</button><button id="apply">Apply</button></div></div></details>
    <button id="copyWorkButton">Copy link</button></div></div>
    <div class="posters" aria-label="Selected projects"></div><div class="brNav"><button aria-label="Previous project">←</button><span></span><div class="line"><i></i></div><button aria-label="Next project">→</button></div>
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
  const mobile=matchMedia('(max-width: 760px)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0,buffer=0,timer;
  const mod=i=>(i%items.length+items.length)%items.length;
  const stride=()=>strip.children[1]?strip.children[1].offsetLeft-strip.children[0].offsetLeft:1;
  function mark(i){
    active=i;
    Array.from(strip.children).forEach((card,j)=>{
      const selected=mobile.matches||j===i+buffer;
      card.classList.toggle('selected',selected);
      card.inert=!selected;
      card.style.setProperty('--distance',Math.min(2,Math.abs(j-i-buffer)));
    });
    find('.brNav span').textContent=pad(mod(i)+1)+' / '+pad(items.length);
    find('.line i').style.width=((mod(i)+1)*100/items.length)+'%';
  }
  function move(i,instant=false){
    if(mobile.matches||!strip.clientWidth)return;
    if(!buffer)i=mod(i);
    strip.scrollTo({left:(i+buffer)*stride(),behavior:instant||reduce.matches?'instant':'smooth'});
    if(instant)mark(i);
  }
  strip.onscroll=()=>{
    if(mobile.matches||!stride())return;
    const i=Math.round(strip.scrollLeft/stride())-buffer;
    if(active!==i)mark(i);
    clearTimeout(timer);
    timer=setTimeout(()=>{if(active<0||active>=items.length)move(mod(active),true)},180);
  };
  const shift=dir=>move(mod(active)+dir);
  find('.brNav button').onclick=()=>shift(-1);
  find('.brNav button:last-child').onclick=()=>shift(1);
  strip.addEventListener('click',e=>{
    if(mobile.matches)return;
    const hit=Array.from(strip.children).findIndex(c=>{const r=c.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right});
    if(hit>=0&&hit!==active+buffer)move(hit-buffer);
  });
  root.addEventListener('keydown',e=>{
    if(menu.open&&e.key==='Escape'){menu.open=false;find('summary').focus()}
    if(mobile.matches||menu.open||dialog.open||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const next=e.key==='ArrowRight';
    find(next?'.brNav button:last-child':'.brNav button').focus({preventScroll:true});
    shift(next?1:-1);
  });
  function render(){
    clearTimeout(timer);
    find('#total').textContent='('+items.length+')';
    strip.replaceChildren();
    buffer=mobile.matches||items.length<4?0:3;
    find('.brNav').hidden=items.length<2;
    for(let j=0;j<items.length+buffer*2;j++){
      const i=mod(j-buffer),x=items[i],n=entries.indexOf(x),[cx,cy,scale]=crops[n];
      const card=document.createElement('article');
      card.className='brCard';
      card.innerHTML=`<button class="cover"><img alt="" draggable="false"><span class="num">${pad(i+1)}</span></button>
        <div class="cap"><div class="studio"></div><h3></h3><p></p>
        <div class="actions"><button class="watch"></button><button class="preview">Preview</button></div></div>`;
      const q=s=>card.querySelector(s),cover=q('.cover'),watch=q('.watch'),img=q('img');
      img.style.objectPosition=cx+'% '+cy+'%';
      img.style.setProperty('--zoom',scale);
      img.style.transformOrigin=cx+'% 0';
      img.onerror=()=>{img.onerror=null;if(x.fallback)img.src=x.fallback;else if(x.video)img.src='https://i.ytimg.com/vi/'+x.video+'/hqdefault.jpg';else img.remove()};
      img.src=x.url?pressImage:'https://i.ytimg.com/vi/'+x.video+'/maxresdefault.jpg';
      q('.studio').textContent=x.client.split(' · ')[0];
      q('h3').textContent=names[n];
      q('p').textContent=x.url?'The Great Khali in The Sun UK':credits[n]||(n===5?'Official trailer':x.title);
      watch.textContent=x.url?'Read article':'Play film';
      watch.dataset.video=x.video||'';
      watch.dataset.start=x.start||'0';
      watch.setAttribute('aria-label',x.url?'Read article in The Sun':'Play '+x.title);
      watch.onclick=()=>x.url?window.open(x.url,'_blank','noopener,noreferrer'):play(watch);
      q('.preview').hidden=!!x.url;
      cover.setAttribute('aria-label',x.url?'Open article in The Sun':'Preview '+x.title);
      cover.onclick=q('.preview').onclick=()=>x.url?watch.click():preview(x,n,watch);
      strip.append(card);
    }
    mark(0);move(0,true);
  }
  mobile.addEventListener('change',render);
  new ResizeObserver(()=>{if(!mobile.matches)move(mod(active),true)}).observe(strip);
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
