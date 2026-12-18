(function(){
  var btns=document.querySelectorAll('#plCats button'),cards=document.querySelectorAll('.pl-card'),cnt=document.getElementById('plCount');
  function lang(){try{return localStorage.getItem('morishu-lang')||'en';}catch(e){return 'en';}}
  function count(n){cnt.textContent=lang()==='vi'?('Hiển thị '+n+' sản phẩm'):('Showing '+n+' product'+(n>1?'s':''));}
  var cur='all';
  function apply(cat){cur=cat;var n=0;cards.forEach(function(c){var s=cat==='all'||c.dataset.cat===cat;c.hidden=!s;if(s)n++;});btns.forEach(function(b){b.classList.toggle('active',b.dataset.cat===cat);});count(n);}
  btns.forEach(function(b){b.addEventListener('click',function(){apply(b.dataset.cat);});});
  apply('all');
  document.addEventListener('click',function(e){if(e.target.closest('.lang-switch'))setTimeout(function(){apply(cur);},50);});
})();
