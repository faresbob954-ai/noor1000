(function(){
  "use strict";
  var DATA = (window.NOOR_DATA || []).slice();
  var PAGE = 60, shown = PAGE;

  /* ---------- numbers ---------- */
  function nf(n){ return (n||0).toLocaleString('en-US'); }
  function ar(s){ return String(s).replace(/[0-9]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }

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

  function chip(label, val){
    var b = document.createElement('button');
    b.className = 'chip' + (state.cat === val ? ' on' : '');
    b.textContent = label;
    b.addEventListener('click', function(){
      state.cat = val; shown = PAGE; drawChips(); render();
    });
    return b;
  }
  function drawChips(){
    if(!chipsEl) return;
    chipsEl.innerHTML = '';
    chipsEl.appendChild(chip('الكل', ''));
    cats.forEach(function(t){
      chipsEl.appendChild(chip((AR_LABEL[t] || t) + ' · ' + counts[t], t));
    });
  }

  /* ---------- language select ---------- */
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

  /* ---------- filtering ---------- */
  function filtered(){
    var q = state.q.trim().toLowerCase();
    var out = DATA.filter(function(r){
      if(state.cat && (r.t||[]).indexOf(state.cat) < 0) return false;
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

  function card(r, i){
    var a = document.createElement('a');
    a.className = 'card';
    a.href = r.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
    var top = document.createElement('div'); top.className = 'top';
    var h = document.createElement('h3'); h.textContent = r.n;
    var rk = document.createElement('span'); rk.className = 'rank'; rk.textContent = '#' + (i+1);
    top.appendChild(h); top.appendChild(rk);
    var p = document.createElement('p'); p.textContent = r.d || 'بدون وصف على GitHub.';
    var meta = document.createElement('div'); meta.className = 'meta';
    function tag(txt, cls){ var s = document.createElement('span'); s.className = 'tag' + (cls?' '+cls:''); s.textContent = txt; return s; }
    meta.appendChild(tag('★ ' + nf(r.s), 'star'));
    if(r.l) meta.appendChild(tag(r.l));
    if(r.li) meta.appendChild(tag(r.li, 'lic'));
    if(r.a) meta.appendChild(tag('مؤرشف', 'arch'));
    a.appendChild(top); a.appendChild(p); a.appendChild(meta);
    return a;
  }

  function render(){
    if(!grid) return;
    var list = filtered();
    grid.innerHTML = '';
    var slice = list.slice(0, shown);
    var frag = document.createDocumentFragment();
    slice.forEach(function(r, i){ frag.appendChild(card(r, i)); });
    grid.appendChild(frag);
    if(!list.length){
      var e = document.createElement('p'); e.className = 'empty';
      e.textContent = 'مفيش نتائج بالبحث ده. جرّب كلمة تانية أو اضغط «الكل».';
      grid.appendChild(e);
    }
    if(countEl) countEl.textContent = 'بيتم عرض ' + ar(slice.length) + ' من ' + ar(list.length) + ' مشروع';
    if(moreBtn) moreBtn.style.display = list.length > shown ? '' : 'none';
  }

  if(qEl) qEl.addEventListener('input', function(){ state.q = qEl.value; shown = PAGE; render(); });
  if(langEl) langEl.addEventListener('change', function(){ state.lang = langEl.value; shown = PAGE; render(); });
  if(sortEl) sortEl.addEventListener('change', function(){ state.sort = sortEl.value; shown = PAGE; render(); });
  if(moreBtn) moreBtn.addEventListener('click', function(){ shown += PAGE; render(); });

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
    var geo = new THREE.IcosahedronGeometry(2.1, 1);
    var wire = new THREE.LineSegments(
      new THREE.WireframeGeometry(geo),
      new THREE.LineBasicMaterial({color:0x7cf0c0, transparent:true, opacity:0.22})
    );
    scene.add(wire);
    var pts = new THREE.Points(geo, new THREE.PointsMaterial({color:0x7aa2ff, size:0.045, transparent:true, opacity:0.85}));
    scene.add(pts);
    var cloud = new THREE.Points(
      (function(){
        var g = new THREE.BufferGeometry(), n = 500, arr = new Float32Array(n*3);
        for(var i=0;i<n;i++){
          var r = 3.6 + Math.random()*3.4, th = Math.random()*Math.PI*2, ph = Math.acos(2*Math.random()-1);
          arr[i*3] = r*Math.sin(ph)*Math.cos(th); arr[i*3+1] = r*Math.sin(ph)*Math.sin(th); arr[i*3+2] = r*Math.cos(ph);
        }
        g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
        return g;
      })(),
      new THREE.PointsMaterial({color:0xffffff, size:0.03, transparent:true, opacity:0.45})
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
      mx = (e.clientX / window.innerWidth - 0.5) * 0.6;
      my = (e.clientY / window.innerHeight - 0.5) * 0.4;
    });

    var t = 0;
    function loop(){
      t += 0.004;
      wire.rotation.y = t + mx; wire.rotation.x = 0.2 + my;
      pts.rotation.copy(wire.rotation);
      cloud.rotation.y = -t * 0.35;
      renderer.render(scene, cam);
      if(!reduce) requestAnimationFrame(loop);
    }
    loop();
  }
  orb();
})();
