function mountShowcase(play) {
  const root=document.getElementById('work'), find=s=>root.querySelector(s);
  const entries=[
    {key:'dhindora',video:'SEk-A8OjqBs',title:'Dhindora 2',client:'Netflix India',role:'Kareena Kapoor × Bhuvan Bam'},
    {key:'eetha',video:'nCa4BGy3MJ8',title:'Eetha',client:'Maddock Films',role:'Official trailer'},
    {key:'prahaar',video:'GPL2zRbQ_qw',title:'Prahaar',client:'Netflix India',role:'The Untold Story of Ujjwal Nikam · Official trailer'},
    {key:'khali',url:'https://www.thesun.co.uk/sport/40743711/wwe-the-great-khali-pink-onesie-in-netflix-photoshoot/',title:'Khali goes K-Paglu',client:'Netflix India',role:'The Great Khali in The Sun'},
    ...Array.from(root.querySelectorAll('article'),el=>({
      key:el.dataset.video,video:el.dataset.video,
      title:el.querySelector('h3').textContent,client:el.querySelector('.eyebrow').textContent,
      role:el.querySelector('.work-role span').textContent,fallback:el.querySelector('img').src
    }))
  ];
  const query=new URLSearchParams(location.search).get('show')?.split(',');
  const ordered=keys=>Array.from(new Set(keys)).map(key=>entries.find(x=>x.key===key)).filter(Boolean);
  let items=query?ordered(query):entries.slice();
  if(!items.length) items=entries;
  root.innerHTML=`
    <div class="brHead"><h2><em>Selected Work</em><i>.</i></h2>
    <div class="brTools"><button id="workOnlyButton">Work only</button>
    <details><summary>Curate <span id="total"></span> ▾</summary>
    <div class="picks"><div class="pickerIntro">Choose projects <small>Use ↑ to put a project first</small></div><div id="options"></div>
    <div class="pickTools"><button id="resetPicks">Reset all</button><button id="apply">Apply</button></div></div></details>
    <button id="copyWorkButton">Copy link</button></div></div>
    <div class="posters" aria-label="Selected projects"></div><div class="brNav"><button aria-label="Previous project">←</button><div class="contactFrames" aria-label="Jump to a project"></div><button aria-label="Next project">→</button></div>
    `;
  const jumps=find('.contactFrames'),strip=find('.posters'),menu=find('details');
  const pad=n=>String(n).padStart(2,'0');
  const names=['Dhindora 2','Eetha','Prahaar','K-Paglu','Happy Patel','Cocktail 2','Ikkis','Happy Patel','Subedaar','Happy Patel'];
  const credits=['Kareena Kapoor × Bhuvan Bam','Official trailer','The Untold Story of Ujjwal Nikam','The Great Khali × Netflix India'];
  const pressImage='https://staticimg.publishstory.co/thumb/135070124.cms?imgsize=2352105&width=1280&height=720&resizemode=8';
  // [YouTube thumbnail number, horizontal anchor, magnification]. Zero is the original cover.
  const shots=[
    [[0,84,1.24],[1,58,1],[3,50,1]],
    [[0,32,1.08],[1,51,1.25],[3,82,1.24]],
    [[0,50,1.12],[3,22,1.23],[2,66,1.24]],
    [[0,75,1.06]],
    [[2,49,1.17],[3,33,1.2],[1,70,1.2]],
    [[1,34,1.34],[2,48,1.34],[3,56,1.33]],
    [[1,57,1],[2,22,1],[3,61,1]],
    [[1,62,1],[2,60,1],[3,30,1]],
    [[3,32,1],[1,55,1],[2,72,1]],
    [[1,52,1.18],[2,49,1.24],[3,54,1.15]]
  ];
  function still(x,shot){
    return x.url||'https://i.ytimg.com/vi/'+x.video+'/maxres'+(shot[0]||'default')+'.jpg';
  }
  function paint(img,x,shot){
    const [id,cx,z]=shot;
    img.alt='';img.draggable=false;
    img.style.objectPosition=cx+'% 0%';
    img.style.setProperty('--zoom',z);
    img.style.transformOrigin=cx+'% '+(id?'50%':'0%');
    img.onerror=()=>{
      img.onerror=null;
      if(img.classList.contains('alternate'))img.remove();
      else if(x.fallback)img.src=x.fallback;
      else if(x.video)img.src='https://i.ytimg.com/vi/'+x.video+'/hqdefault.jpg';
      else img.remove();
    };
    img.src=x.url?pressImage:still(x,shot);
  }
  function addFrames(card,x,n){
    const cover=card.querySelector('.cover');
    if(!x.video)return;
    const marks=document.createElement('span');
    marks.className='marks';
    marks.innerHTML='<i></i><i></i><i></i>';
    cover.append(marks);
    const frames=[];
    function display(k){
      frames.forEach((im,i)=>im.classList.toggle('visible',i+1===k));
      marks.dataset.frame=k;
    }
    cover.addEventListener('pointermove',e=>{
      if(!card.classList.contains('selected')||mobile.matches||e.pointerType==='touch')return;
      if(!frames.length){
        for(const shot of shots[n].slice(1)){
          const im=new Image();
          im.className='alternate';
          frames.push(im);
          paint(im,x,shot);
          cover.append(im);
        }
      }
      const r=cover.getBoundingClientRect();
      display(Math.max(0,Math.min(2,Math.floor(3*(e.clientX-r.left)/r.width))));
    });
    cover.onpointerleave=()=>display(0);
  }
  const mobile=matchMedia('(max-width: 760px)');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let active=0,buffer=0,timer;
  const mod=i=>(i%items.length+items.length)%items.length;
  const stride=()=>strip.children[1]?strip.children[1].getBoundingClientRect().left-strip.children[0].getBoundingClientRect().left:1;
  function mark(i){
    active=i;
    Array.from(strip.children).forEach((card,j)=>{
      const selected=mobile.matches||j===i+buffer;
      card.classList.toggle('selected',selected);
      card.inert=!selected;
      card.style.setProperty('--distance',Math.min(2,Math.abs(j-i-buffer)));
    });
    Array.from(jumps.children).forEach((button,j)=>button.setAttribute('aria-pressed',j===mod(i)));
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
    if(mobile.matches||menu.open||document.body.classList.contains("modal-open")||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const next=e.key==='ArrowRight';
    find(next?'.brNav button:last-child':'.brNav button').focus({preventScroll:true});
    shift(next?1:-1);
  });
  function render(){
    clearTimeout(timer);
    find('#total').textContent='('+items.length+')';
    strip.replaceChildren();
    jumps.replaceChildren();
    if(!mobile.matches)items.forEach((x,i)=>{
      const jump=document.createElement('button'),img=new Image(),n=entries.indexOf(x);
      jump.title=x.title;
      jump.setAttribute('aria-label','Show '+x.title);
      jump.onclick=()=>move(i,Math.abs(active-i)>2);
      paint(img,x,shots[n][0]);
      jump.append(img);
      jumps.append(jump);
    });
    buffer=mobile.matches||items.length<4?0:3;
    find('.brNav').hidden=items.length<2;
    for(let j=0;j<items.length+buffer*2;j++){
      const i=mod(j-buffer),x=items[i],n=entries.indexOf(x);
      const card=document.createElement('article');
      card.className='brCard';
      card.innerHTML=`<button class="cover"><img alt="" draggable="false"><span class="num">${pad(i+1)}<small> / ${pad(items.length)}</small></span></button>
        <div class="cap"><div class="studio"></div><h3></h3><p></p>
        <div class="actions"><button class="watch"></button></div></div>`;
      const q=s=>card.querySelector(s),cover=q('.cover'),watch=q('.watch'),img=q('img');
      if(mobile.matches&&i>1)img.loading='lazy';
      paint(img,x,shots[n][0]);
      addFrames(card,x,n);
      q('.studio').textContent=x.client.split(' · ')[0];
      q('h3').textContent=names[n];
      q('p').textContent=x.url?'The Great Khali in The Sun UK':credits[n]||(n===5?'Official trailer':x.title);
      watch.textContent=x.url?'Read article':'Play film';
      watch.dataset.video=x.video||'';

      watch.setAttribute('aria-label',x.url?'Read article in The Sun':'Play '+x.title);
      watch.onclick=()=>x.url?window.open(x.url,'_blank','noopener,noreferrer'):play(watch);
      cover.setAttribute('aria-label',x.url?'Open article in The Sun':'Play '+x.title);
      cover.onclick=()=>watch.click();
      strip.append(card);
    }
    mark(0);move(0,true);
  }
  mobile.addEventListener('change',render);
  new ResizeObserver(()=>{if(!mobile.matches)move(mod(active),true)}).observe(strip);
  const options=find('#options');
  function arrange(order){
    for(const x of order){
      const row=document.createElement('div');
      row.className='pickRow';
      row.dataset.key=x.key;
      const n=entries.indexOf(x);
      const label=document.createElement('label'),input=document.createElement('input');
      input.type='checkbox';
      input.checked=items.includes(x);
      const title=document.createElement('span'),sub=document.createElement('small');
      title.textContent=names[n];
      sub.textContent=credits[n]||x.title;
      title.append(sub);
      const thumb=new Image();
      paint(thumb,x,shots[n][0]);
      label.append(input,thumb,title);
      const up=document.createElement('button');
      up.setAttribute('aria-label','Lead with '+x.title);
      up.textContent='↑';
      up.onclick=()=>{
        input.checked=true;
        options.prepend(row);options.scrollTop=0;
        find('#apply').disabled=false;
      };
      row.append(label,up);options.append(row);
      input.onchange=()=>find('#apply').disabled=!options.querySelector('input:checked');
    }
  }
  find('summary').onclick=()=>{if(!menu.open){
    options.replaceChildren();
    arrange([...items,...entries.filter(x=>!items.includes(x))]);
    options.scrollTop=0;
    find('#apply').disabled=false;
  }};
  document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});
  find('#resetPicks').onclick=()=>{
    options.replaceChildren();arrange(entries);
    options.querySelectorAll('input').forEach(c=>c.checked=true);
    find('#apply').disabled=false;
  };
  function selection(url){
    if(items.length===entries.length&&items.every((x,i)=>entries[i]===x))url.searchParams.delete('show');
    else url.searchParams.set('show',items.map(x=>x.key).join(','));
    return url.href;
  }
  find('#apply').onclick=()=>{
    items=ordered(Array.from(options.querySelectorAll('input:checked'),c=>c.closest('.pickRow').dataset.key));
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
