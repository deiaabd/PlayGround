const defaults=[
 {name:'التخطيط لأهداف الأسبوع',time:'08:30',duration:25,category:'عمل',done:false},
 {name:'مراجعة التقرير الشهري',time:'09:30',duration:45,category:'عمل',done:false},
 {name:'جلسة مذاكرة لغة إنجليزية',time:'11:00',duration:60,category:'تعليم',done:true},
 {name:'تمرين صباحي',time:'13:30',duration:30,category:'صحة',done:false},
 {name:'قراءة ساعة هادئة',time:'18:00',duration:45,category:'شخصي',done:false}
];
let tasks=JSON.parse(localStorage.getItem('waqtTasks')||'null')||defaults;
let focusSeconds=25*60,focusRunning=false,focusInterval;
const save=()=>localStorage.setItem('waqtTasks',JSON.stringify(tasks));
const arabicDate=new Intl.DateTimeFormat('ar',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
dateLabel.textContent=arabicDate+'  •  الوقت الحقيقي';
function render(){
 const completed=tasks.filter(t=>t.done).length,pct=tasks.length?Math.round(completed/tasks.length*100):0;
 percent.textContent=pct+'%';progressText.textContent=`${completed} من ${tasks.length} مهمة مكتملة`;ringFill.style.strokeDashoffset=213.6-(213.6*pct/100);taskSummary.textContent=`لديك ${tasks.length-completed} مهام متبقية اليوم`;
 document.getElementById('completedStats').textContent=completed;completionRate.textContent=pct+'%';
 renderList(taskList,tasks);renderList(allTaskList,tasks);
 const next=tasks.find(t=>!t.done);nextTask.innerHTML=next?`<div class="focus-time">${next.duration}:00</div><b>${next.name}</b><small>${next.category} • ${next.time}</small>`:`<div class="focus-time">تم!</div><b>أنجزت جميع مهامك</b><small>رائع، خذ استراحة</small>`;
 timeline.innerHTML=tasks.slice(0,4).map(t=>`<div class="time-row"><time>${t.time}</time><div class="time-event"><b>${t.name}</b><small>${t.duration} دقيقة</small></div></div>`).join('');
}
function renderList(el,list){el.innerHTML=list.map((t,i)=>`<div class="task ${t.done?'done':''}"><button class="check" data-index="${i}" aria-label="إكمال المهمة">${t.done?'✓':''}</button><div class="task-info"><span class="task-name">${t.name}</span><span class="task-meta">${t.category} • ${t.duration} دقيقة</span></div><span class="task-time">${t.time}</span><span class="category ${t.category}">${t.category}</span><button class="dots" data-delete="${i}">⋮</button></div>`).join('')||'<div style="color:#999;padding:30px;text-align:center">لا توجد مهام بعد</div>'}
taskList.onclick=allTaskList.onclick=e=>{const c=e.target.closest('[data-index]'),d=e.target.closest('[data-delete]');if(c){let i=+c.dataset.index;tasks[i].done=!tasks[i].done;save();render()}if(d){tasks.splice(+d.dataset.delete,1);save();render()}};
document.querySelectorAll('.nav-item[data-view]').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav-item').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));document.getElementById(b.dataset.view+'View').classList.add('active');viewTitle.textContent={today:'صباح الخير، سارة',tasks:'قائمة المهام',focus:'جلسة تركيز',stats:'إحصاءات الإنتاجية'}[b.dataset.view]});
addTaskBtn.onclick=()=>modal.classList.add('open');closeModal.onclick=()=>modal.classList.remove('open');modal.onclick=e=>{if(e.target===modal)modal.classList.remove('open')};
taskForm.onsubmit=e=>{e.preventDefault();tasks.push({name:taskName.value,time:taskTime.value,duration:+taskDuration.value,category:taskCategory.value,done:false});save();taskName.value='';modal.classList.remove('open');render()};
startFocusBtn.onclick=()=>{document.querySelector('[data-view="focus"]').click();};
function updateTimer(){focusTimer.textContent=`${String(Math.floor(focusSeconds/60)).padStart(2,'0')}:${String(focusSeconds%60).padStart(2,'0')}`}
focusToggle.onclick=()=>{focusRunning=!focusRunning;focusToggle.textContent=focusRunning?'إيقاف مؤقت':'استئناف الجلسة';focusStatus.textContent=focusRunning?'أنت الآن تركّز':'جلسة متوقفّة';if(focusRunning){focusInterval=setInterval(()=>{if(focusSeconds>0){focusSeconds--;updateTimer()}else{clearInterval(focusInterval);focusRunning=false;focusToggle.textContent='ابدأ من جديد';focusStatus.textContent='أحسنت! أكملت الجلسة'}},1000)}else clearInterval(focusInterval)};
resetFocus.onclick=()=>{clearInterval(focusInterval);focusRunning=false;focusSeconds=25*60;updateTimer();focusToggle.textContent='ابدأ الجلسة';focusStatus.textContent='جلسة تركيز'};
themeBtn.onclick=()=>document.body.classList.toggle('dark');
const vals=[40,68,52,82,76,91,63],days=['السبت','الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة'];bars.innerHTML=vals.map((v,i)=>`<div class="bar-wrap"><div class="bar" style="height:${v}%"></div><small>${days[i]}</small></div>`).join('');
render();
