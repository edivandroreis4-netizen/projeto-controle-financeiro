import { loadState, saveState, clearState } from './modules/storage.js';
import { formatCurrency, uid, categories, typeLabels, monthKey, safeText } from './modules/utils.js';
import { transactionSchema, goalSchema, investmentSchema, validate } from './modules/validators.js';
import { renderCharts } from './modules/charts.js';
import { exportPdf } from './modules/reports.js';

let state=loadState();
let selectedMonth=dayjs().format('YYYY-MM');
let projectionMonths=6;
let deferredPrompt=null;
const $=selector=>document.querySelector(selector);
const $$=selector=>[...document.querySelectorAll(selector)];

dayjs.locale('pt-br');

function setTheme(theme){
  state.theme=theme;
  document.documentElement.dataset.theme=theme;
  saveState(state);
  const toggle=$('#theme-toggle');
  if(toggle){
    toggle.innerHTML=theme==='dark'?'<i class="ph ph-sun" aria-hidden="true"></i>':'<i class="ph ph-moon" aria-hidden="true"></i>';
    toggle.setAttribute('aria-label',theme==='dark'?'Ativar tema claro':'Ativar tema escuro');
    toggle.title=theme==='dark'?'Ativar tema claro':'Ativar tema escuro';
  }
}
function currentTransactions(){ return state.transactions.filter(t=>monthKey(t.date)===selectedMonth); }
function totals(){ const tx=currentTransactions(); const income=tx.filter(t=>t.type==='income').reduce((s,t)=>s+t.value,0); const expense=tx.filter(t=>t.type==='expense').reduce((s,t)=>s+t.value,0); const investments=tx.filter(t=>t.type==='investment').reduce((s,t)=>s+t.value,0); return {tx,income,expense,investments,balance:income-expense-investments}; }
function renderSummary(){
  const {tx,income,expense,investments,balance}=totals();
  const committed=income>0?((expense+investments)/income)*100:0;
  const progressValue=Math.min(Math.max(committed,0),100);

  $('#total-income').textContent=formatCurrency(income);
  $('#total-expense').textContent=formatCurrency(expense);
  $('#total-investments').textContent=formatCurrency(investments);
  $('#current-balance').textContent=formatCurrency(balance);
  $('#income-count').textContent=`${tx.filter(t=>t.type==='income').length} lançamentos`;
  $('#expense-count').textContent=`${tx.filter(t=>t.type==='expense').length} lançamentos`;
  $('#investment-count').textContent=`${tx.filter(t=>t.type==='investment').length} aportes`;

  const alert=$('#financial-alert');
  alert.className='financial-alert';
  const progress=$('.budget-progress');
  progress.setAttribute('aria-valuenow',String(Math.round(progressValue)));
  $('#budget-progress-bar').style.width=`${progressValue}%`;
  $('#budget-progress-text').textContent=`${Math.round(committed)}% da renda comprometida`;

  if(!tx.length){
    alert.classList.add('financial-alert--neutral');
    $('#alert-title').textContent='Situação financeira';
    $('#alert-message').textContent='Cadastre suas movimentações para iniciar a análise.';
    $('#alert-badge').textContent='Neutro';
    $('#balance-status').textContent='Nenhuma movimentação no período';
  } else if(balance<0){
    alert.classList.add('financial-alert--danger');
    $('#alert-title').textContent='Saldo negativo';
    $('#alert-message').textContent=`Você está no vermelho em ${formatCurrency(Math.abs(balance))}. Revise os gastos do mês.`;
    $('#alert-badge').textContent='Crítico';
    $('#balance-status').textContent='Saldo negativo';
  } else if(income>0 && committed>=90){
    alert.classList.add('financial-alert--warning');
    $('#alert-title').textContent='Orçamento comprometido';
    $('#alert-message').textContent='Mais de 90% da receita mensal já foi comprometida.';
    $('#alert-badge').textContent='Atenção';
    $('#balance-status').textContent='Saldo positivo, porém baixo';
  } else {
    alert.classList.add('financial-alert--good');
    $('#alert-title').textContent='Situação saudável';
    $('#alert-message').textContent='Seu saldo está positivo no período selecionado.';
    $('#alert-badge').textContent='Positivo';
    $('#balance-status').textContent='Saldo positivo';
  }

  renderQuickOverview({tx,income,expense,investments,balance});
}

