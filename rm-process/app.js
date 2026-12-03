(() => {
  'use strict';
  const STORAGE = 'swissam.rm-pg26sr-route.v1';
  const PHASES = [
    {id:'design',title:'Разработка и подготовка',num:'01'},
    {id:'delivery',title:'Проведение',num:'02'},
    {id:'followup',title:'Follow-up',num:'03'}
  ];
  // Методический маршрут — предложения к процессу, а не утверждённые компанией сроки.
  const PROG = {
    design: [
      ['goal','Зафиксировать целевую аудиторию, входной уровень и ожидаемые результаты программы.','До разработки'],
      ['outline','Согласовать учебный план, темы, последовательность, 18 занятий и календарь.','До старта'],
      ['staff','Сверить состав преподавателей, участие, договоры и гонорары.','До старта'],
      ['standards','Утвердить минимальные требования к презентациям, заданиям и артефактам.','До старта'],
      ['readiness','Собрать по каждому занятию три статуса: преподаватель, материалы, артефакты.','До старта'],
      ['intro','Собрать входные ожидания слушателей по каждому модулю.','До старта']
    ],
    delivery: [
      ['attendance','Установить, где фиксируются посещаемость, замены и переносы занятий.','Перед первым занятием'],
      ['monitor','Для каждого занятия сверять преподавателя, содержание и полученные результаты.','В течение потока'],
      ['feedback','Собирать обращения и вопросы слушателей по ходу программы.','После занятий']
    ],
    followup: [
      ['close','Проверить выдачу всех материалов, записей и заданий по 18 занятиям.','После завершения'],
      ['nps','Собрать итоговую оценку обучения и NPS; сохранить ответы.','После завершения'],
      ['transfer','Запланировать повторный опрос о применении знаний.','Через 2 месяца'],
      ['improve','Передать выводы и предложения по программе в следующий поток.','После анализа']
    ]
  };
  const LESSON = {
    design: [
      ['confirm','Получить у преподавателя подтверждение даты, темы и формата.','Роль: координатор · ориентир T–10'],
      ['outcome','Согласовать один конкретный результат занятия для участника.','Роль: преподаватель + методист · T–7'],
      ['materials','Получить и проверить презентацию, кейсы и раздаточные материалы.','Роль: преподаватель + координатор · T–5'],
      ['artifact','Подготовить шаблон задания/артефакта и критерии его проверки.','Роль: преподаватель + методист · T–5'],
      ['publish','Разместить материалы и задание по проверенным ссылкам для группы.','Роль: координатор · T–2'],
      ['notify','Отправить участникам анонс, время, ссылку и подготовительное задание.','Роль: координатор · T–1']
    ],
    delivery: [
      ['tech','Проверить Zoom, доступ преподавателя и рабочие материалы.','Роль: координатор · перед началом'],
      ['live','Провести занятие по согласованному содержанию.','Роль: преподаватель · T'],
      ['evidence','Зафиксировать посещаемость, вопросы и выполненную практику.','Роль: преподаватель + координатор · T'],
      ['record','Сохранить запись, ссылку и выданные в ходе занятия файлы.','Роль: координатор · T или T+1']
    ],
    followup: [
      ['send','Передать участникам запись, материалы и инструкцию по заданию.','Роль: координатор · T+1'],
      ['collect','Проверить получение или сдачу итогового артефакта.','Роль: куратор / преподаватель · по сроку задания'],
      ['survey','Собрать оценку занятия: результат, качество, вопросы и рекомендация.','Роль: координатор · T+1…T+3'],
      ['answers','Закрыть оставшиеся вопросы слушателей и дать обратную связь.','Роль: преподаватель / куратор · после занятия'],
      ['apply','Через 2 месяца запросить у группы пример применения изученного.','Роль: ДПО · T+60'],
      ['learn','Зафиксировать, что изменить в этом занятии в следующем потоке.','Роль: ДПО · после обратной связи']
    ]
  };
  const $ = sel => document.querySelector(sel);
  const esc = value => String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  function readState(){try{const v=JSON.parse(localStorage.getItem(STORAGE)||'{}');return {checked:v.checked&&typeof v.checked==='object'?v.checked:{},notes:v.notes&&typeof v.notes==='object'?v.notes:{}};}catch{return {checked:{},notes:{}};}}
  let state=readState(), data=null,selected=null;
  function saveState(){try{localStorage.setItem(STORAGE,JSON.stringify(state));}catch{toast('Браузер ограничил сохранение. Используйте экспорт JSON.');}}
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.handle);toast.handle=setTimeout(()=>el.classList.remove('show'),2800);}
  const key=(lesson,phase,id)=> (lesson ? 'lesson.'+lesson : 'program')+'.'+phase+'.'+id;
  const tasksIn = (lesson,phase)=>(lesson?LESSON:PROG)[phase];
  const countPhase=(phase)=>{
    const all=[...PROG[phase].map(t=>key(null,phase,t[0])),...data.lessons.flatMap(l=>LESSON[phase].map(t=>key(l.id,phase,t[0])))];
    return {done:all.filter(k=>state.checked[k]===true).length,total:all.length};
  };
  function doneForLesson(lesson){const all=PHASES.flatMap(p=>LESSON[p.id].map(t=>key(lesson.id,p.id,t[0])));return {done:all.filter(k=>state.checked[k]).length,total:all.length};}
  function htmlTask(phase,entry,lesson){const [id,label,desc]=entry,k=key(lesson?.id||null,phase,id);return `<label class="task ${state.checked[k]?'checked':''}"><input type="checkbox" data-check="${esc(k)}" ${state.checked[k]?'checked':''}><span><b>${esc(label)}</b><small class="due">${esc(desc)}</small></span></label>`;}
  function renderProgramme(){const host=$('#programTasks');host.innerHTML=PHASES.map(p=>`<div class="taskcol"><h3>${p.num}. ${p.title}</h3>${PROG[p.id].map(t=>htmlTask(p.id,t)).join('')}</div>`).join('');}
  function moduleName(l){return l.module.replace(/\s*·.*$/,'').trim();}
  function dateLabel(l){return `${l.day} ${l.month}`;}
  function renderList(){const term=$('#search').value.toLowerCase().trim(),mod=$('#moduleFilter').value;const filtered=data.lessons.filter(l=>(!term||`${l.title} ${l.teacher} ${l.module}`.toLowerCase().includes(term))&&(!mod||moduleName(l)===mod));$('#lessonsCount').textContent=filtered.length;$('#lessons').innerHTML=filtered.length?filtered.map(l=>{const d=doneForLesson(l),pct=Math.round(d.done/d.total*100);return `<button class="lesson-choice ${l.id===selected?'active':''}" data-lesson-id="${esc(l.id)}" type="button"><small>${esc(dateLabel(l))} · ${esc(l.module)}</small><strong>${esc(l.title)}</strong><span>${esc(l.teacher)} · ${d.done}/${d.total} отметок</span><i class="mini-progress"><i style="width:${pct}%"></i></i></button>`;}).join(''):'<p class="empty">Занятий по фильтру нет.</p>';}
  const statText={green:'Есть подтверждение / готово по данным сайта',yellow:'Требует проверки',red:'Нет или не найдено'};
  function renderLesson(){const l=data.lessons.find(x=>x.id===selected);if(!l){$('#lessonPanel').innerHTML='<p class="empty">Выберите занятие слева, чтобы открыть его маршрут.</p>';return;}
    const s=l.statuses;const btns=[['teacher','Преподаватель'],['materials','Материалы'],['artifacts','Артефакты']].map(([k,label])=>`<a class="sourcebtn ${esc(s[k].state)}" href="${esc(s[k].link)}" target="_blank" rel="noopener" title="${esc(s[k].sourceText)}">${s[k].state==='green'?'✓':s[k].state==='yellow'?'◷':'−'} ${label} ↗</a>`).join('');
    const progress=doneForLesson(l);
    $('#lessonPanel').innerHTML=`<div class="lesson-top"><small>${esc(dateLabel(l))} 2026 · ${esc(l.module)}</small><h2>${esc(l.title)}</h2><p>${esc(l.teacher)} · ${esc(l.time)}</p><div class="sourcebuttons">${btns}</div><p class="note">Три кнопки открывают исходные карточки занятия и связанные материалы. Их цвет не зависит от галочек этого маршрута.</p></div>${PHASES.map(p=>`<section class="phase-content"><h3><span class="number">${p.num}</span> ${p.title}</h3>${LESSON[p.id].map(t=>htmlTask(p.id,t,l)).join('')}</section>`).join('')}<div class="checklist-status" id="lessonStat">По маршруту отмечено ${progress.done} из ${progress.total}. Неподтверждённое исполнение не считается просрочкой.</div><div class="commentbox"><label for="notes">Фактический результат, ссылка или открытый вопрос</label><textarea id="notes" data-note="${esc(l.id)}" placeholder="Например: получил презентацию; проверить чек-лист; ссылка на материалы…">${esc(state.notes[l.id]||'')}</textarea></div>`;
  }
  function renderProgress(){let done=0,total=0;for(const p of PHASES){const c=countPhase(p.id);done+=c.done;total+=c.total;$('#'+p.id+'Bar').style.width=(100*c.done/c.total)+'%';$('#'+p.id+'Stat').textContent=`${c.done} из ${c.total} отмечены`;}$('#wholePercent').textContent=Math.round(100*done/total)+'%';}
  function renderAll(){renderProgramme();renderList();renderLesson();renderProgress();}
  function reportText(){const lines=[`SWISSAM · РМ PG26SR · маршрут разработки, проведения и follow-up`,`Источник занятий: ${data.source}`,`Статус отметок: локальная копия пользователя, не общая база`,``];for(const phase of PHASES){const c=countPhase(phase.id);lines.push(`${phase.title}: ${c.done}/${c.total}`);}lines.push('');for(const l of data.lessons){const c=doneForLesson(l);const checked=PHASES.flatMap(p=>LESSON[p.id].filter(t=>state.checked[key(l.id,p.id,t[0])]).map(t=>p.title+': '+t[1]));lines.push(`${dateLabel(l)} · ${l.title} — ${c.done}/${c.total}`);if(checked.length)lines.push(...checked.map(s=>'  ✓ '+s));if(state.notes[l.id])lines.push('  Комментарий: '+state.notes[l.id]);}return lines.join('\n');}
  function download(name,contents,type){const blob=new Blob([contents],{type}),a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
  function onChange(e){if(e.target.matches('[data-check]')){state.checked[e.target.dataset.check]=e.target.checked;saveState();renderAll();}}
  document.addEventListener('change',onChange);
  document.addEventListener('input',e=>{if(e.target.id==='search'){renderList();return;}if(e.target.matches('[data-note]')){state.notes[e.target.dataset.note]=e.target.value;saveState();}});
  document.addEventListener('click',e=>{const btn=e.target.closest('[data-lesson-id]');if(btn){selected=btn.dataset.lessonId;location.hash='lesson='+encodeURIComponent(selected);renderList();renderLesson();}});
  async function main(){try{const res=await fetch('./lessons.json',{cache:'no-store'});if(!res.ok)throw Error('Список занятий: HTTP '+res.status);data=await res.json();if(data.lessons.length!==18)throw Error('Ожидалось 18 занятий, получено '+data.lessons.length);for(const m of [...new Set(data.lessons.map(moduleName))]){let opt=document.createElement('option');opt.value=m;opt.textContent=m;$('#moduleFilter').appendChild(opt)}$('#moduleFilter').addEventListener('change',renderList);let id=decodeURIComponent((location.hash.match(/lesson=([^&]+)/)||[])[1]||'');selected=data.lessons.some(l=>l.id===id)?id:data.lessons[0].id;renderAll();$('#programToggle').onclick=()=>{const el=$('#programTasks');el.hidden=!el.hidden;$('#programToggle').textContent=el.hidden?'Развернуть':'Свернуть';};$('#copySummary').onclick=async()=>{const text=reportText();try{await navigator.clipboard.writeText(text);toast('Отчёт скопирован');}catch{const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();toast('Отчёт скопирован');}};$('#exportJson').onclick=()=>{download('SWISSAM_RM_PG26SR_route.json',JSON.stringify({schema:1,program:'PG26SR',savedAt:new Date().toISOString(),state},null,2),'application/json');toast('Файл статусов подготовлен');};$('#importJson').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;try{const v=JSON.parse(await f.text());if(v.schema!==1||v.program!=='PG26SR'||!v.state||typeof v.state.checked!=='object')throw Error('Неверный формат экспорта');state={checked:v.state.checked||{},notes:v.state.notes||{}};saveState();renderAll();toast('Статусы загружены');}catch(err){toast('Импорт не выполнен: '+err.message);}e.target.value='';};}catch(err){$('#lessons').innerHTML='<p class="empty">Не удалось загрузить список занятий: '+esc(err.message)+'</p>';toast('Ошибка загрузки занятий');}}
  main();
})();
