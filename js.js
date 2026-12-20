const icon=name=>`<img class="icon" src="assets/icons/${name}.svg" alt="" aria-hidden="true">`;
const siteHeader=document.querySelector('.site-header');
if(siteHeader){
 const syncHeaderHeight=()=>document.documentElement.style.setProperty('--site-header-height',siteHeader.getBoundingClientRect().height+'px');
 if('ResizeObserver' in window)new ResizeObserver(syncHeaderHeight).observe(siteHeader);
 else addEventListener('resize',syncHeaderHeight);
 syncHeaderHeight();
}
if(document.querySelector('#hero-video')){
const video=document.querySelector('#hero-video');
const sound=document.querySelector('#sound-toggle');
const play=document.querySelector('#play-toggle');
// Fade with the portion of the video visible below the sticky header.
function fadeAudio(){
 const rect=video.getBoundingClientRect();
 const viewportTop=Math.max(0,siteHeader?.getBoundingClientRect().bottom||0);
 const visibleHeight=Math.max(0,Math.min(rect.bottom,innerHeight)-Math.max(rect.top,viewportTop));
 const availableHeight=Math.max(0,Math.min(rect.height,innerHeight-viewportTop));
 const visible=document.hidden||!availableHeight?0:Math.min(1,visibleHeight/availableHeight);
 video.volume=visible*visible*(3-2*visible);
}
let audioFrame=0;
function scheduleAudioFade(){
 if(!audioFrame)audioFrame=requestAnimationFrame(()=>{audioFrame=0;fadeAudio()});
}
addEventListener('scroll',scheduleAudioFade,{passive:true});
addEventListener('resize',scheduleAudioFade);
addEventListener('pageshow',scheduleAudioFade);
document.addEventListener('visibilitychange',fadeAudio);
if('ResizeObserver' in window){
 const audioLayoutObserver=new ResizeObserver(scheduleAudioFade);
 audioLayoutObserver.observe(video);
 if(siteHeader)audioLayoutObserver.observe(siteHeader);
}
fadeAudio();
function syncMedia(){
 const paused=video.paused;
 sound.setAttribute('aria-pressed',String(!video.muted));
 sound.innerHTML=icon(video.muted?'volume_off':'volume_up')+`<span>${video.muted?'Sound off — tap to listen':'Sound on'}</span>`;
 play.innerHTML=icon(paused?'play_arrow':'pause')+'<span class="play-label">Play video</span>';
 play.toggleAttribute('data-paused',paused);
 play.setAttribute('aria-label',paused?'Play background video':'Pause background video');
}
sound.addEventListener('click',()=>{
 video.muted=!video.muted;
 resumeOnView=true;
 if(video.paused)video.play().catch(syncMedia);
 syncMedia();
});
play.addEventListener('click',()=>{
 resumeOnView=video.paused;
 if(resumeOnView)video.play().catch(syncMedia);
 else video.pause();
 syncMedia();
});
video.addEventListener('play',syncMedia);
video.addEventListener('pause',syncMedia);
video.addEventListener('volumechange',syncMedia);

const mobileHero=matchMedia('(max-width: 650px)');
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
let resumeOnView=true;
let heroVisible=false;
let mobileSource=mobileHero.matches;
video.defaultMuted=true;
video.muted=true;
video.playsInline=true;

function attemptAutoplay(){
 if(!resumeOnView||!heroVisible||document.hidden||reducedMotion.matches||!video.muted||!video.paused)return;
 video.play().catch(syncMedia);
}
function setHeroVisibility(visible){
 heroVisible=visible;
 const launcher=document.querySelector('.contact-launcher');
 if(launcher&&!launcher.contains(document.activeElement))launcher.toggleAttribute('data-hero-visible',visible);
 if(visible)attemptAutoplay();
 else if(video.muted&&!video.paused)video.pause();
}
if('IntersectionObserver' in window){
 new IntersectionObserver(([entry])=>setHeroVisibility(entry.isIntersecting),{threshold:0.05}).observe(video);
}else{
 requestAnimationFrame(()=>setHeroVisibility(true));
}
document.addEventListener('visibilitychange',attemptAutoplay);
addEventListener('pageshow',attemptAutoplay);
reducedMotion.addEventListener('change',()=>{
 if(reducedMotion.matches)video.pause();
 else attemptAutoplay();
});
video.addEventListener('error',()=>{
 if(!mobileSource)return;
 mobileSource=false;
 video.src=video.dataset.desktopSrc;
 attemptAutoplay();
});
video.src=mobileSource?video.dataset.mobileSrc:video.dataset.desktopSrc;
syncMedia();


}
const reviews=[{"author":"Jennie Peng","text":"ABSOLUTELY RECOMMEND! I found my old iPhone XS Max, which had a broken back glass and front screen leaking. I visited three other stores, but they don’t have parts for such an old phone. However, the boss here found one for me and fixed it really fast! I thought it would take 2- 3 days, because he had to buy the parts for the phone. I drop the phone in the afternoon and the very second morning, he informed me to pick up the phone. The boss is really nice and patient!","full":true,"photos":[{"src":"assets/reviews/jennie-iphone-front.png","alt":"iPhone XS Max front from Jennie Peng’s review"},{"src":"assets/reviews/jennie-iphone-back.png","alt":"iPhone XS Max back from Jennie Peng’s review"}]},{"author":"Jacob Anderson","text":"Had a great experience replacing my shattered s21 ultra screen. Nacho was friendly, professional, and offered great value. I will return.","full":true,"photos":[{"src":"assets/reviews/jacob-samsung-cracked-screen.png","alt":"Samsung S21 Ultra cracked screen from Jacob Anderson’s review"},{"src":"assets/reviews/jacob-samsung-back-workbench.png","alt":"Samsung S21 Ultra back on a workbench from Jacob Anderson’s review"},{"src":"assets/reviews/jacob-samsung-front.png","alt":"Samsung S21 Ultra front on a countertop from Jacob Anderson’s review"},{"src":"assets/reviews/jacob-samsung-back.png","alt":"Samsung S21 Ultra back on a countertop from Jacob Anderson’s review"}]},{"author":"Laura Jones","text":"Wonderful experience. Very affordable and didn't charge a crazy diagnostic fee. Service was complete in less than 2 hours. We will definitely use for all electronic repairs.","full":true,"photos":[]}];
const carousel=document.querySelector('.review-carousel-section');
if(carousel){
 const grid=carousel.querySelector('.carousel-cards'),modal=document.querySelector('.review-popup');let current=0,lastTrigger=null;
 const clamp=i=>Math.max(0,Math.min(reviews.length-1,i));
 const stars=()=>Array.from({length:5},()=>icon('star')).join('');
 function reviewPhotos(r,linked=false){const gallery=document.createElement('div');gallery.className='review-photos';for(const photo of r.photos){const img=document.createElement('img');img.src=photo.src;img.alt=photo.alt;img.loading='lazy';img.width=250;img.height=250;if(linked){const a=document.createElement('a');a.href=photo.src;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Open photo: '+photo.alt);a.append(img);gallery.append(a)}else gallery.append(img)}return gallery}
 function showReview(i){current=clamp(i);const r=reviews[current];modal.querySelector('#popup-author').textContent=r.author;modal.querySelector('.popup-review').textContent='“'+r.text+'”';modal.querySelector('.popup-label').textContent=r.full?'Google review':'Google review excerpt';modal.querySelector('.popup-stars').innerHTML=stars();modal.querySelector('.popup-photos').replaceChildren(reviewPhotos(r,true));modal.querySelector('.popup-content').scrollTop=0;modal.querySelector('.popup-prev').disabled=current===0;modal.querySelector('.popup-next').disabled=current===reviews.length-1;modal.querySelector('.popup-counter').textContent=(current+1)+' of '+reviews.length}
 function openReview(i,trigger){lastTrigger=trigger;showReview(i);modal.showModal();modal.focus({preventScroll:true});document.body.style.overflow='hidden'}
 function render(){grid.replaceChildren();for(let i=0;i<reviews.length;i++){const r=reviews[i],b=document.createElement('button');b.type='button';b.className='customer-note';b.setAttribute('aria-label','Read review by '+r.author);const st=document.createElement('span');st.className='note-stars';st.setAttribute('aria-label','5 out of 5 stars');st.innerHTML=stars();const quote=document.createElement('p');quote.className='review-quote';quote.textContent='“'+r.text+'”';const author=document.createElement('strong');author.textContent=r.author;const source=document.createElement('span');source.className='note-source';source.innerHTML='Open review '+icon('open_in_new');const provider=document.createElement('span');provider.className='review-provider';const logo=document.createElement('img');logo.className='review-google-logo';logo.src='assets/icons/google-logo.svg';logo.alt='Google';logo.width=74;logo.height=24;provider.append(logo,st);b.append(provider,quote);if(r.photos.length)b.append(reviewPhotos(r));b.append(author,source);b.addEventListener('click',()=>openReview(i,b));grid.append(b)}}
 modal.querySelector('.popup-prev').addEventListener('click',()=>showReview(current-1));modal.querySelector('.popup-next').addEventListener('click',()=>showReview(current+1));modal.querySelector('.popup-close').addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>{document.body.style.overflow='';if(lastTrigger?.isConnected)lastTrigger.focus()});
 modal.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();showReview(current+1)}else if(e.key==='ArrowLeft'){e.preventDefault();showReview(current-1)}});
 modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
 document.querySelectorAll('.open-reviews').forEach(b=>b.addEventListener('click',()=>openReview(0,b)));render();
}