function renderQuickOverview({tx,income,expense,investments,balance}){
  const savingsRate=income>0?(balance/income)*100:0;
  $('#quick-savings').textContent=income>0?`${Math.round(savingsRate)}%`:'0%';

  const expenseGroups=tx
    .filter(transaction=>transaction.type==='expense')
    .reduce((groups,transaction)=>{
      groups[transaction.category]=(groups[transaction.category]||0)+transaction.value;
      return groups;
    },{});
  const largestCategory=Object.entries(expenseGroups).sort((a,b)=>b[1]-a[1])[0];
  $('#quick-largest-expense').textContent=largestCategory?(categories[largestCategory[0]]||largestCategory[0]):'Sem dados';

  const goalPercentages=state.goals
    .filter(goal=>goal.target>0)
    .map(goal=>Math.min((goal.current/goal.target)*100,100));
  const averageGoal=goalPercentages.length
    ? goalPercentages.reduce((sum,value)=>sum+value,0)/goalPercentages.length
    : 0;
  $('#quick-goal-progress').textContent=`${Math.round(averageGoal)}% concluída`;

  const orderedDates=tx.map(transaction=>transaction.date).sort();
  const today=dayjs().format('YYYY-MM-DD');
  const nextDate=orderedDates.find(date=>date>=today)||orderedDates.at(-1);
  $('#quick-next-date').textContent=nextDate?dayjs(nextDate).format('DD/MM'):'Sem data';
}

function renderTransactions(){ const type=$('#type-filter').value; const category=$('#category-filter').value; const filtered=currentTransactions().filter(t=>(type==='all'||t.type===type)&&(category==='all'||t.category===category)).sort((a,b)=>b.date.localeCompare(a.date)); $('#transactions-list').innerHTML=filtered.map(t=>`<tr><td><strong>${safeText(t.description)}</strong></td><td>${categories[t.category]||safeText(t.category)}</td><td>${dayjs(t.date).format('DD/MM/YYYY')}</td><td><span class="badge">${typeLabels[t.type]}</span></td><td class="align-right ${t.type==='income'?'amount--positive':'amount--negative'}">${t.type==='income'?'+':'-'} ${formatCurrency(t.value)}</td><td><button class="delete-button" data-delete-transaction="${t.id}" type="button" aria-label="Excluir ${safeText(t.description)}">Excluir</button></td></tr>`).join(''); $('#empty-transactions').hidden=filtered.length>0; }
function renderGoals(){ $('#goals-grid').innerHTML=state.goals.map(g=>{const pct=Math.min((g.current/g.target)*100,100);return `<article class="panel goal-card"><div class="card-row"><div><p class="eyebrow">Meta</p><h3>${safeText(g.name)}</h3></div><button class="delete-button" data-delete-goal="${g.id}" type="button">Excluir</button></div><strong>${formatCurrency(g.current)} de ${formatCurrency(g.target)}</strong><div class="progress" aria-label="${pct.toFixed(0)}% concluído"><span style="width:${pct}%"></span></div><small>${pct.toFixed(0)}% • prazo ${dayjs(g.deadline).format('DD/MM/YYYY')}</small></article>`}).join(''); $('#empty-goals').hidden=state.goals.length>0; }
function renderInvestments(){ $('#investments-grid').innerHTML=state.investments.map(i=>{const months=Math.max(dayjs().diff(dayjs(i.date),'month'),0);const projected=i.amount*Math.pow(1+i.annualRate/100,months/12);return `<article class="panel investment-card"><div class="card-row"><div><p class="eyebrow">Investimento</p><h3>${safeText(i.name)}</h3></div><button class="delete-button" data-delete-investment="${i.id}" type="button">Excluir</button></div><p>Aplicado: <strong>${formatCurrency(i.amount)}</strong></p><p>Estimativa atual: <strong>${formatCurrency(projected)}</strong></p><small>${i.annualRate.toFixed(2)}% a.a. • ${dayjs(i.date).format('DD/MM/YYYY')}</small></article>`}).join(''); $('#empty-investments').hidden=state.investments.length>0; }

