const $=s=>document.querySelector(s);
const taskList=$('#taskList');
let tasks=JSON.parse(localStorage.getItem('waqtTasks')||'null')||[
 {name:'مراجعة تقرير المشروع',category:'عمل',done:true,time:'مكتملة'},
 {name:'الرد على رسائل البريد',category:'عمل',done:true,time:'مكتملة'},
 {name:'قراءة فصلين من كتاب الإنتاجية',category:'دراسة',done:false,time:'45 دقيقة'},
 {name:'جلسة رياضة صباحية',category:'صحة',done:true,time:'30 دقيقة'},
 {name:'تحديث خطة الأسبوع',category:'عمل',done:false,time:'قبل 5:00 م'},
 {name:'التحضير للاجتماع',category:'عمل',done:true,time:'مكتملة'}
];
const colors={عمل:'#ff9a78',دراسة:'#7aa7d8',شخصي:'#9d87ce',صحة:'#57b8a5'};
function save(){localStorage.setItem('waqtTasks',JSON.stringify(tasks));}
function render(){
 taskList.innerHTML='';
 tasks.forEach((t,i)=>{const el=document.createElement('div');el.className='task'+(t.done?' done':'');el.innerHTML=`<button class="task-check" aria-label="تمت المهمة">${t.done?'✓':''}</button><div class="task-info"><div class="task-name">${t.name}</div><div class="task-meta"><span><i class="category-dot" style="background:${colors[t.category]}"></i>${t.category}</span><span>${t.time}</span></div></div><button class="task-more" aria-label="خيارات">•••</button>`;el.querySelector('.task-check').onclick=()=>{t.done=!t.done;t.time=t.done?'مكتملة':(t.category==='صحة'?'30 دقيقة':'45 دقيقة');save();render()};el.querySelector('.task-more').onclick=()=>{if(confirm('هل تريد حذف هذه المهمة؟')){tasks.splice(i,1);save();render()}};taskList.appendChild(el)});
 const done=tasks.filter(t=>t.done).length,total=tasks.length,pct=total?Math.round(done/total*100):0;
 $('#completedCount').textContent=done;$('#totalCount').textContent=total;$('#progressPercent').textContent=pct+'%';$('#progressRing').style.setProperty('--progress',pct);
}
render();
$('#addTaskBtn').onclick=()=>{$('#taskDialog').showModal();setTimeout(()=>$('#taskName').focus(),50)};
$('#bottomAddBtn').onclick=()=>{$('#taskDialog').showModal();setTimeout(()=>$('#taskName').focus(),50)};
$('#taskForm').onsubmit=e=>{if(e.submitter&&e.submitter.value==='cancel')return;if($('#taskName').value.trim()){tasks.push({name:$('#taskName').value.trim(),category:$('#taskCategory').value,done:false,time:'45 دقيقة'});save();render();$('#taskName').value='';$('#taskDialog').close()}};
const names={today:'صباح الخير، أحمد',calendar:'تقويمك',tasks:'جميع المهام',stats:'إحصاءاتك'};
document.querySelectorAll('.nav-item[data-view]').forEach(btn=>btn.onclick=()=>{document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));btn.classList.add('active');const view=btn.dataset.view;$('#viewTitle').textContent=names[view];if(view==='today'){$('.dashboard').hidden=false;$('#otherView').hidden=true}else{$('.dashboard').hidden=true;$('#otherView').hidden=false;$('#emptyTitle').textContent=names[view]}});
$('#themeBtn').onclick=()=>{document.body.classList.toggle('dark');if(document.body.classList.contains('dark')){$('#themeBtn').textContent='◐';document.documentElement.style.setProperty('--bg','#19202a');document.documentElement.style.setProperty('--card','#242d38');document.documentElement.style.setProperty('--text','#edf1f5');document.documentElement.style.setProperty('--line','#303943')}else{$('#themeBtn').textContent='☀';document.documentElement.style.setProperty('--bg','#f3f5f7');document.documentElement.style.setProperty('--card','#fff');document.documentElement.style.setProperty('--text','#20252d');document.documentElement.style.setProperty('--line','#edf0f3')}};
let seconds=25*60,run=false,interval;
function paintTimer(){const m=Math.floor(seconds/60),s=seconds%60;$('#timer').textContent=String(m).padStart(2,'0')+':'+String(s).padStart(2,'0')}
$('#timerToggle').onclick=()=>{run=!run;$('#timerIcon').textContent=run?'Ⅱ':'▶';$('#timerText').textContent=run?'إيقاف':'ابدأ';if(run){interval=setInterval(()=>{seconds--;paintTimer();if(seconds<=0){clearInterval(interval);run=false;seconds=25*60;paintTimer();$('#timerText').textContent='ابدأ';$('#timerIcon').textContent='▶';alert('أحسنت! انتهت جلسة التركيز.')}},1000)}else clearInterval(interval)};
$('#timerReset').onclick=()=>{clearInterval(interval);run=false;seconds=25*60;paintTimer();$('#timerText').textContent='ابدأ';$('#timerIcon').textContent='▶'};
const d=new Date();const days=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];const months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];$('#dateLabel').textContent=`${days[d.getDay()]}, ${d.getDate()} ${months[d.getMonth()]}`;
