(function(){
  "use strict";
  var DATA = (window.NOOR_DATA || []).slice();
  var PAGE = 60, shown = PAGE;
  var FAV_KEY = "noor1000.favs";
  var favs = {};
  try{ favs = JSON.parse(localStorage.getItem(FAV_KEY) || "{}") || {}; }catch(e){ favs = {}; }

  function nf(n){ return (n||0).toLocaleString('en-US'); }
  function ar(s){ return String(s).replace(/[0-9]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function saveFavs(){ try{ localStorage.setItem(FAV_KEY, JSON.stringify(favs)); }catch(e){} }
  function favCount(){ return Object.keys(favs).filter(function(k){ return favs[k]; }).length; }

  /* ---------- demo link classification ---------- */
  function linkInfo(h){
    if(!h) return null;
    var u = h.toLowerCase();
    if(u.indexOf("huggingface.co/spaces") >= 0) return {label:"تجربة مباشرة", cls:"demo"};
    if(/(demo|play|try|chat)\./.test(u) || u.indexOf("/demo") >= 0 || u.indexOf("colab.research.google") >= 0)
      return {label:"تجربة", cls:"demo"};
    return {label:"الموقع", cls:"site"};
  }

  /* ---------- stats ---------- */
  var totalStars = DATA.reduce(function(a,r){ return a + (r.s||0); }, 0);
  var langs = {};
  DATA.forEach(function(r){ if(r.l) langs[r.l] = (langs[r.l]||0)+1; });
  var s2 = document.getElementById('s2'), s3 = document.getElementById('s3');
  if(s2) s2.textContent = (totalStars/1e6).toFixed(1) + "M";
  if(s3) s3.textContent = ar(Object.keys(langs).length);

  /* ---------- categories ---------- */
  var PREF = ["ai","llm","agents","ai-agents","deep-learning","machine-learning","computer-vision",
              "nlp","generative-ai","chatbot","stable-diffusion","rag","fine-tuning","openai","claude"];
  var AR_LABEL = {
    "ai":"ذكاء اصطناعي","llm":"نماذج لغوية","agents":"وكلاء","ai-agents":"وكلاء أذكياء",
    "deep-learning":"تعلّم عميق","machine-learning":"تعلّم آلي","computer-vision":"رؤية حاسوبية",
    "nlp":"معالجة لغة","generative-ai":"توليدي","chatbot":"شات بوت","stable-diffusion":"توليد صور",
    "rag":"RAG","fine-tuning":"تدريب مخصص","openai":"OpenAI","claude":"Claude"
  };
  var counts = {};
  DATA.forEach(function(r){ (r.t||[]).forEach(function(t){ counts[t] = (counts[t]||0)+1; }); });
  var cats = PREF.filter(function(t){ return (counts[t]||0) >= 12; });
  Object.keys(counts).sort(function(a,b){ return counts[b]-counts[a]; }).forEach(function(t){
    if(cats.length < 14 && cats.indexOf(t) < 0 && counts[t] >= 20) cats.push(t);
  });

  var state = { q:"", cat:"", lang:"", sort:"stars" };
  var grid = document.getElementById('grid');
  var countEl = document.getElementById('count');
  var moreBtn = document.getElementById('more');
  var chipsEl = document.getElementById('chips');
  var qEl = document.getElementById('q');
  var langEl = document.getElementById('lang');
  var sortEl = document.getElementById('sort');

  function chipEl(label, val){
    var b = document.createElement('button');
    b.type = "button";
    b.className = 'chip' + (state.cat === val ? ' on' : '');
    b.textContent = label;
    b.addEventListener('click', function(){
      state.cat = val; shown = PAGE; drawChips(); render(); syncHash();
    });
    return b;
  }
  function drawChips(){
    if(!chipsEl) return;
    chipsEl.innerHTML = '';
    chipsEl.appendChild(chipEl('الكل · ' + ar(DATA.length), ''));
    cats.forEach(function(t){
      chipsEl.appendChild(chipEl((AR_LABEL[t] || t) + ' · ' + ar(counts[t]), t));
    });
    var fc = favCount();
    chipsEl.appendChild(chipEl('★ المفضلة' + (fc ? ' · ' + ar(fc) : ''), '__fav'));
  }

  if(langEl){
    var opt0 = document.createElement('option');
    opt0.value = ''; opt0.textContent = 'كل اللغات';
    langEl.appendChild(opt0);
    Object.keys(langs).sort(function(a,b){ return langs[b]-langs[a]; }).slice(0,14).forEach(function(l){
      var o = document.createElement('option');
      o.value = l; o.textContent = l + ' (' + langs[l] + ')';
      langEl.appendChild(o);
    });
  }

  function filtered(){
    var q = state.q.trim().toLowerCase();
    var out = DATA.filter(function(r){
      if(state.cat === '__fav'){ if(!favs[r.n]) return false; }
      else if(state.cat && (r.t||[]).indexOf(state.cat) < 0) return false;
      if(state.lang && r.l !== state.lang) return false;
      if(q){
        var hay = (r.n + ' ' + (r.d||'') + ' ' + (r.t||[]).join(' ')).toLowerCase();
        if(hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    if(state.sort === 'stars') out.sort(function(a,b){ return b.s - a.s; });
    else if(state.sort === 'recent') out.sort(function(a,b){ return (b.p||'').localeCompare(a.p||''); });
    else out.sort(function(a,b){ return a.n.toLowerCase().localeCompare(b.n.toLowerCase()); });
    return out;
  }

  function tag(txt, cls){
    var s = document.createElement('span');
    s.className = 'tag' + (cls ? ' ' + cls : '');
    s.textContent = txt;
    return s;
  }

  function cardEl(r, i){
    var el = document.createElement('div');
    el.className = 'card';

    var top = document.createElement('div'); top.className = 'top';
    var name = document.createElement('a');
    name.className = 'name'; name.href = r.u; name.target = '_blank'; name.rel = 'noopener noreferrer';
    name.textContent = r.n;
    var acts = document.createElement('div'); acts.className = 'acts';
    var rank = document.createElement('span'); rank.className = 'rank'; rank.textContent = '#' + (i+1);
    var fav = document.createElement('button');
    fav.type = 'button';
    fav.className = 'fav' + (favs[r.n] ? ' on' : '');
    fav.setAttribute('aria-label', 'إضافة للمفضلة');
    fav.title = 'حفظ في المفضلة';
    fav.textContent = favs[r.n] ? '★' : '☆';
    fav.addEventListener('click', function(e){
      e.preventDefault(); e.stopPropagation();
      if(favs[r.n]){ delete favs[r.n]; fav.classList.remove('on'); fav.textContent = '☆'; }
      else { favs[r.n] = 1; fav.classList.add('on'); fav.textContent = '★'; }
      saveFavs(); drawChips();
      if(state.cat === '__fav'){ render(); }
    });
    acts.appendChild(fav); acts.appendChild(rank);
    top.appendChild(name); top.appendChild(acts);

    var p = document.createElement('p');
    p.textContent = r.d || 'بدون وصف على GitHub.';

    var meta = document.createElement('div'); meta.className = 'meta';
    meta.appendChild(tag('★ ' + nf(r.s), 'star'));
    if(r.l) meta.appendChild(tag(r.l));
    if(r.li) meta.appendChild(tag(r.li, 'lic'));
    if(r.a) meta.appendChild(tag('مؤرشف', 'arch'));

    var links = document.createElement('div'); links.className = 'links';
    var gh = document.createElement('a');
    gh.className = 'go'; gh.href = r.u; gh.target = '_blank'; gh.rel = 'noopener noreferrer';
    gh.textContent = 'GitHub ↗';
    links.appendChild(gh);
    var info = linkInfo(r.h);
    if(info){
      var d = document.createElement('a');
      d.className = 'go ' + info.cls; d.href = r.h; d.target = '_blank'; d.rel = 'noopener noreferrer';
      d.textContent = info.label + ' ↗';
      links.appendChild(d);
    }
    if(r.p){
      var up = document.createElement('span'); up.className = 'up';
      up.innerHTML = 'آخر تحديث <span dir="ltr">' + r.p + '</span>';
      links.appendChild(up);
    }

    el.appendChild(top); el.appendChild(p); el.appendChild(meta); el.appendChild(links);
    return el;
  }

  function render(){
    if(!grid) return;
    var list = filtered();
    grid.innerHTML = '';
    var slice = list.slice(0, shown);
    var frag = document.createDocumentFragment();
    slice.forEach(function(r, i){ frag.appendChild(cardEl(r, i)); });
    grid.appendChild(frag);
    if(!list.length){
      var e = document.createElement('p'); e.className = 'empty';
      e.textContent = state.cat === '__fav'
        ? 'لسه مفيش مشاريع في المفضلة. اضغط النجمة ☆ على أي كارت وهتلاقيه هنا.'
        : 'مفيش نتائج بالبحث ده. جرّب كلمة تانية أو اضغط «الكل».';
      grid.appendChild(e);
    }
    if(countEl) countEl.textContent = 'بيتم عرض ' + ar(slice.length) + ' من ' + ar(list.length) + ' مشروع';
    if(moreBtn) moreBtn.style.display = list.length > shown ? '' : 'none';
  }

  function syncHash(){
    var h = [];
    if(state.q) h.push('q=' + encodeURIComponent(state.q));
    if(state.cat) h.push('cat=' + encodeURIComponent(state.cat));
    if(state.lang) h.push('lang=' + encodeURIComponent(state.lang));
    try{ history.replaceState(null, '', h.length ? '#' + h.join('&') : location.pathname + location.search); }catch(e){}
  }

  function readHash(){
    var h = (location.hash || '').replace(/^#/, '');
    if(!h) return;
    h.split('&').forEach(function(kv){
      var p = kv.split('=');
      var k = p[0], v = decodeURIComponent(p[1] || '');
      if(k === 'q' && qEl){ state.q = v; qEl.value = v; }
      if(k === 'cat') state.cat = v;
      if(k === 'lang' && langEl){ state.lang = v; langEl.value = v; }
    });
  }

  if(qEl) qEl.addEventListener('input', function(){ state.q = qEl.value; shown = PAGE; render(); syncHash(); });
  if(langEl) langEl.addEventListener('change', function(){ state.lang = langEl.value; shown = PAGE; render(); syncHash(); });
  if(sortEl) sortEl.addEventListener('change', function(){ state.sort = sortEl.value; shown = PAGE; render(); });
  if(moreBtn) moreBtn.addEventListener('click', function(){ shown += PAGE; render(); });

  /* keyboard: / focuses search, Esc clears */
  document.addEventListener('keydown', function(e){
    if(e.key === '/' && qEl && document.activeElement !== qEl){
      e.preventDefault(); qEl.focus();
    } else if(e.key === 'Escape' && document.activeElement === qEl && qEl.value){
      qEl.value = ''; state.q = ''; render(); syncHash();
    }
  });

  /* infinite scroll */
  if('IntersectionObserver' in window && grid){
    var sentinel = document.createElement('div');
    sentinel.id = 'sentinel';
    grid.parentNode.insertBefore(sentinel, grid.nextSibling);
    new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if(en.isIntersecting){
          var list = filtered();
          if(shown < list.length){ shown += PAGE; render(); }
        }
      });
    }, {rootMargin:'600px'}).observe(sentinel);
  }

  readHash();
  drawChips();
  render();

  /* ---------- hero orb ---------- */
  function orb(){
    var cv = document.getElementById('orb');
    if(!cv || !window.THREE) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var renderer;
    try{ renderer = new THREE.WebGLRenderer({canvas:cv, alpha:true, antialias:true}); }
    catch(e){ return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1, 2));
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    cam.position.z = 6.2;

    var group = new THREE.Group();
    scene.add(group);

    var geo = new THREE.IcosahedronGeometry(2.1, 1);
    var wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(geo),
      new THREE.LineBasicMaterial({color:0x7cf0c0, transparent:true, opacity:0.20})
    );
    group.add(wire);
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({color:0x7aa2ff, size:0.045, transparent:true, opacity:0.85}));
    group.add(pts);

    var shell = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.55, 1),
      new THREE.MeshBasicMaterial({color:0x7aa2ff, wireframe:true, transparent:true, opacity:0.07})
    );
    group.add(shell);

    var ring = new THREE.Mesh(
      new THREE.TorusGeometry(3.1, 0.006, 8, 160),
      new THREE.MeshBasicMaterial({color:0x7cf0c0, transparent:true, opacity:0.28})
    );
    ring.rotation.x = Math.PI/2.4;
    group.add(ring);

    var cloud = new THREE.Points(
      (function(){
        var g = new THREE.BufferGeometry(), n = 700, arr = new Float32Array(n*3);
        for(var i=0;i<n;i++){
          var r = 3.6 + Math.random()*3.6, th = Math.random()*Math.PI*2, ph = Math.acos(2*Math.random()-1);
          arr[i*3] = r*Math.sin(ph)*Math.cos(th); arr[i*3+1] = r*Math.sin(ph)*Math.sin(th); arr[i*3+2] = r*Math.cos(ph);
        }
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        return g;
      })(),
      new THREE.PointsMaterial({color:0xffffff, size:0.028, transparent:true, opacity:0.42})
    );
    scene.add(cloud);

    function size(){
      var w = cv.clientWidth || cv.parentNode.clientWidth, h = cv.clientHeight || 520;
      renderer.setSize(w, h, false);
      cam.aspect = w/h; cam.updateProjectionMatrix();
    }
    size();
    window.addEventListener('resize', size);

    var mx = 0, my = 0;
    window.addEventListener('pointermove', function(e){
      mx = (e.clientX / window.innerWidth - 0.5) * 0.7;
      my = (e.clientY / window.innerHeight - 0.5) * 0.45;
    });

    var t = 0;
    function loop(){
      t += 0.004;
      group.rotation.y = t + mx;
      group.rotation.x = 0.18 + my;
      shell.rotation.y = -t * 0.5;
      ring.rotation.z = t * 0.6;
      cloud.rotation.y = -t * 0.3;
      renderer.render(scene, cam);
      if(!reduce) requestAnimationFrame(loop);
    }
    loop();
  }
  orb();
})();