let pendingProfilePhoto = null;
function renderProfile(){
  const name=(state.profile?.name || 'Usuário').trim() || 'Usuário';
  const photo=state.profile?.photo || '';
  const sidebarName=$('#sidebar-user-name');
  const mobileName=$('#mobile-user-name');
  if(sidebarName) sidebarName.textContent=name;
  if(mobileName) mobileName.textContent=name;

  ['#open-profile','#open-profile-mobile'].forEach(selector=>{
    const trigger=$(selector);
    if(!trigger) return;
    const oldAvatar=trigger.querySelector('.profile-avatar');
    if(oldAvatar) oldAvatar.remove();
    const avatar=document.createElement(photo ? 'img' : 'span');
    avatar.className=selector==='#open-profile-mobile'?'profile-avatar mobile-profile-avatar':'profile-avatar';
    if(photo){ avatar.src=photo; avatar.alt=`Foto de ${name}`; }
    else { avatar.textContent=name.charAt(0).toUpperCase(); avatar.setAttribute('aria-hidden','true'); }
    trigger.prepend(avatar);
  });
}
function openProfileEditor(){
  const name=state.profile?.name || 'Usuário';
  const photo=state.profile?.photo || '';
  $('#profile-name').value=name;
  pendingProfilePhoto=photo;
  updateProfilePreview(photo,name);
  openDialog('profile-dialog');
}
function updateProfilePreview(photo,name){
  const img=$('#profile-preview-image'); const placeholder=$('#profile-preview-placeholder');
  if(photo){img.src=photo;img.hidden=false;placeholder.hidden=true;}else{img.removeAttribute('src');img.hidden=true;placeholder.hidden=false;placeholder.textContent=(name||'U').trim().charAt(0).toUpperCase()||'U';}
}
function readImage(file){return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});}

function renderAll(){
  renderProfile();
  renderSummary();
  renderTransactions();
  renderGoals();
  renderInvestments();
  renderCharts(state.transactions,selectedMonth,projectionMonths);
  requestAnimationFrame(refreshIcons);
}
function showView(view){ $$('.view').forEach(v=>v.classList.toggle('is-active',v.dataset.viewPanel===view)); $$('[data-view]').forEach(b=>b.classList.toggle('is-active',b.dataset.view===view)); $('#page-title').textContent={dashboard:'Dashboard',transactions:'Transações',goals:'Metas',investments:'Investimentos',reports:'Relatórios'}[view]; window.scrollTo({top:0,behavior:'smooth'}); }
function openDialog(id){ const dialog=$(`#${id}`); dialog.showModal(); }
function closeDialog(id){ $(`#${id}`).close(); }
function syncCategories(){ const type=$('#transaction-type').value; const map={income:[['salary','Salário'],['extra','Receita extra']],expense:[['fixed','Despesa fixa'],['variable','Despesa variável'],['leisure','Lazer']],investment:[['investment','Investimento']]}; $('#transaction-category').innerHTML=map[type].map(([v,l])=>`<option value="${v}">${l}</option>`).join(''); }
function formData(form){ return Object.fromEntries(new FormData(form).entries()); }

window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();deferredPrompt=event;$('#install-app').classList.remove('is-hidden')});
$('#install-app').addEventListener('click',async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$('#install-app').classList.add('is-hidden')});
$$('[data-view]').forEach(button=>button.addEventListener('click',()=>showView(button.dataset.view)));
$$('[data-close]').forEach(button=>button.addEventListener('click',()=>closeDialog(button.dataset.close)));
$('#open-transaction').addEventListener('click',()=>openDialog('transaction-dialog')); $('#open-profile').addEventListener('click',openProfileEditor); $('#open-profile-mobile').addEventListener('click',openProfileEditor); $('#open-goal').addEventListener('click',()=>openDialog('goal-dialog')); $('#open-investment').addEventListener('click',()=>openDialog('investment-dialog'));
$('#theme-toggle').addEventListener('click',()=>setTheme(state.theme==='dark'?'light':'dark'));
$('#month-filter').value=selectedMonth; $('#month-filter').addEventListener('change',e=>{selectedMonth=e.target.value||dayjs().format('YYYY-MM');renderAll()});
$('#projection-period').addEventListener('change',e=>{projectionMonths=Number(e.target.value);renderCharts(state.transactions,selectedMonth,projectionMonths)});
$('#type-filter').addEventListener('change',renderTransactions); $('#category-filter').addEventListener('change',renderTransactions);
$('#transaction-type').addEventListener('change',syncCategories);