// The floating mascot and label share one accessible contact trigger.
(function initContactWidget(){
 if(document.querySelector('.contact-launcher'))return;
 document.body.insertAdjacentHTML('beforeend', `
  <button type="button" class="contact-launcher" aria-haspopup="dialog" aria-controls="contact-dialog" aria-expanded="false">
   <img src="assets/contact-mascot.png" width="300" height="300" alt="" aria-hidden="true">
   <span>Contact Us</span>
  </button>
  <dialog id="contact-dialog" class="contact-dialog" aria-labelledby="contact-dialog-title">
   <button type="button" class="contact-dialog-close" aria-label="Close contact popup" autofocus>&times;</button>
   <h2 id="contact-dialog-title">Contact Us</h2>
   <p>Need a repair? We're happy to help!</p>
   <div class="contact-options">
    <a class="contact-option contact-option-primary" href="tel:+17028980888"><span>Call us</span><strong>(702) 898-0888</strong></a>
    <a class="contact-option" href="sms:+17025615145"><span>Text us</span><strong>(702) 561-5145</strong></a>
   </div>
   <div class="contact-visit">
    <p>Mon–Sat: 10am–7pm · Sun: Closed<br>2777 W Craig Rd, Ste. 102<br>North Las Vegas, NV 89032</p>
    <a class="contact-directions" href="https://www.google.com/maps/dir/?api=1&amp;destination=2777+W+Craig+Rd+Ste+102+North+Las+Vegas+NV+89032" target="_blank" rel="noopener noreferrer">Get directions</a>
   </div>
  </dialog>`);
 const launcher=document.querySelector('.contact-launcher');
 const dialog=document.querySelector('#contact-dialog');
 let previousOverflow='';
 launcher.addEventListener('click',()=>{
  if(dialog.open)return;
  previousOverflow=document.body.style.overflow;
  dialog.showModal();
  document.body.style.overflow='hidden';
  launcher.setAttribute('aria-expanded','true');
 });
 dialog.querySelector('.contact-dialog-close').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',event=>{
  if(event.target!==dialog)return;
  const rect=dialog.getBoundingClientRect();
  if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();
 });
 dialog.addEventListener('close',()=>{
  document.body.style.overflow=previousOverflow;
  launcher.setAttribute('aria-expanded','false');
  launcher.focus({preventScroll:true});
 });
})();
/* Animated profile shortcut without loading Instagram until the link is opened. */
(function initInstagramTab(){
 if(document.querySelector('.instagram-tab'))return;
 document.body.insertAdjacentHTML('beforeend', `
  <aside class="instagram-tab" aria-label="iPhone Doctor on Instagram">
   <button type="button" class="instagram-tab-toggle" aria-label="Open Instagram tab" aria-expanded="false" aria-controls="instagram-tab-panel">
    <svg class="ig-camera" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true" focusable="false"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>
    <svg class="ig-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18"/></svg>
   </button>
   <div id="instagram-tab-panel" class="instagram-tab-panel" aria-hidden="true" inert>
    <span>Instagram</span>
    <strong>@nachothephoneplug</strong>
    <a class="instagram-tab-link" href="https://www.instagram.com/nachothephoneplug?lqvp=MWtyd3oyZTNzM3FjaA==" target="_blank" rel="noopener noreferrer">
     View profile <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6 18 18 6M8 6h10v10"/></svg>
    </a>
   </div>
  </aside>`);
 const tab=document.querySelector('.instagram-tab');
 const toggle=tab.querySelector('.instagram-tab-toggle');
 const panel=tab.querySelector('#instagram-tab-panel');
 const link=panel.querySelector('a');
 function setOpen(open){
  tab.classList.toggle('is-open',open);
  toggle.setAttribute('aria-expanded',String(open));
  toggle.setAttribute('aria-label',open?'Close Instagram tab':'Open Instagram tab');
  panel.setAttribute('aria-hidden',String(!open));
  panel.toggleAttribute('inert',!open);
  link.tabIndex=open?0:-1;
 }
 setOpen(false);
 toggle.addEventListener('click',()=>setOpen(!tab.classList.contains('is-open')));
 document.addEventListener('click',event=>{
  if(tab.classList.contains('is-open')&&!tab.contains(event.target))setOpen(false);
 });
 document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&tab.classList.contains('is-open')){
   const restore=tab.contains(document.activeElement);
   setOpen(false);
   if(restore)toggle.focus({preventScroll:true});
  }
 });
})();
