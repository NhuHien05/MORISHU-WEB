/* MORISHU quote cart: pick flavors + cases, fill in details, send as an email request. No payment. */
(function(){
  var KEY='morishu-cart', MAIL='morishu2266@gmail.com';
  var F={orange:['Orange','Cam'],mango:['Mango','Xoài'],'passion-fruit':['Passion Fruit','Chanh dây'],peach:['Peach','Đào'],coconut:['Coconut','Dừa'],soursop:['Soursop','Mãng cầu'],mangosteen:['Mangosteen','Măng cụt'],tamarind:['Tamarind','Me'],guava:['Guava','Ổi'],watermelon:['Watermelon','Dưa hấu'],banana:['Banana','Chuối'],pineapple:['Pineapple','Thơm'],grape:['Grape','Nho'],lychee:['Lychee','Vải']};
  var L=['fr','zh','ar','ko','ja'];
  function load(){try{var c=JSON.parse(localStorage.getItem(KEY)||'{}');return c&&typeof c==='object'?c:{};}catch(e){return {};}}
  function save(c){try{localStorage.setItem(KEY,JSON.stringify(c));}catch(e){}}
  function lang(){try{return localStorage.getItem('morishu-lang')||'en';}catch(e){return 'en';}}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');}
  function t(en,vi){return '<span data-en="'+esc(en)+'" data-vi="'+esc(vi)+'">'+(lang()==='vi'?vi:en)+'</span>';}
  function total(c){var n=0;Object.keys(c).forEach(function(k){n+=c[k]||0;});return n;}
  var drawer,badge,msgTimer;

  function build(){
    var acts=document.querySelector('.header-actions'); if(!acts||document.getElementById('mCartBtn')) return;
    var b=document.createElement('button'); b.type='button'; b.id='mCartBtn'; b.className='cart-btn'; b.setAttribute('aria-label','Cart');
    b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4h2.4l2.1 11.2a1.6 1.6 0 0 0 1.6 1.3h8.1a1.6 1.6 0 0 0 1.6-1.2L20.5 8H6.1"/><circle cx="9.5" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/></svg><i class="cart-badge" hidden>0</i>';
    acts.insertBefore(b,acts.firstChild); badge=b.querySelector('.cart-badge');
    drawer=document.createElement('div'); drawer.className='cart-drawer'; drawer.id='mCart'; drawer.setAttribute('aria-hidden','true');
    drawer.innerHTML='<div class="cart-back" data-close></div><aside class="cart-panel" role="dialog" aria-label="Cart"><header><h3>'+t('Your cart','Giỏ hàng')+'</h3><button type="button" class="cart-x" data-close aria-label="Close">&times;</button></header><div class="cart-body" id="mCartBody"></div></aside>';
    document.body.appendChild(drawer);
    b.addEventListener('click',open);
    drawer.addEventListener('click',function(e){
      if(e.target.closest('[data-close]')) return close();
      var el=e.target.closest('[data-act]'); if(!el) return;
      var k=el.getAttribute('data-k'),c=load(),a=el.getAttribute('data-act');
      if(a==='inc') c[k]=Math.min(999,(c[k]||0)+1);
      if(a==='dec'){c[k]=(c[k]||1)-1; if(c[k]<=0) delete c[k];}
      if(a==='rm') delete c[k];
      if(a==='clear') c={};
      save(c); render();
    });
    drawer.addEventListener('change',function(e){var q=e.target.closest('.cart-qty');if(!q) return;var c=load(),v=parseInt(q.value,10);if(!v||v<1) delete c[q.getAttribute('data-k')]; else c[q.getAttribute('data-k')]=Math.min(999,v); save(c); render();});
    drawer.addEventListener('submit',function(e){e.preventDefault(); send(e.target);});
    document.addEventListener('keydown',function(e){if(e.key==='Escape') close();});
    refreshBadge();
  }
  function open(){render(); drawer.classList.add('on'); drawer.setAttribute('aria-hidden','false'); document.documentElement.classList.add('cart-lock');}
  function close(){drawer.classList.remove('on'); drawer.setAttribute('aria-hidden','true'); document.documentElement.classList.remove('cart-lock');}
  function refreshBadge(){var n=total(load()); if(!badge) return; badge.textContent=n>99?'99+':n; badge.hidden=!n;}

  function render(){
    var c=load(),keys=Object.keys(c).filter(function(k){return F[k];}),body=document.getElementById('mCartBody');
    if(!keys.length){
      body.innerHTML='<div class="cart-empty"><p>'+t('Your cart is empty.','Giỏ hàng đang trống.')+'</p><a class="btn btn-primary" href="products.html">'+t('Browse products','Xem sản phẩm')+'</a></div>';
    } else {
      var items=keys.map(function(k){return '<li class="cart-item"><img src="images/products/'+k+'.webp" alt="" width="44" height="106"><div class="ci-info"><b>'+t('MORISHU '+F[k][0],'MORISHU '+F[k][1]).replace('<span ','<span data-flv="'+F[k][0]+'" ')+'</b><small>'+t('500ml can','Lon 500ml')+'</small></div><div class="ci-qty"><button type="button" data-act="dec" data-k="'+k+'" aria-label="-">&minus;</button><input class="cart-qty" data-k="'+k+'" type="number" min="1" max="999" value="'+c[k]+'" aria-label="Quantity"><button type="button" data-act="inc" data-k="'+k+'" aria-label="+">+</button></div><button type="button" class="ci-rm" data-act="rm" data-k="'+k+'" aria-label="Remove">&times;</button></li>';}).join('');
      body.innerHTML='<p class="cart-note">'+t('Quantity is in cases. Case size and prices are confirmed in our quote.','Số lượng tính theo thùng. Quy cách thùng và giá sẽ được xác nhận trong báo giá.')+'</p><ul class="cart-list">'+items+'</ul><button type="button" class="cart-clear" data-act="clear">'+t('Clear cart','Xóa giỏ hàng')+'</button>'+
      '<form class="cart-form" novalidate><h4>'+t('Your details','Thông tin của bạn')+'</h4>'+
      '<label>'+t('Name','Họ tên')+'<input name="name" type="text" autocomplete="name"></label>'+
      '<label>'+t('Company','Công ty')+'<input name="company" type="text" autocomplete="organization"></label>'+
      '<label>'+t('Email *','Email *')+'<input name="email" type="email" required autocomplete="email"></label>'+
      '<label>'+t('Phone / WhatsApp *','Điện thoại / WhatsApp *')+'<input name="phone" type="tel" required autocomplete="tel"></label>'+
      '<label>'+t('Country','Quốc gia')+'<input name="country" type="text" autocomplete="country-name"></label>'+
      '<label>'+t('Message (optional)','Lời nhắn (không bắt buộc)')+'<textarea name="note" rows="3"></textarea></label>'+
      '<button type="submit" class="btn btn-primary cart-send">'+t('Send quote request','Gửi yêu cầu báo giá')+'</button><p class="cart-msg" id="mCartMsg" role="status"></p></form>';
    }
    translate(); refreshBadge();
  }
  function translate(){
    var D=window.MORISHU_I18N||{};
    drawer.querySelectorAll('[data-en]').forEach(function(el){var en=el.getAttribute('data-en');L.forEach(function(x){var f=el.getAttribute('data-flv'); if(f&&D[x]&&D[x][f]) el.setAttribute('data-'+x,'MORISHU '+D[x][f]); else if(D[x]&&D[x][en]) el.setAttribute('data-'+x,D[x][en]);});});
    if(window.MorishuLang) window.MorishuLang.apply();
  }
  function send(form){
    var msg=document.getElementById('mCartMsg');
    var email=form.email.value.trim(),phone=form.phone.value.trim();
    if(!/^\S+@\S+\.\S+$/.test(email)||!phone){msg.className='cart-msg err'; msg.textContent=lang()==='vi'?'Vui lòng nhập email và số điện thoại hợp lệ.':'Please enter a valid email and phone number.'; return;}
    var c=load(),lines=Object.keys(c).filter(function(k){return F[k];}).map(function(k){return '- MORISHU '+F[k][0]+' 500ml: '+c[k]+' case(s)';});
    var body='Quote request from morishu website\n\n'+lines.join('\n')+'\n\nName: '+form.name.value.trim()+'\nCompany: '+form.company.value.trim()+'\nEmail: '+email+'\nPhone/WhatsApp: '+phone+'\nCountry: '+form.country.value.trim()+'\n\nMessage:\n'+form.note.value.trim()+'\n';
    window.location.href='mailto:'+MAIL+'?subject='+encodeURIComponent('Quote request - MORISHU')+'&body='+encodeURIComponent(body);
    msg.className='cart-msg ok';
    msg.innerHTML=t('Your email app should open with the request ready to send. Please press Send there. If it did not open, email us at ','Ứng dụng email sẽ mở với yêu cầu đã soạn sẵn, bạn bấm Gửi trong đó. Nếu không mở, hãy gửi email tới ')+'<a href="mailto:'+MAIL+'">'+MAIL+'</a>.';
    translate();
  }

  /* add-to-cart buttons */
  function add(k,n){var c=load(); c[k]=Math.min(999,(c[k]||0)+(n||1)); save(c); refreshBadge(); if(badge){badge.classList.remove('pop'); void badge.offsetWidth; badge.classList.add('pop');}}
  function flavorOf(href){var m=/flavor=([a-z-]+)/.exec(href||''); return m&&F[m[1]]?m[1]:null;}
  function btn(k,cls){var b=document.createElement('button'); b.type='button'; b.className=cls; b.setAttribute('data-k',k);
    b.innerHTML=t('Add to cart','Thêm vào giỏ'); return b;}
  function flash(b){var old=b.innerHTML; b.innerHTML=t('Added','Đã thêm'); b.classList.add('done'); translate2(b); setTimeout(function(){b.innerHTML=old; b.classList.remove('done'); translate2(b);},1100);}
  function translate2(root){var D=window.MORISHU_I18N||{}; root.querySelectorAll('[data-en]').forEach(function(el){var en=el.getAttribute('data-en');L.forEach(function(x){if(D[x]&&D[x][en]) el.setAttribute('data-'+x,D[x][en]);});}); if(window.MorishuLang) window.MorishuLang.apply();}
  function addButtons(){
    document.querySelectorAll('.pl-card').forEach(function(card){
      if(card.querySelector('.card-add')) return;
      var a=card.querySelector('a.pl-img'),k=a&&flavorOf(a.getAttribute('href')); if(!k) return;
      var b=btn(k,'btn btn-outline card-add'); card.querySelector('.pl-body').appendChild(b);
    });
    var cta=document.querySelector('.pd-cta');
    if(cta&&!cta.querySelector('.pd-add')){
      var k=flavorOf(location.search); if(k){var b=btn(k,'btn btn-outline pd-add'); cta.insertBefore(b,cta.firstChild);}
    }
    var hit=document.querySelectorAll('.card-add,.pd-add'); hit.forEach(function(b){translate2(b);});
  }
  document.addEventListener('click',function(e){
    var b=e.target.closest('.card-add,.pd-add'); if(!b) return; e.preventDefault(); e.stopPropagation();
    add(b.getAttribute('data-k'),1); flash(b);
  });
  function init(){build(); addButtons();}
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  window.addEventListener('storage',refreshBadge);
})();