$('#profile-name').addEventListener('input',event=>updateProfilePreview(pendingProfilePhoto,event.target.value));
$('#profile-photo').addEventListener('change',async event=>{const file=event.target.files?.[0];if(!file)return;if(file.size>2*1024*1024){event.target.value='';Swal.fire({icon:'warning',title:'Imagem muito grande',text:'Escolha uma imagem de até 2 MB.'});return;}pendingProfilePhoto=await readImage(file);updateProfilePreview(pendingProfilePhoto,$('#profile-name').value);});
$('#remove-profile-photo').addEventListener('click',()=>{pendingProfilePhoto='';$('#profile-photo').value='';updateProfilePreview('', $('#profile-name').value);});
$('#profile-form').addEventListener('submit',event=>{event.preventDefault();const name=$('#profile-name').value.trim();if(name.length<2){$('#profile-name-error').textContent='Digite um nome com pelo menos 2 caracteres.';return;}$('#profile-name-error').textContent='';state.profile={name,photo:pendingProfilePhoto||''};saveState(state);closeDialog('profile-dialog');renderProfile();Swal.fire({icon:'success',title:'Perfil atualizado',timer:1300,showConfirmButton:false});});

$('#transaction-date').value=dayjs().format('YYYY-MM-DD'); $('#investment-form [name="date"]').value=dayjs().format('YYYY-MM-DD'); $('#goal-form [name="deadline"]').value=dayjs().add(6,'month').format('YYYY-MM-DD'); syncCategories();
$('#transaction-form').addEventListener('submit',event=>{event.preventDefault();const data=validate(transactionSchema,formData(event.currentTarget),event.currentTarget);if(!data)return;state.transactions.push({id:uid(),...data,value:Number(data.value)});saveState(state);event.currentTarget.reset();$('#transaction-date').value=dayjs().format('YYYY-MM-DD');syncCategories();closeDialog('transaction-dialog');renderAll();Swal.fire({icon:'success',title:'Transação salva',timer:1400,showConfirmButton:false})});
$('#goal-form').addEventListener('submit',event=>{event.preventDefault();const data=validate(goalSchema,formData(event.currentTarget),event.currentTarget);if(!data)return;state.goals.push({id:uid(),...data,target:Number(data.target),current:Number(data.current)});saveState(state);event.currentTarget.reset();closeDialog('goal-dialog');renderAll();Swal.fire({icon:'success',title:'Meta criada',timer:1400,showConfirmButton:false})});
$('#investment-form').addEventListener('submit',event=>{event.preventDefault();const data=validate(investmentSchema,formData(event.currentTarget),event.currentTarget);if(!data)return;state.investments.push({id:uid(),...data,amount:Number(data.amount),annualRate:Number(data.annualRate)});state.transactions.push({id:uid(),description:`Aporte: ${data.name}`,value:Number(data.amount),date:data.date,type:'investment',category:'investment'});saveState(state);event.currentTarget.reset();closeDialog('investment-dialog');renderAll();Swal.fire({icon:'success',title:'Investimento salvo',timer:1400,showConfirmButton:false})});
document.addEventListener('click',async event=>{const t=event.target;const mappings=[['deleteTransaction','transactions'],['deleteGoal','goals'],['deleteInvestment','investments']];for(const [datasetKey,collection] of mappings){const id=t.dataset?.[datasetKey];if(id){const result=await Swal.fire({icon:'warning',title:'Excluir registro?',text:'Esta ação não poderá ser desfeita.',showCancelButton:true,confirmButtonText:'Excluir',cancelButtonText:'Cancelar'});if(result.isConfirmed){state[collection]=state[collection].filter(item=>item.id!==id);saveState(state);renderAll()}return;}}});
$('#export-pdf').addEventListener('click',()=>{const {tx,income,expense,investments,balance}=totals();exportPdf({transactions:tx,month:selectedMonth,totalIncome:income,totalExpense:expense,totalInvestments:investments,balance})});
$('#clear-data').addEventListener('click',async()=>{const result=await Swal.fire({icon:'warning',title:'Limpar todos os dados?',text:'Transações, metas e investimentos serão removidos.',showCancelButton:true,confirmButtonText:'Limpar',cancelButtonText:'Cancelar'});if(result.isConfirmed){clearState();state=loadState();setTheme('light');renderAll();}});
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(console.error))}
setTheme(state.theme||'light');renderAll();
