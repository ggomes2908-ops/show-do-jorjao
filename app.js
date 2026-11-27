(() => {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const screens = ['home','pass','question','reveal','roulette-draw','roulette-choice','roulette-wheel','roulette-target','roulette-theme','roulette-impact','duel','results','battle-draft','battle-teams','battle-pass','battle-question','battle-reveal','battle-results'];
  const state = {players:[],playerIds:[],turnOrder:[],themes:[],rounds:10,questions:[],round:0,playerIndex:0,answers:[],scores:{},history:[],questionShownAt:0,roundPoints:{},lastResults:[],duelPlayers:[],duelQuestion:null,duelIndex:0,duelAnswers:[],duelUsed:[],duelWinner:null,careerSaved:false,displayedAnswers:[],duelDisplayedAnswers:[],scoreMode:'classic',gameFormat:'shared',roundQuestionMap:{},rouletteDone:false,roulettePlayer:null,rouletteSkipFinal:false,rouletteTheme:null,roulettePendingTarget:null,rouletteBusy:false,rouletteThemeAssignments:{},rouletteThemeSharedQuestion:null,currentDisplayedQuestion:null,roundResolved:false,passAdvanceBusy:false,nextRoundBusy:false};
  const teamBattle={active:false,teams:{A:[],B:[],C:[]},teamKeys:['A','B'],captains:{A:null,B:null},formation:'random',players:[],playerIds:[],questions:[],round:0,answers:[],scores:{A:0,B:0,C:0},roundScores:{A:0,B:0,C:0},history:[],scoreMode:'classic',questionShownAt:0,roundResolved:false,pickTeam:'A',draftPool:[],soloPlayer:null,teamNames:{A:'Equipe A',B:'Equipe B',C:'Equipe C'},answeringTeam:'A',gameFormat:'shared',roundTeams:[],roundTeamIndex:0,currentQuestions:{},winners:[]};
  const HISTORY_KEY='quizDaFirma.usedQuestions.v1';
  const CAREER_KEY='showDoJorjao.career.v2';
  const cloudConfig=window.SHOW_DO_JORJAO_CLOUD||{};
  const cloudReady=!!(cloudConfig.url&&cloudConfig.anonKey&&!String(cloudConfig.anonKey).includes('COLE_AQUI'));
  let cloudUsedIds=new Set();
  let cloudCareerCache=null;
  let officialPlayers=[];
  let activeProfilePlayer=null;
  let pendingAvatarFile=null;
  let readingTimer=null;
  const OFFICIAL_NAMES=['PH','MATHEUS','JORJÃO','CHARRA','GUSTAVO','YGOR','VINICIUS'];
  function readCareer(){try{return JSON.parse(localStorage.getItem(CAREER_KEY)||'{}')}catch{return {}}}
  function writeCareer(data){try{localStorage.setItem(CAREER_KEY,JSON.stringify(data))}catch{toast('Não foi possível salvar o histórico neste navegador.')}}
  function cloudHeaders(extra={}){const headers={'apikey':cloudConfig.anonKey,'Content-Type':'application/json',...extra};if(/^eyJ/.test(String(cloudConfig.anonKey||''))&&!headers.Authorization)headers.Authorization='Bearer '+cloudConfig.anonKey;return headers}
  async function cloudRequest(path,options={}){if(!cloudReady)throw new Error('Supabase não configurado');const response=await fetch((cloudConfig.url.endsWith('/') ? cloudConfig.url.slice(0,-1) : cloudConfig.url)+'/rest/v1/'+path,{...options,headers:cloudHeaders(options.headers||{})});if(!response.ok){const detail=await response.text().catch(()=>response.statusText);throw new Error('Supabase '+response.status+': '+detail)}if(response.status===204)return null;const raw=await response.text();return raw?JSON.parse(raw):null}
  async function loadCloudUsed(){if(!cloudReady)return false;try{const all=[];const pageSize=1000;for(let offset=0;;offset+=pageSize){const rows=await cloudRequest(`used_questions?select=question_id&order=question_id.asc&limit=${pageSize}&offset=${offset}`);if(!Array.isArray(rows))throw new Error('Resposta inválida ao consultar perguntas usadas.');all.push(...rows);if(rows.length<pageSize)break}cloudUsedIds=new Set(all.map(r=>String(r.question_id)));return true}catch(e){console.warn('Falha ao carregar perguntas usadas:',e);return false}}
  async function claimCloudQuestions(ids){if(!cloudReady)return false;try{const result=await cloudRequest('rpc/claim_questions',{method:'POST',body:JSON.stringify({p_question_ids:ids.map(String)})});if(result!==true)return false;saveUsedLocal(ids);ids.forEach(id=>cloudUsedIds.add(String(id)));return true}catch(e){console.warn('Falha ao reservar perguntas:',e);return false}}
  function getUsed(){try{return JSON.parse(localStorage.getItem(HISTORY_KEY)||'[]')}catch{return []}}
  function saveUsedLocal(ids){try{const all=[...new Set([...getUsed(),...ids])];localStorage.setItem(HISTORY_KEY,JSON.stringify(all))}catch{}}
  function careerMarkup(entries){if(!entries.length)return '<p class="privacy-note">Ainda não há partidas registradas. Jogue a primeira para inaugurar o Hall da Fama!</p>';return entries.slice(0,10).map(([name,s],i)=>{const accuracy=s.answered?Math.round(s.correct/s.answered*100):0;const badges=[];if((s.wins||0)>=1)badges.push('CAMPEÃO');if((s.bestStreak||0)>=5)badges.push('SEQUÊNCIA');if(accuracy>=80&&s.answered>=10)badges.push('PRECISÃO');if((s.games||0)>=10)badges.push('VETERANO');const player=officialPlayers.find(p=>p.display_name===name);const avatar=s.avatar_url||player?.avatar_url||'';return `<button type="button" class="ranking-row career-row rank-${i+1} profile-link" data-profile-id="${player?.id||''}" ${player?'':'disabled'}><span class="rank-number">${String(i+1).padStart(2,'0')}</span><span class="career-avatar">${avatar?`<img src="${escapeHTML(avatar)}" alt="">`:'<span>★</span>'}</span><span class="career-person"><span class="rank-name">${escapeHTML(name)}</span><span class="rank-stats">${s.wins||0} vitória(s) <span>·</span> ${accuracy}% de acerto <span>·</span> ${(s.games||0)} partida(s)</span><span class="career-badges">${badges.map(b=>`<span>${b}</span>`).join('')}</span></span><span class="rank-points">${s.points||0}</span><span class="rank-unit">PTS</span></button>`}).join('')}
  function renderCareer(){const data=cloudCareerCache||readCareer();const entries=Object.entries(data).sort((a,b)=>(b[1].wins||0)-(a[1].wins||0)||(b[1].points||0)-(a[1].points||0));['#career-stats','#career-stats-home'].forEach(sel=>{const el=$(sel);if(el)el.innerHTML=careerMarkup(entries)});}
  async function refreshCloudCareer(){if(!cloudReady){renderCareer();const status=$('#hall-status');if(status)status.textContent='Configure o Supabase para compartilhar o ranking entre dispositivos.';return}try{const players=await cloudRequest('players?select=id,display_name,is_official,avatar_url&order=display_name.asc');const stats=await cloudRequest('player_stats?select=player_id,games,wins,answered,correct,total_points,best_streak');const byId=new Map(stats.map(s=>[s.player_id,s]));cloudCareerCache={};players.filter(p=>p.is_official===true&&OFFICIAL_NAMES.includes(String(p.display_name||'').trim().toLocaleUpperCase('pt-BR'))).forEach(p=>{const s=byId.get(p.id)||{};cloudCareerCache[p.display_name]={games:s.games||0,wins:s.wins||0,answered:s.answered||0,correct:s.correct||0,points:s.total_points||0,bestStreak:s.best_streak||0,avatar_url:p.avatar_url||''}});renderCareer();const status=$('#hall-status');if(status)status.textContent='Hall da Fama global · sincronizado com a internet'}catch(e){console.warn('Falha ao carregar Hall da Fama:',e);renderCareer();const status=$('#hall-status');if(status)status.textContent='Não foi possível carregar o Hall da Fama. Verifique as permissões do Supabase.'}}
  async function loadOfficialPlayers(){if(!cloudReady){$('#official-roster').innerHTML='<p class="privacy-note">Configure o Supabase para carregar os jogadores.</p>';return}try{officialPlayers=await cloudRequest('players?select=id,display_name,is_official,avatar_url&is_official=eq.true&order=display_name.asc');officialPlayers=officialPlayers.filter(p=>OFFICIAL_NAMES.includes(String(p.display_name||'').trim().toLocaleUpperCase('pt-BR')));renderOfficialRoster();renderCareer()}catch(e){console.error(e);$('#official-roster').innerHTML='<p class="privacy-note">Não foi possível carregar os jogadores. Confira a conexão e as permissões.</p>'}}
  function avatarMarkup(url,name){return url?`<img src="${escapeHTML(url)}" alt="Foto de ${escapeHTML(name)}">`:`<span aria-hidden="true">${escapeHTML(String(name||'?').slice(0,1).toUpperCase())}</span>`}
  async function openPlayerProfile(playerId){
    if(!cloudReady){toast('Conecte o Supabase para abrir os perfis.');return}
    try{
      const player=officialPlayers.find(p=>String(p.id)===String(playerId))|| (await cloudRequest(`players?select=id,display_name,is_official,avatar_url&id=eq.${encodeURIComponent(playerId)}&limit=1`))[0];
      if(!player||player.is_official!==true){toast('Perfil oficial não encontrado.');return}
      activeProfilePlayer=player;pendingAvatarFile=null;
      const stats=(await cloudRequest(`player_stats?select=games,wins,answered,correct,total_points,best_streak&player_id=eq.${encodeURIComponent(player.id)}&limit=1`))[0]||{};
      const categoryStats=await cloudRequest(`player_category_stats?select=category,answered,correct,total_points,response_seconds&player_id=eq.${encodeURIComponent(player.id)}&order=category.asc`).catch(err=>{console.warn('Estatísticas por categoria ainda indisponíveis:',err);return []});
      const accuracy=stats.answered?Math.round((stats.correct||0)/stats.answered*100):0;
      const wins=stats.wins||0,games=stats.games||0;
      $('#profile-avatar').innerHTML=avatarMarkup(player.avatar_url,player.display_name);
      $('#profile-name').textContent=player.display_name;
      $('#profile-wins').textContent=wins;$('#profile-games').textContent=games;$('#profile-points').textContent=stats.total_points||0;$('#profile-accuracy').textContent=accuracy+'%';$('#profile-answered').textContent=`${stats.correct||0} acertos em ${stats.answered||0} respostas`;
      const achievements=[];if(wins)achievements.push('🏆 Primeiro título');if((stats.best_streak||0)>=5)achievements.push('🔥 Sequência de 5 acertos');if(accuracy>=80&&stats.answered>=10)achievements.push('🎯 Precisão acima de 80%');if(games>=10)achievements.push('⭐ Veterano · 10 partidas');
      $('#profile-achievements').innerHTML=achievements.length?achievements.map(x=>`<span class="profile-achievement">${escapeHTML(x)}</span>`).join(''):'<p class="privacy-note">As conquistas serão desbloqueadas conforme as partidas forem registradas.</p>';
      $('#profile-best-streak').textContent=stats.best_streak||0;
      const categoryBox=$('#profile-categories');
      if(categoryStats.length){categoryBox.innerHTML='<div class="category-performance">'+categoryStats.map(item=>{const pct=item.answered?Math.round(item.correct/item.answered*100):0;return `<div class="category-performance-row"><span class="category-performance-name">${escapeHTML(item.category)}</span><strong class="category-performance-value">${pct}%</strong><div class="category-performance-track"><div class="category-performance-fill" style="width:${pct}%"></div></div><span class="category-performance-meta">${item.correct||0} acertos de ${item.answered||0} respostas · média de ${item.answered?(Number(item.response_seconds||0)/Number(item.answered)).toFixed(1):'0.0'}s por resposta</span></div>`}).join('')+'</div>';}else{categoryBox.innerHTML='<p class="privacy-note">Ainda não há respostas registradas por categoria. Jogue uma partida para começar a construir este histórico.</p>'}
      $('#profile-modal').hidden=false;document.body.classList.add('modal-open');
    }catch(e){console.error(e);toast('Não foi possível carregar esse perfil. Confira a conexão com o Supabase.')}
  }
  function closePlayerProfile(){ $('#profile-modal').hidden=true;document.body.classList.remove('modal-open');activeProfilePlayer=null;pendingAvatarFile=null;$('#profile-photo-input').value=''; }
  $('#career-stats-home').addEventListener('click',e=>{const btn=e.target.closest('[data-profile-id]');if(btn?.dataset.profileId)openPlayerProfile(btn.dataset.profileId)});
  $('#career-stats').addEventListener('click',e=>{const btn=e.target.closest('[data-profile-id]');if(btn?.dataset.profileId)openPlayerProfile(btn.dataset.profileId)});
  $('#profile-close').addEventListener('click',closePlayerProfile);
  $('#profile-modal').addEventListener('click',e=>{if(e.target===$('#profile-modal'))closePlayerProfile()});
  $('#profile-photo-input').addEventListener('change',e=>{const file=e.target.files?.[0];if(!file)return;if(!file.type.startsWith('image/')){toast('Escolha uma imagem válida.');return}if(file.size>8*1024*1024){toast('A imagem deve ter no máximo 8 MB.');e.target.value='';return}pendingAvatarFile=file;const reader=new FileReader();reader.onload=()=>{$('#profile-avatar').innerHTML=`<img src="${reader.result}" alt="Prévia da foto">`};reader.readAsDataURL(file)});
  $('#profile-save-photo').addEventListener('click',async()=>{
    if(!activeProfilePlayer||!pendingAvatarFile)return toast('Escolha uma foto primeiro.');
    const btn=$('#profile-save-photo');btn.disabled=true;btn.textContent='Salvando foto…';
    try{
      const file=pendingAvatarFile;const bitmap=await createImageBitmap(file);const size=Math.min(bitmap.width,bitmap.height);const canvas=document.createElement('canvas');canvas.width=600;canvas.height=600;const ctx=canvas.getContext('2d');ctx.drawImage(bitmap,(bitmap.width-size)/2,(bitmap.height-size)/2,size,size,0,0,600,600);const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',.86));if(!blob)throw new Error('Não foi possível processar a imagem.');
      const path=`${activeProfilePlayer.id}/avatar.webp`;const base=cloudConfig.url.replace(/\/$/,'');const uploadHeaders={apikey:cloudConfig.anonKey,'Content-Type':'image/webp','x-upsert':'true'};if(/^eyJ/.test(String(cloudConfig.anonKey||'')))uploadHeaders.Authorization='Bearer '+cloudConfig.anonKey;const upload=await fetch(`${base}/storage/v1/object/player-avatars/${path}`,{method:'POST',headers:uploadHeaders,body:blob});if(!upload.ok)throw new Error(await upload.text());
      const publicUrl=`${base}/storage/v1/object/public/player-avatars/${path}?v=${Date.now()}`;await cloudRequest(`players?id=eq.${encodeURIComponent(activeProfilePlayer.id)}`,{method:'PATCH',headers:{Prefer:'return=minimal'},body:JSON.stringify({avatar_url:publicUrl})});
      activeProfilePlayer.avatar_url=publicUrl;const idx=officialPlayers.findIndex(p=>p.id===activeProfilePlayer.id);if(idx>=0)officialPlayers[idx].avatar_url=publicUrl;if(cloudCareerCache?.[activeProfilePlayer.display_name])cloudCareerCache[activeProfilePlayer.display_name].avatar_url=publicUrl;
      $('#profile-avatar').innerHTML=avatarMarkup(publicUrl,activeProfilePlayer.display_name);pendingAvatarFile=null;$('#profile-photo-input').value='';renderCareer();toast('Foto atualizada para todos os dispositivos!');
    }catch(e){console.error(e);toast('Falha ao salvar a foto. Verifique se aplicou a configuração V16 no Supabase.')}finally{btn.disabled=false;btn.textContent='Salvar foto'}
  });
  function renderOfficialRoster(){const host=$('#official-roster');if(!host)return;host.innerHTML=officialPlayers.map(p=>`<button type="button" class="roster-player" data-player-id="${escapeHTML(p.id)}" data-player-name="${escapeHTML(p.display_name)}" aria-pressed="false"><span class="roster-check">＋</span><span>${escapeHTML(p.display_name)}</span></button>`).join('')}
  renderCareer();
  refreshCloudCareer();
  window.addEventListener('focus',refreshCloudCareer);
  let toastTimer;
  function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),2600)}
  function show(name){screens.forEach(s=>$('#screen-'+s).classList.toggle('active',s===name));window.scrollTo({top:0,behavior:'smooth'})}
  function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function shuffle(items){const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
  function playerRows(){return $$('#players .player-row')}
  function syncPlayerUI(){const rows=playerRows();$('#player-count').textContent=rows.length+' jogador'+(rows.length===1?'':'es');rows.forEach((r,i)=>{r.querySelector('.player-number').textContent=String(i+1).padStart(2,'0');r.querySelector('.remove-player').disabled=false})}
  function addPlayer(name='',id=''){if(playerRows().length>=10)return false;if(playerRows().some(r=>r.dataset.playerId===id&&id))return false;const row=document.createElement('div');row.className='player-row';row.dataset.playerId=id;row.innerHTML='<span class="player-number"></span><input maxlength="30" aria-label="Jogador" readonly><button type="button" class="remove-player" title="Remover jogador" aria-label="Remover jogador">×</button>';row.querySelector('input').value=name;$('#players').appendChild(row);syncPlayerUI();return true}
  function removePlayerById(id){const row=playerRows().find(r=>r.dataset.playerId===id);if(row){row.remove();syncPlayerUI();const btn=$(`#official-roster [data-player-id="${id}"]`);if(btn){btn.classList.remove('selected');btn.setAttribute('aria-pressed','false');btn.querySelector('.roster-check').textContent='＋'}}}
  $('#official-roster').addEventListener('click',e=>{const btn=e.target.closest('.roster-player');if(!btn)return;const id=btn.dataset.playerId;if(playerRows().some(r=>r.dataset.playerId===id)){removePlayerById(id)}else if(addPlayer(btn.dataset.playerName,id)){btn.classList.add('selected');btn.setAttribute('aria-pressed','true');btn.querySelector('.roster-check').textContent='✓'}});
  $('#players').addEventListener('click',e=>{if(e.target.matches('.remove-player')){const row=e.target.closest('.player-row');const id=row.dataset.playerId;row.remove();syncPlayerUI();if(id){const btn=$(`#official-roster [data-player-id="${id}"]`);if(btn){btn.classList.remove('selected');btn.setAttribute('aria-pressed','false');btn.querySelector('.roster-check').textContent='＋'}}}});
  $('#add-guest').addEventListener('click',()=>{const input=$('#guest-name');const name=input.value.trim();if(!name){toast('Digite o nome do convidado.');return}if(playerRows().length>=10){toast('O limite é de 10 jogadores.');return}if(playerRows().some(r=>r.querySelector('input').value.trim().toLocaleLowerCase('pt-BR')===name.toLocaleLowerCase('pt-BR'))){toast('Esse participante já foi selecionado.');return}const guestId='session-guest-'+(window.crypto?.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random().toString(16).slice(2));if(addPlayer(name,guestId)){input.value='';toast('Convidado adicionado somente nesta sessão!')}else toast('Não foi possível adicionar o convidado.')});
  loadOfficialPlayers();
  $('#themes').addEventListener('change',e=>{if(e.target.matches('input[type=checkbox]'))e.target.closest('.theme-card').classList.toggle('selected',e.target.checked);const all=$$('#themes input');$('#toggle-themes').textContent=all.every(x=>x.checked)?'Desmarcar todos':'Selecionar todos'});
  $('#toggle-themes').addEventListener('click',()=>{const all=$$('#themes input'),allChecked=all.every(x=>x.checked);all.forEach(x=>{x.checked=!allChecked;x.closest('.theme-card').classList.toggle('selected',!allChecked)});$('#toggle-themes').textContent=allChecked?'Selecionar todos':'Desmarcar todos'});
  function setRounds(n){state.rounds=Math.max(1,Math.min(20,n));$('#round-value').textContent=state.rounds}
  $('#round-minus').addEventListener('click',()=>setRounds(state.rounds-1));$('#round-plus').addEventListener('click',()=>setRounds(state.rounds+1));
  function conceptKey(q){const t=String(q.a[q.correct]||'').trim().toLowerCase();return t.length>6&&/[a-zà-ú]{4}/i.test(t)?q.category+'|'+t:null}
  function chooseQuestions(themes,count){
    const all=window.QUIZ_QUESTIONS;
    const bank=all.filter(q=>themes.includes(q.category));
    if(bank.length<count)return null;
    const used=new Set([...getUsed(),...cloudUsedIds].map(String));
    const usedKeys=new Set(all.filter(q=>used.has(String(q.id))).map(conceptKey).filter(Boolean));
    const fresh=bank.filter(q=>!used.has(String(q.id))&&!usedKeys.has(conceptKey(q)));
    const selected=[],selectedIds=new Set(),selectedKeys=new Set();
    const take=q=>{const k=conceptKey(q);if(selectedIds.has(String(q.id))||(k&&selectedKeys.has(k)))return false;selected.push(q);selectedIds.add(String(q.id));if(k)selectedKeys.add(k);return true};
    for(const theme of shuffle([...themes])){if(selected.length>=count)break;for(const q of shuffle(fresh.filter(x=>x.category===theme))){if(take(q))break}}
    for(const q of shuffle(fresh)){if(selected.length>=count)break;take(q)}
    return selected.length<count?null:shuffle(selected);
  }
  document.querySelectorAll('input[name="score-mode"]').forEach(r=>r.addEventListener('change',()=>{$$('.mode-card').forEach(c=>c.classList.toggle('selected',c.querySelector('input')?.checked))}));
  function syncModeCards(){
    $$('.game-mode-grid .mode-card,.game-format-grid .mode-card,.team-formation-grid .mode-card,.reading-mode-grid .mode-card').forEach(c=>c.classList.toggle('selected',!!c.querySelector('input')?.checked));
  }
  function selectedGameMode(){return document.querySelector('input[name="game-mode"]:checked')?.value||'solo'}
  function selectedGameFormat(){return document.querySelector('input[name="game-format"]:checked')?.value||'shared'}
  function updateQuestionCountLabel(){
    const isTeams=selectedGameMode()==='teams';
    const title=$('#round-setting-title'),description=$('#round-setting-description'),minus=$('#round-minus'),plus=$('#round-plus');
    if(title)title.textContent='Rodadas da partida';
    if(description)description.textContent=isTeams?(selectedGameFormat()==='shared'?'Cada equipe responde à mesma pergunta em cada rodada.':'Cada equipe recebe uma pergunta diferente em cada rodada.'):(selectedGameFormat()==='individual'?'Cada participante recebe uma pergunta diferente por rodada.':'Todos respondem à mesma pergunta, um por vez.');
    if(minus)minus.setAttribute('aria-label','Diminuir rodadas');if(plus)plus.setAttribute('aria-label','Aumentar rodadas');
  }
  document.querySelectorAll('input[name="game-mode"],input[name="game-format"],input[name="team-formation"],input[name="reading-mode"]').forEach(r=>r.addEventListener('change',()=>{
    syncModeCards();$('#team-battle-options').hidden=selectedGameMode()!=='teams';updateQuestionCountLabel();
  }));
  syncModeCards();$('#team-battle-options').hidden=selectedGameMode()!=='teams';updateQuestionCountLabel();

  function battleReset(){
    teamBattle.active=true;teamBattle.teams={A:[],B:[],C:[]};teamBattle.teamKeys=['A','B'];teamBattle.captains={A:null,B:null};teamBattle.players=[];teamBattle.playerIds=[];teamBattle.questions=[];teamBattle.round=0;teamBattle.answers=[];teamBattle.scores={A:0,B:0,C:0};teamBattle.roundScores={A:0,B:0,C:0};teamBattle.history=[];teamBattle.roundResolved=false;teamBattle.draftPool=[];teamBattle.soloPlayer=null;teamBattle.answeringTeam='A';
    teamBattle.scoreMode=document.querySelector('input[name="score-mode"]:checked')?.value||'classic';
    teamBattle.formation=document.querySelector('input[name="team-formation"]:checked')?.value||'random';
    teamBattle.teamNames={A:'Equipe A',B:'Equipe B',C:'Equipe C'};teamBattle.gameFormat=selectedGameFormat();teamBattle.roundTeams=[];teamBattle.roundTeamIndex=0;teamBattle.currentQuestions={};teamBattle.winners=[];
  }
  function battlePlayerStats(player){
    const index=teamBattle.players.indexOf(player),id=teamBattle.playerIds[index];
    const local=readCareer()[id]||{},cloud=(cloudCareerCache||{})[player]||{};
    const answered=Number(cloud.answered??local.answered)||0,correct=Number(cloud.correct??local.correct)||0;
    return {answered,correct,accuracy:answered?Math.round(correct/answered*100):0};
  }
  function battlePerformance(player){return battlePlayerStats(player).accuracy}
  function battlePlayerAvatar(player){
    const index=teamBattle.players.indexOf(player),id=teamBattle.playerIds[index],official=officialPlayers.find(p=>String(p.id)===String(id)),local=readCareer()[id]||{},url=official?.avatar_url||local.avatar_url||'';
    return url?`<img class="battle-player-avatar" src="${escapeHTML(url)}" alt="Foto de ${escapeHTML(player)}" loading="lazy">`:`<span class="battle-player-avatar battle-player-avatar-fallback" aria-hidden="true">${escapeHTML(String(player||'?').trim().slice(0,1).toUpperCase())}</span>`;
  }
  function battlePlayerLine(player){const stats=battlePlayerStats(player);return `<span class="battle-player-line">${battlePlayerAvatar(player)}<span class="battle-player-meta"><b>${escapeHTML(player)}</b><small>${stats.accuracy}% de aproveitamento · ${stats.correct}/${stats.answered} acertos</small></span></span>`}
  function battleTeamName(team){return (teamBattle.teamNames?.[team]||`Equipe ${team}`).trim()}
  function battleScoreMarkup(){return teamBattle.teamKeys.map(k=>`<div class="battle-team-score"><strong>${escapeHTML(battleTeamName(k))}</strong><b>${teamBattle.scores[k]||0}</b><small>${teamBattle.teams[k].length} participante(s)</small></div>`).join('')}
  function battleAnimateDraw(title,names,duration=2200,finalText=''){
    const pool=names.length?names:['Sorteando'];
    return new Promise(resolve=>{
      let overlay=document.getElementById('battle-draw-overlay');
      if(!overlay){overlay=document.createElement('div');overlay.id='battle-draw-overlay';overlay.className='battle-draw-overlay';document.body.appendChild(overlay)}
      overlay.innerHTML=`<div class="battle-draw-card"><div class="eyebrow">SHOW DO JORJÃO</div><h2>${escapeHTML(title)}</h2><div class="battle-draw-name">Preparando...</div><div class="battle-draw-track"><span></span></div></div>`;
      overlay.classList.add('is-visible');const label=overlay.querySelector('.battle-draw-name');let ticks=0;
      const interval=setInterval(()=>{label.textContent=pool[ticks++%pool.length]},75);
      setTimeout(()=>{clearInterval(interval);label.textContent=finalText||pool[pool.length-1];overlay.classList.add('is-winner');setTimeout(()=>{overlay.classList.remove('is-visible','is-winner');resolve()},850)},duration);
    });
  }
  function splitRandomTeams(players){
    const shuffled=shuffle([...players]),teams={A:[],B:[],C:[]};
    if(shuffled.length%2){teams.C.push(shuffled.pop());teamBattle.soloPlayer=teams.C[0];teamBattle.teamKeys=['A','B','C']}
    else teamBattle.teamKeys=['A','B'];
    shuffled.forEach((player,index)=>teams[index%2===0?'A':'B'].push(player));return teams;
  }
  function isValidBattleTeams(teams,players){
    const assigned=[...(teams.A||[]),...(teams.B||[]),...(teams.C||[])];
    return !!teams.A?.length&&!!teams.B?.length&&assigned.length===players.length&&new Set(assigned).size===assigned.length&&players.every(player=>assigned.includes(player))&&((players.length%2===1)?teams.C?.length===1:!(teams.C||[]).length);
  }
  function calculateBattlePoints(correct,elapsed,mode){if(!correct)return 0;if(mode!=='speed')return 1;return elapsed<=5?3:elapsed<=10?2:1}
  function battleBegin(teams){
    if(!isValidBattleTeams(teams,teamBattle.players)){toast('A formação das equipes está incompleta. Revise a distribuição.');return}
    teamBattle.teams=teams;teamBattle.round=0;teamBattle.scores={A:0,B:0,C:0};teamBattle.history=[];battlePrepareRound();
  }
  function battleRenderTeamSetup(){
    const host=$('#battle-team-summary');
    host.innerHTML=teamBattle.teamKeys.map(k=>`<section class="draft-team-preview"><h3>${escapeHTML(k==='C'?'Equipe solo':`Equipe ${k}`)} · ${teamBattle.teams[k].length} participante(s)</h3><div class="battle-team-roster">${teamBattle.teams[k].map(battlePlayerLine).join('')}</div><label class="battle-team-name-label">Nome da equipe<input id="battle-final-name-${k}" maxlength="22" value="${escapeHTML(k==='A'?'Equipe A':k==='B'?'Equipe B':'Equipe C')}"></label></section>`).join('');
    show('battle-teams');
  }
  $('#battle-confirm-team-names').addEventListener('click',()=>{
    const names={};for(const k of teamBattle.teamKeys){names[k]=$(`#battle-final-name-${k}`)?.value.trim()||(k==='A'?'Equipe A':k==='B'?'Equipe B':'Equipe C')}
    if(new Set(Object.values(names).map(x=>x.toLocaleLowerCase('pt-BR'))).size!==Object.keys(names).length){toast('Cada equipe precisa ter um nome diferente.');return}
    teamBattle.teamNames=names;battleBegin(teamBattle.teams);
  });
  function battleQuestionFor(team){
    if(teamBattle.gameFormat==='shared')return teamBattle.questions[teamBattle.round];
    const teamIndex=teamBattle.teamKeys.indexOf(team);return teamBattle.questions[teamBattle.round*teamBattle.teamKeys.length+teamIndex];
  }
  function battlePrepareRound(){
    teamBattle.answers=[];teamBattle.roundResolved=false;teamBattle.roundScores={A:0,B:0,C:0};teamBattle.roundTeams=shuffle([...teamBattle.teamKeys]);teamBattle.roundTeamIndex=0;teamBattle.answeringTeam=teamBattle.roundTeams[0];
    $('#battle-round-label').textContent=`RODADA ${teamBattle.round+1} DE ${state.rounds}`;
    $('#battle-question-round').textContent=`RODADA ${teamBattle.round+1} DE ${state.rounds}`;
    $('#battle-question-number').textContent=`${teamBattle.round+1} / ${state.rounds}`;
    $('#battle-progress-bar').style.width=((teamBattle.round+1)/state.rounds*100)+'%';
    battleUpdatePass();show('battle-pass');
  }
  function battleUpdatePass(){
    const team=teamBattle.answeringTeam,roster=teamBattle.teams[team]||[];
    $('#battle-active-player').textContent=battleTeamName(team);
    $('#battle-team-label').textContent=roster.length===1?'Equipe formada por um único participante.':`${roster.length} integrantes · conversem e decidam uma resposta em conjunto.`;
    const avatar=$('#battle-pass-avatar');if(avatar)avatar.innerHTML=`<div class="battle-team-turn-avatars ${roster.length===1?'single':''}" aria-label="${roster.length} integrante(s) de ${escapeHTML(battleTeamName(team))}">${roster.map(battlePlayerAvatar).join('')}</div>`;
    $('#battle-score-mini').textContent=teamBattle.teamKeys.map(k=>`${battleTeamName(k)} ${teamBattle.scores[k]||0}`).join('  ·  ');const live=battleScoreMarkup();$('#battle-live-score-pass').innerHTML=live;$('#battle-live-score-question').innerHTML=live;
    $('#battle-turn-list').innerHTML=teamBattle.roundTeams.map(k=>`<span class="turn-chip ${k===team?'active':''} ${teamBattle.answers.some(a=>a.team===k)?'done':''}">${escapeHTML(battleTeamName(k))}</span>`).join('');
  }
  function battleShowQuestion(){
    const q=battleQuestionFor(teamBattle.answeringTeam);if(!q){toast('Não foi possível localizar a pergunta desta equipe.');return}
    $('#battle-question-category').textContent=q.category;$('#battle-question-text').textContent=q.q;$('#battle-answer-feedback').textContent=`Resposta da equipe: ${battleTeamName(teamBattle.answeringTeam)}`;
    const host=$('#battle-answer-options');host.innerHTML='';shuffle(q.a.map((text,index)=>({text,index}))).forEach((item,i)=>{const b=document.createElement('button');b.className='answer-option';b.innerHTML=`<span class="answer-letter">${'ABCD'[i]}</span><span>${escapeHTML(item.text)}</span>`;b.addEventListener('click',()=>battleSubmit(item.index));host.appendChild(b)});
    show('battle-question');teamBattle.questionShownAt=performance.now();
  }
  function battleSubmit(choice){
    if(teamBattle.roundResolved||teamBattle.answers.some(a=>a.team===teamBattle.answeringTeam))return;
    const team=teamBattle.answeringTeam,q=battleQuestionFor(team),elapsed=(performance.now()-teamBattle.questionShownAt)/1000,correct=choice===q.correct,points=calculateBattlePoints(correct,elapsed,teamBattle.scoreMode);
    teamBattle.answers.push({team,choice,correct,elapsed,points,questionId:q.id,question:q.q,category:q.category,correctAnswer:q.a[q.correct],explanation:q.explanation||''});$$('#battle-answer-options .answer-option').forEach(b=>b.disabled=true);
    $('#battle-answer-feedback').textContent='Resposta da equipe registrada!';setTimeout(()=>{
      teamBattle.roundTeamIndex++;
      if(teamBattle.roundTeamIndex<teamBattle.roundTeams.length){teamBattle.answeringTeam=teamBattle.roundTeams[teamBattle.roundTeamIndex];battleUpdatePass();show('battle-pass')}
      else battleReveal();
    },650);
  }
  function battleReveal(){
    if(teamBattle.roundResolved)return;teamBattle.roundResolved=true;
    teamBattle.answers.forEach(a=>{teamBattle.roundScores[a.team]+=a.points;teamBattle.scores[a.team]+=a.points});
    teamBattle.history.push({round:teamBattle.round+1,answers:teamBattle.answers.map(a=>({...a}))});
    const first=teamBattle.answers[0];$('#battle-reveal-answer').textContent='Rodada concluída';
    $('#battle-reveal-explanation').textContent='Confira as respostas e a pontuação de cada equipe nesta rodada.';
    $('#battle-round-score').innerHTML=battleScoreMarkup()+`<div class="battle-round-answer-list">${teamBattle.answers.map(a=>`<p><b>${escapeHTML(battleTeamName(a.team))}:</b> ${a.correct?'Acertou':'Errou'} · ${a.points>0?'+'+a.points+' ponto(s)':'0 ponto'}<br><span class="privacy-note">${escapeHTML(a.category)} — ${escapeHTML(a.question)}<br>Correta: ${escapeHTML(a.correctAnswer)}</span></p>`).join('')}</div>`;
    $('#battle-next-round').textContent=teamBattle.round+1>=state.rounds?'Ver resultado final →':'Próxima rodada →';show('battle-reveal');
  }
  function battleFinish(){
    const ordered=[...teamBattle.teamKeys].sort((a,b)=>(teamBattle.scores[b]||0)-(teamBattle.scores[a]||0)),top=teamBattle.scores[ordered[0]]||0,winners=ordered.filter(k=>(teamBattle.scores[k]||0)===top);teamBattle.winners=winners;
    const headline=winners.length>1?`EMPATE ENTRE ${winners.map(k=>battleTeamName(k)).join(' E ')}`:`${battleTeamName(winners[0]).toUpperCase()} VENCEU!`;
    $('#battle-winner').textContent=headline;$('#battle-winner').hidden=true;
    $('#battle-results-subtitle').textContent=`${state.rounds} rodadas · ${teamBattle.teamKeys.length} equipes · ${teamBattle.players.length} participantes · partida casual`;
    $('#battle-final-score').innerHTML=battleScoreMarkup();
    $('#battle-match-summary').innerHTML=`<h3>Resumo da partida</h3><p>${state.rounds} rodadas disputadas. ${teamBattle.gameFormat==='shared'?'Todas as equipes responderam às mesmas perguntas.':'Cada equipe recebeu perguntas diferentes em cada rodada.'}</p><div class="draft-team-previews">${teamBattle.teamKeys.map(k=>`<section class="draft-team-preview"><h4>${escapeHTML(battleTeamName(k))}</h4><div class="battle-team-roster">${teamBattle.teams[k].map(battlePlayerLine).join('')}</div></section>`).join('')}</div><h4>Respostas por rodada</h4><ol>${teamBattle.history.map(h=>`<li><b>Rodada ${h.round}</b><ul>${h.answers.map(a=>`<li>${escapeHTML(battleTeamName(a.team))}: ${a.correct?'acertou':'errou'} — ${escapeHTML(a.question)} <span class="privacy-note">(correta: ${escapeHTML(a.correctAnswer)})</span></li>`).join('')}</ul></li>`).join('')}</ol><p class="privacy-note">Partida casual: não altera Hall da Fama, XP, conquistas, ranking ou estatísticas individuais permanentes.</p>`;
    const photo=$('#battle-jorjao-photo'),line=$('#battle-jorjao-line'),placeholder=$('#battle-jorjao-placeholder'),button=$('#battle-reveal-winner');photo.src='jorjao-esqueceu.webp';photo.alt='Jorjão pensando no resultado';line.textContent='Calma, não esqueci o resultado não!';placeholder.classList.remove('sad-reveal','winner-reveal');button.hidden=false;show('battle-results');teamBattle.active=false;
  }
  $('#battle-reveal-winner').addEventListener('click',()=>{
    const box=$('#battle-jorjao-placeholder');box.classList.remove('sad-reveal');box.classList.add('winner-reveal');$('#battle-jorjao-photo').src='jorjao-lembrou.webp';$('#battle-jorjao-photo').alt='Jorjão lembrando o resultado da batalha';$('#battle-jorjao-line').textContent='Lembrei agora!';$('#battle-winner').hidden=false;$('#battle-reveal-winner').hidden=true;
  });
  async function startTeamBattle(names,ids,themes){
    battleReset();teamBattle.players=[...names];teamBattle.playerIds=[...ids];const teamCount=names.length%2?3:2,needed=state.rounds*(teamBattle.gameFormat==='individual'?teamCount:1),button=$('#start-game');button.disabled=true;button.textContent='Preparando batalha…';
    try{
      const ready=await loadCloudUsed();if(!ready)throw new Error('Não consegui consultar o histórico global. Verifique a internet.');
      let questions=chooseQuestions(themes,needed);if(!questions)throw new Error(`Não há perguntas inéditas suficientes. Este formato precisa de ${needed} perguntas para ${state.rounds} rodadas.`);
      let reserved=await claimCloudQuestions(questions.map(q=>q.id));if(!reserved){await loadCloudUsed();questions=chooseQuestions(themes,needed);if(questions)reserved=await claimCloudQuestions(questions.map(q=>q.id))}if(!reserved)throw new Error('As perguntas foram reservadas por outra partida. Tente novamente.');teamBattle.questions=questions;
      if(teamBattle.formation==='random'){
        const teams=splitRandomTeams(names),labels=teams.A.map(n=>`${n} · Equipe A`).concat(teams.B.map(n=>`${n} · Equipe B`),teams.C.map(n=>`${n} · Equipe C`));
        await battleAnimateDraw('Sorteando todos os participantes',labels,2800,'Equipes definidas!');teamBattle.teams=teams;battleRenderTeamSetup();
      }else{
        const pool=[...names];if(pool.length%2){const solo=pool.splice(Math.floor(Math.random()*pool.length),1)[0];teamBattle.teams.C=[solo];teamBattle.soloPlayer=solo;teamBattle.teamKeys=['A','B','C']}else teamBattle.teamKeys=['A','B'];
        const first=pool.splice(Math.floor(Math.random()*pool.length),1)[0],second=pool.splice(Math.floor(Math.random()*pool.length),1)[0];teamBattle.teams.A=[first];teamBattle.teams.B=[second];teamBattle.captains={A:first,B:second};teamBattle.draftPool=pool;
        await battleAnimateDraw('Sorteio dos cabeças de chave',shuffle([...names]),2500,`Capitães: ${first} e ${second}${teamBattle.soloPlayer?` · ${teamBattle.soloPlayer} fica na equipe solo`:''}`);
        teamBattle.pickTeam=Math.random()<.5?'A':'B';await battleAnimateDraw('Sorteio de quem escolhe primeiro',[`Equipe ${teamBattle.pickTeam}`,`Equipe ${teamBattle.pickTeam==='A'?'B':'A'}`],1200,`Equipe ${teamBattle.pickTeam} começa escolhendo`);battleRenderDraft();show('battle-draft');
      }
    }catch(error){toast(error.message||'Não foi possível iniciar a batalha.');teamBattle.active=false}
    finally{button.disabled=false;button.innerHTML='Começar partida <span>→</span>'}
  }
  function battleRenderDraft(){
    const host=$('#battle-draft-picks'),rosters=['A','B',...(teamBattle.teamKeys.includes('C')?['C']:[])].map(k=>`<section class="draft-team-preview"><h3>${escapeHTML(k==='C'?'Equipe solo':`Equipe ${k}`)} · ${teamBattle.teams[k].length} jogador(es)</h3><div class="battle-team-roster">${teamBattle.teams[k].map(battlePlayerLine).join('')||'<span class="privacy-note">Aguardando capitão</span>'}</div></section>`).join('');
    if(!teamBattle.draftPool.length){host.innerHTML=`<div class="draft-team-previews">${rosters}</div><p class="privacy-note">Todas as equipes estão formadas. Confira a escalação.</p><button id="battle-start-draft-match" class="btn btn-primary">Ver resumo das equipes →</button>`;$('#battle-start-draft-match').addEventListener('click',battleRenderTeamSetup);return}
    const team=teamBattle.pickTeam;host.innerHTML=`<div class="draft-team-previews">${rosters}</div><h2>Vez de ${escapeHTML(`Equipe ${team}`)}</h2><p>Capitão ${escapeHTML(teamBattle.captains[team])}, escolha um integrante.</p><div class="draft-player-grid">${teamBattle.draftPool.map(p=>`<button type="button" class="draft-player" data-player="${escapeHTML(p)}">${battlePlayerLine(p)}</button>`).join('')}</div>`;
    host.querySelectorAll('[data-player]').forEach(btn=>btn.addEventListener('click',()=>{const player=btn.dataset.player;if(!teamBattle.draftPool.includes(player))return;teamBattle.teams[team].push(player);teamBattle.draftPool=teamBattle.draftPool.filter(x=>x!==player);teamBattle.pickTeam=team==='A'?'B':'A';battleRenderDraft()}));
  }
  $('#battle-show-question').addEventListener('click',battleShowQuestion);
  $('#battle-back-pass').addEventListener('click',()=>{battleUpdatePass();show('battle-pass')});
  $('#battle-next-round').addEventListener('click',()=>{if(teamBattle.round+1>=state.rounds)battleFinish();else{teamBattle.round++;battlePrepareRound()}});
  $('#battle-cancel-draft').addEventListener('click',()=>{if(confirm('Cancelar a formação das equipes?')){teamBattle.active=false;show('home')}});$('#battle-back-team-setup').addEventListener('click',()=>show('battle-draft'));
  $('#battle-quit').addEventListener('click',()=>{if(confirm('Sair da batalha? O resultado parcial não será registrado.')){teamBattle.active=false;show('home')}});
  $('#battle-new-game').addEventListener('click',()=>show('home'));
  $('#start-game').addEventListener('click',async()=>{const rows=playerRows();const names=rows.map(r=>r.querySelector('input').value.trim());const playerIds=rows.map(r=>r.dataset.playerId);if(names.length<2){toast('Selecione pelo menos 2 jogadores.');return}if(names.some(n=>!n)||playerIds.some(id=>!id)){toast('Selecione os perfis dos participantes.');return}if(new Set(playerIds).size!==playerIds.length){toast('Um jogador não pode participar duas vezes.');return}const themes=$$('#themes input:checked').map(x=>x.value);if(!themes.length){toast('Selecione pelo menos um tema.');return}const gameMode=selectedGameMode(),gameFormat=selectedGameFormat();if(gameMode==='teams'){ if(new Set(names.map(n=>n.trim().toLocaleLowerCase('pt-BR'))).size!==names.length){toast('Na Batalha de Equipes, cada participante precisa ter um nome diferente.');return}await startTeamBattle(names,playerIds,themes);return}const needed=state.rounds*(gameFormat==='individual'?names.length:1);const startButton=$('#start-game');startButton.disabled=true;startButton.textContent='Preparando perguntas…';const historyReady=await loadCloudUsed();if(!historyReady){startButton.disabled=false;startButton.innerHTML='Começar partida <span>→</span>';toast('Não consegui consultar o histórico global. Verifique a internet.');return}let questions=chooseQuestions(themes,needed);if(!questions){startButton.disabled=false;startButton.innerHTML='Começar partida <span>→</span>';const bank=window.QUIZ_QUESTIONS.filter(q=>themes.includes(q.category));const used=new Set([...getUsed(),...cloudUsedIds]);const available=bank.filter(q=>!used.has(String(q.id))).length;toast(`Só existem ${available} perguntas inéditas nos temas escolhidos. Selecione mais temas ou reduza as rodadas.`);return}let reserved=await claimCloudQuestions(questions.map(q=>q.id));if(!reserved){await loadCloudUsed();questions=chooseQuestions(themes,needed);if(questions)reserved=await claimCloudQuestions(questions.map(q=>q.id))}if(!reserved){startButton.disabled=false;startButton.innerHTML='Começar partida <span>→</span>';toast('Outra partida pode ter reservado essas perguntas. Tente novamente.');return}state.careerSaved=false;state.players=names;state.playerIds=playerIds;state.turnOrder=[...names];state.themes=themes;state.questions=questions;state.gameFormat=gameFormat;state.roundQuestionMap={};state.round=0;state.playerIndex=0;state.scoreMode=document.querySelector('input[name="score-mode"]:checked')?.value||'classic';state.scores=Object.fromEntries(names.map(n=>[n,0]));state.history=[];state.roundPoints={};state.lastResults=[];state.duelWinner=null;state.rouletteDone=false;state.roulettePlayer=null;state.rouletteSkipFinal=false;state.rouletteTheme=null;state.rouletteBusy=false;state.rouletteThemeAssignments={};state.rouletteThemeSharedQuestion=null;state.currentDisplayedQuestion=null;startButton.disabled=false;startButton.innerHTML='Começar partida <span>→</span>';prepareRound();show('pass')});  function currentQ(){if(state.round===state.rounds-1&&state.rouletteTheme){const pool=state.questions.filter(q=>q.category===state.rouletteTheme);if(pool.length){if(state.gameFormat==='shared'){if(!state.rouletteThemeSharedQuestion)state.rouletteThemeSharedQuestion=pool[Math.floor(Math.random()*pool.length)];return state.rouletteThemeSharedQuestion}if(!state.rouletteThemeAssignments||!Object.keys(state.rouletteThemeAssignments).length){const assigned=shuffle(pool);state.rouletteThemeAssignments=Object.fromEntries(state.players.map((name,i)=>[name,assigned[i%assigned.length]]))}return state.rouletteThemeAssignments[state.turnOrder[state.playerIndex]]||state.roundQuestionMap[state.turnOrder[state.playerIndex]]}}return state.gameFormat==='individual'?state.roundQuestionMap[state.turnOrder[state.playerIndex]]:state.questions[state.round]}
  function prepareRound(){state.currentDisplayedQuestion=null;state.roundResolved=false;state.answers=[];if(state.round===0){const offset=Math.floor(Math.random()*state.players.length);state.turnOrder=[...state.players.slice(offset),...state.players.slice(0,offset)]}else{state.turnOrder=[...state.turnOrder.slice(1),state.turnOrder[0]]}if(state.gameFormat==='individual'){const start=state.round*state.players.length;const assigned=shuffle(state.questions.slice(start,start+state.players.length));state.roundQuestionMap=Object.fromEntries(state.players.map((name,i)=>[name,assigned[i]]))}else{state.roundQuestionMap={}}state.playerIndex=0;state.roundPoints={};$('#round-label').textContent=`RODADA ${state.round+1} DE ${state.rounds}`;$('#question-round').textContent=`RODADA ${state.round+1} DE ${state.rounds}`;$('#progress-bar').style.width=((state.round+1)/state.rounds*100)+'%';updatePassScreen()}
  function updatePassScreen(){const name=state.turnOrder[state.playerIndex];$('#active-player-name').textContent=name;const official=officialPlayers.find(p=>String(p.display_name||'').trim().toLocaleUpperCase('pt-BR')===String(name||'').trim().toLocaleUpperCase('pt-BR'));const avatar=$('#pass-avatar');if(avatar){if(official?.avatar_url){avatar.innerHTML=`<img src="${escapeHTML(official.avatar_url)}" alt="Foto de ${escapeHTML(name)}" loading="eager">`;const img=avatar.querySelector('img');img.addEventListener('error',()=>{avatar.innerHTML='<span aria-hidden="true">🤫</span>'},{once:true})}else{avatar.innerHTML='<span aria-hidden="true">🤫</span>'}}$('#score-mini').textContent=state.answers.length+' / '+state.players.length+' respostas';$('#turn-list').innerHTML=state.turnOrder.map((p,i)=>`<span class="turn-chip ${i<state.playerIndex?'done':''}">${i<state.playerIndex?'✓ ':''}${escapeHTML(p)}</span>`).join('');$('#show-question').textContent='Estou pronto para responder →';}
  function clearReadingTimer(){if(readingTimer){clearInterval(readingTimer);readingTimer=null}}
  function revealAnswerOptions(){clearReadingTimer();$('#reading-countdown').hidden=true;$('#answers').hidden=false;$('#question-foot-hint').textContent='Escolha uma alternativa';state.questionShownAt=performance.now()}
  function recordSkippedFinalTurn(player){
    if(state.answers.some(a=>a.player===player))return;
    const question=state.gameFormat==='individual'?state.roundQuestionMap[player]:(state.currentDisplayedQuestion||state.questions[state.round]);
    state.answers.push({player,choice:null,correct:false,elapsed:0,bonus:0,points:0,question,skipped:true,skipReason:'roulette'});
    state.roundPoints[player]=0;
  }
  $('#show-question').addEventListener('click',()=>{if(state.passAdvanceBusy||state.roundResolved)return;state.passAdvanceBusy=true;setTimeout(()=>{state.passAdvanceBusy=false},450);if(state.round===state.rounds-1&&state.turnOrder[state.playerIndex]===state.roulettePlayer&&state.rouletteSkipFinal){const skippedPlayer=state.turnOrder[state.playerIndex];recordSkippedFinalTurn(skippedPlayer);toast(skippedPlayer+' não participa desta rodada.');state.playerIndex++;if(state.playerIndex<state.turnOrder.length){updatePassScreen();show('pass')}else showReveal();return}clearReadingTimer();const q=currentQ();state.currentDisplayedQuestion=q;$('#question-number').textContent=String(state.round+1).padStart(2,'0')+' / '+String(state.rounds).padStart(2,'0');$('#question-category').textContent=q.category;$('#question-text').textContent=q.q;$('#answer-feedback').textContent='';$('#answers').innerHTML='';state.displayedAnswers=shuffle(q.a.map((text,originalIndex)=>({text,originalIndex})));state.displayedAnswers.forEach((item,i)=>{const b=document.createElement('button');b.className='answer-option';b.innerHTML=`<span class="answer-letter">${'ABCD'[i]}</span><span>${escapeHTML(item.text)}</span>`;b.addEventListener('click',()=>submitAnswer(item.originalIndex));$('#answers').appendChild(b)});show('question');const delay=Number(document.querySelector('input[name="reading-mode"]:checked')?.value||0);if(delay>0){let remaining=delay;$('#answers').hidden=true;$('#reading-countdown').hidden=false;$('#reading-countdown-number').textContent=remaining;$('#question-foot-hint').textContent='Leia com atenção. As alternativas serão liberadas em instantes.';readingTimer=setInterval(()=>{remaining--;$('#reading-countdown-number').textContent=remaining;if(remaining<=0)revealAnswerOptions()},1000)}else revealAnswerOptions()});
  function submitAnswer(choice){if(state.roundResolved||state.answers.some(a=>a.player===state.turnOrder[state.playerIndex]))return;const elapsed=(performance.now()-state.questionShownAt)/1000;const q=currentQ(),correct=choice===q.correct;const points=correct?(state.scoreMode==='speed'?(elapsed<=5?3:elapsed<=10?2:1):1):0;const bonus=Math.max(0,points-(correct?1:0));state.answers.push({player:state.turnOrder[state.playerIndex],choice,correct,elapsed,bonus,points,question:q});state.roundPoints[state.turnOrder[state.playerIndex]]=points;$$('#answers .answer-option').forEach(b=>{b.disabled=true});$('#answer-feedback').textContent='Resposta registrada! Passe o dispositivo ao próximo participante.';setTimeout(()=>{state.playerIndex++;if(state.playerIndex<state.turnOrder.length){updatePassScreen();show('pass')}else showReveal()},850)}
  $('#back-to-pass').addEventListener('click',()=>{clearReadingTimer();updatePassScreen();show('pass')});
  function showReveal(){
    // A revelação é idempotente: evita somar os pontos duas vezes em cliques/ callbacks duplicados.
    if(state.roundResolved)return;
    state.roundResolved=true;
    // Garante uma entrada por participante: nenhum efeito especial pode deixar lacunas.
    const ordered=state.turnOrder.map(player=>state.answers.find(a=>a.player===player)||({player,choice:null,correct:false,elapsed:0,bonus:0,points:0,question:state.gameFormat==='individual'?state.roundQuestionMap[player]:(state.currentDisplayedQuestion||state.questions[state.round]),skipped:true,skipReason:'missing'})).sort((a,b)=>Number(b.points||0)-Number(a.points||0)||Number(a.elapsed||0)-Number(b.elapsed||0));
    state.lastResults=ordered;ordered.forEach(a=>{state.scores[a.player]=(state.scores[a.player]||0)+(Number(a.points)||0)});state.history.push({question:state.gameFormat==='shared'?(state.currentDisplayedQuestion||state.questions[state.round]):null,answers:ordered});
    if(state.gameFormat==='individual'){
      $('#reveal-category').textContent='DESAFIO INDIVIDUAL · '+(state.round+1);
      $('#reveal-question-text').textContent='Cada participante recebeu uma pergunta diferente';
      $('#reveal-correct').textContent='Confira abaixo as perguntas, respostas corretas e explicações desta rodada.';
      $('#round-results').innerHTML=ordered.map(a=>`<div class="individual-reveal-card"><div class="individual-reveal-head"><strong>${escapeHTML(a.player)}</strong><span class="result-points">+${Number(a.points)||0} pts</span></div><p class="individual-reveal-question">${escapeHTML(a.question?.q||'Participação dispensada nesta rodada')}</p>${a.skipped?'<div class="individual-result-note is-wrong">Não jogou · sem penalidade</div>':`<div class="correct-answer">✓ ${escapeHTML(a.question.a[a.question.correct])}<br><small>${escapeHTML(a.question.explanation||'')}</small></div><div class="individual-result-note ${a.correct?'is-correct':'is-wrong'}">${a.correct?'Acertou':'Errou'} · ${Number(a.elapsed||0).toFixed(1)}s</div>`}</div>`).join('');
    }else{
      const q=state.currentDisplayedQuestion||state.questions[state.round];$('#reveal-category').textContent=q.category;$('#reveal-question-text').textContent=q.q;$('#reveal-correct').textContent='✓ '+q.a[q.correct]+' — '+q.explanation;
      $('#round-results').innerHTML=ordered.map(a=>`<div class="result-row ${a.correct?'':'missed'}"><span class="result-avatar">${escapeHTML(a.player.slice(0,1).toLocaleUpperCase('pt-BR'))}</span><span class="result-name">${escapeHTML(a.player)}</span><span class="result-detail">${a.skipped?'Não jogou · sem penalidade':a.correct?`Acertou · ${Number(a.elapsed||0).toFixed(1)}s`:'Errou'}</span><span class="result-points">+${Number(a.points)||0} pts</span></div>`).join('');
    }
    const ranking=rankedPlayers();$('#mini-leaderboard').innerHTML=ranking.slice(0,4).map((p,i)=>`<span class="mini-score">${i+1}º <b>${escapeHTML(p.name)}</b> · ${p.score} pts</span>`).join('');$('#next-round').innerHTML=state.round===state.rounds-1?'Ver resultado final <span>→</span>':'Próxima rodada <span>→</span>';show('reveal')
  }
  function rankedPlayers(){return state.players.map(name=>({name,score:state.scores[name],correct:state.history.reduce((n,h)=>n+(h.answers.find(a=>a.player===name)?.correct?1:0),0)})).sort((a,b)=>b.score-a.score||b.correct-a.correct||a.name.localeCompare(b.name,'pt-BR'))}
  $('#next-round').addEventListener('click',()=>{if(state.nextRoundBusy)return;state.nextRoundBusy=true;setTimeout(()=>{state.nextRoundBusy=false},500);if(state.round>=state.rounds-1){renderFinal();if(!$('#screen-duel').classList.contains('active'))show('results')}else if(state.round===state.rounds-2&&!state.rouletteDone&&state.rounds>=2){startRouletteEvent()}else{state.round++;prepareRound();show('pass')}});
  const rouletteOutcomes=[
    {id:'plus',label:'+5 PONTOS',color:'#164f9a',kind:'good'},
    {id:'swap',label:'TROCA',color:'#9a1d20',kind:'good'},
    {id:'neutral',label:'NADA ACONTECE',color:'#164f9a',kind:'good'},
    {id:'crown',label:'COROA',color:'#9a1d20',kind:'good'},
    {id:'toll',label:'PEDÁGIO',color:'#164f9a',kind:'good'},
    {id:'minus',label:'-5 PONTOS',color:'#9a1d20',kind:'bad'},
    {id:'tax',label:'IMPOSTO',color:'#9a1d20',kind:'bad'},
    {id:'skip',label:'NÃO JOGA',color:'#9a1d20',kind:'bad'}
  ];
  function startRouletteEvent(){if(state.rouletteBusy||state.rouletteDone)return;state.rouletteBusy=true;show('roulette-draw');const nameEl=$('#roulette-draw-name'),status=$('#roulette-draw-status');let ticks=0,chosen=state.players[Math.floor(Math.random()*state.players.length)];const timer=setInterval(()=>{nameEl.textContent=state.players[Math.floor(Math.random()*state.players.length)];ticks++;if(ticks>=24){clearInterval(timer);nameEl.textContent=chosen;status.textContent=chosen+' foi sorteado!';state.roulettePlayer=chosen;setTimeout(()=>{state.rouletteBusy=false;show('roulette-choice')},1250)}},85)}
  function continueToFinalRound(){if(state.rouletteDone)return;state.rouletteDone=true;state.rouletteBusy=false;state.round++;prepareRound();show('pass')}
  $('#roulette-refuse').addEventListener('click',()=>{if(state.rouletteBusy)return;toast(state.roulettePlayer+' recusou e manteve seus pontos.');continueToFinalRound()});
  $('#roulette-risk').addEventListener('click',()=>{if(state.rouletteBusy)return;renderFunctionalWheel();$('#roulette-result').textContent='';$('#roulette-outcome-summary').hidden=true;$('#roulette-summary-title').textContent='Resultado';$('#roulette-summary-text').textContent='';$('#roulette-spin').disabled=false;show('roulette-wheel')});
  function renderFunctionalWheel(){const wheel=$('#functional-wheel'),n=rouletteOutcomes.length;let paths='';rouletteOutcomes.forEach((item,i)=>{const a0=(i*360/n-90)*Math.PI/180,a1=((i+1)*360/n-90)*Math.PI/180,cx=150,cy=150,r=148,x0=cx+r*Math.cos(a0),y0=cy+r*Math.sin(a0),x1=cx+r*Math.cos(a1),y1=cy+r*Math.sin(a1),mid=(a0+a1)/2,tx=cx+91*Math.cos(mid),ty=cy+91*Math.sin(mid);paths+=`<path d="M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z" fill="${item.color}" stroke="#f6c95c" stroke-width="2"/><text x="${tx}" y="${ty}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${(mid*180/Math.PI+90)} ${tx} ${ty})" fill="#fff" font-size="${item.id==='neutral'?8:10}" font-weight="900">${item.label}</text>`});wheel.innerHTML=`<svg viewBox="0 0 300 300" role="img" aria-label="Oito resultados da roleta">${paths}<circle cx="150" cy="150" r="34" fill="#10121b" stroke="#f6c95c" stroke-width="5"/><text x="150" y="154" text-anchor="middle" fill="#f6c95c" font-size="12" font-weight="900">JORJÃO</text></svg>`;wheel.style.transform='rotate(0deg)'}
  $('#roulette-spin').addEventListener('click',()=>{if(state.rouletteBusy)return;state.rouletteBusy=true;const button=$('#roulette-spin'),wheel=$('#functional-wheel'),result=$('#roulette-result');button.disabled=true;result.textContent='A roleta está girando...';const index=Math.floor(Math.random()*rouletteOutcomes.length),item=rouletteOutcomes[index],slice=360/rouletteOutcomes.length,center=index*slice+slice/2,rotation=360*7+(360-center);wheel.style.transition='transform 5.8s cubic-bezier(.12,.72,.12,1)';requestAnimationFrame(()=>wheel.style.transform=`rotate(${rotation}deg)`);setTimeout(()=>{result.textContent='Resultado: '+item.label;showRouletteSummary(item);state.rouletteScoreBefore={...state.scores};state.rouletteImpactItem=item;setTimeout(()=>resolveRouletteOutcome(item),2600)},6000)});
  function showRouletteSummary(item){const descriptions={plus:'Você ganhou 5 pontos. A pontuação será atualizada antes da última rodada.',swap:'Suas pontuações serão trocadas com outro participante, escolhido por sorteio animado.',neutral:'Nenhum ponto é ganho ou perdido. Nada muda na sua pontuação e a partida segue normalmente para a última rodada.',crown:'Você poderá escolher o tema da sua pergunta na última rodada.',toll:'Você recebe 1 ponto de cada adversário. Todos pagam, mesmo que algum saldo fique negativo.',minus:'Você perde 5 pontos. A perda é aplicada integralmente, mesmo que sua pontuação fique negativa.',tax:'Você entrega 1 ponto a cada adversário. A cobrança é integral, mesmo que seu saldo fique negativo.',skip:'Você ficará fora da última rodada.'};const summary=$('#roulette-outcome-summary');$('#roulette-summary-title').textContent=item.id==='neutral'?'RESULTADO NEUTRO':(item.kind==='good'?'VANTAGEM CONQUISTADA':'ATENÇÃO: DESVANTAGEM');$('#roulette-summary-text').textContent=descriptions[item.id]||'O efeito será aplicado antes da última rodada.';summary.hidden=false}
  function changeScore(name,delta){state.scores[name]=(Number(state.scores[name])||0)+delta}
  function transferPoint(from,to){state.scores[from]=(Number(state.scores[from])||0)-1;state.scores[to]=(Number(state.scores[to])||0)+1;return 1}
  function animateTarget(candidates,callback){if(!candidates.length){callback(null);return}show('roulette-target');const el=$('#roulette-target-name');let ticks=0,chosen=candidates[Math.floor(Math.random()*candidates.length)];const timer=setInterval(()=>{el.textContent=candidates[Math.floor(Math.random()*candidates.length)];ticks++;if(ticks>=25){clearInterval(timer);el.textContent=chosen;setTimeout(()=>callback(chosen),1100)}},80)}
  function finishRouletteEffect(details=''){
    state.rouletteBusy=false;
    renderRouletteImpact(state.rouletteImpactItem,details);
    show('roulette-impact');
  }
  function renderRouletteImpact(item,details=''){
    const before=state.rouletteScoreBefore||{};
    const rows=state.players.map(name=>{
      const old=Number(before[name])||0,now=Number(state.scores[name])||0,delta=now-old;
      const sign=delta>0?'+':'';
      return `<div class="roulette-impact-row"><span class="roulette-impact-player">${escapeHTML(name)}</span><span class="roulette-impact-before">${old} <small>PTS</small></span><span class="roulette-impact-arrow">→</span><strong class="roulette-impact-after ${delta>0?'positive':delta<0?'negative':'neutral'}">${now} <small>PTS</small></strong><span class="roulette-impact-delta ${delta>0?'positive':delta<0?'negative':'neutral'}">${delta===0?'SEM ALTERAÇÃO':`${sign}${delta} PTS`}</span></div>`;
    }).join('');
    const titles={plus:'PONTOS ADICIONADOS',minus:'PONTOS PERDIDOS',neutral:'NADA MUDOU NO PLACAR',swap:'TROCA DE PONTUAÇÕES',crown:'COROA CONQUISTADA',toll:'PEDÁGIO COBRADO',tax:'IMPOSTO PAGO',skip:'FORA DA RODADA FINAL'};
    const explanations={plus:`${state.roulettePlayer} recebeu 5 pontos.`,minus:`${state.roulettePlayer} perdeu 5 pontos.`,neutral:`${state.roulettePlayer} manteve sua pontuação.`,swap:details||'As pontuações completas foram trocadas.',crown:details||`Categoria escolhida: ${state.rouletteTheme||'—'}.`,toll:`${state.roulettePlayer} recebeu 1 ponto de cada adversário.`,tax:`${state.roulettePlayer} transferiu 1 ponto para cada adversário.`,skip:`${state.roulettePlayer} não poderá responder à pergunta da última rodada. A pontuação acumulada foi mantida.`};
    $('#roulette-impact-title').textContent=titles[item?.id]||'IMPACTO DA ROLETA';
    $('#roulette-impact-description').textContent=explanations[item?.id]||details;
    $('#roulette-impact-rows').innerHTML=rows;
    const changed=state.players.some(name=>(Number(before[name])||0)!==(Number(state.scores[name])||0));
    $('#roulette-impact-foot').textContent=changed?'Placar atualizado. Confira o saldo de todos os participantes.':'Nenhuma pontuação foi alterada neste resultado.';
  }
  function resolveRouletteOutcome(item){const player=state.roulettePlayer;
    if(item.id==='plus'){changeScore(player,5);toast(player+' ganhou 5 pontos!');finishRouletteEffect()}
    else if(item.id==='minus'){changeScore(player,-5);toast(player+' perdeu 5 pontos.');finishRouletteEffect()}
    else if(item.id==='neutral'){toast('Nada acontece! '+player+' mantém seus pontos.');finishRouletteEffect()}
    else if(item.id==='swap'){animateTarget(state.players.filter(n=>n!==player),target=>{if(target){const temp=state.scores[player];state.scores[player]=state.scores[target];state.scores[target]=temp;toast('Pontuações trocadas com '+target+'!');finishRouletteEffect('Pontuação de '+player+' trocada com '+target+'.')}else finishRouletteEffect('Não havia outro participante para realizar a troca.')})}
    else if(item.id==='crown'){const host=$('#roulette-theme-options');const availableThemes=state.themes.filter(t=>state.questions.some(q=>q.category===t));host.innerHTML=availableThemes.map(t=>`<button type="button" class="btn btn-primary" data-theme="${escapeHTML(t)}">${escapeHTML(t)}</button>`).join('');host.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{state.rouletteTheme=b.dataset.theme;state.rouletteThemeAssignments={};state.rouletteThemeSharedQuestion=null;finishRouletteEffect('Categoria escolhida para a última rodada: '+state.rouletteTheme+'.')}));state.rouletteBusy=false;show('roulette-theme')}
    else if(item.id==='toll'){state.players.filter(n=>n!==player).forEach(n=>transferPoint(n,player));toast(player+' recebeu 1 ponto de cada adversário. Saldos negativos são permitidos.');finishRouletteEffect()}
    else if(item.id==='tax'){state.players.filter(n=>n!==player).forEach(target=>transferPoint(player,target));toast(player+' pagou 1 ponto a cada adversário. Seu saldo pode ficar negativo.');finishRouletteEffect()}
    else if(item.id==='skip'){state.rouletteSkipFinal=true;toast(player+' ficará fora da última rodada.');finishRouletteEffect()}
  }
  $('#roulette-impact-continue').addEventListener('click',()=>{if(state.rouletteBusy)return;continueToFinalRound()});
  
  function renderFinal(){let ranking=rankedPlayers();const tied=ranking.filter(p=>p.score===ranking[0]?.score);if(tied.length>1&&!state.duelWinner){startDuel(tied.map(p=>p.name));return}if(state.duelWinner){ranking.sort((a,b)=>(a.name===state.duelWinner?-1:b.name===state.duelWinner?1:0)||(b.score-a.score)||b.correct-a.correct||a.name.localeCompare(b.name,'pt-BR'))}const winner=state.duelWinner?ranking.find(p=>p.name===state.duelWinner):ranking[0];$('#winner-announcement').textContent=winner?'O grande vencedor é '+winner.name+'!':'Partida concluída!';$('#winner-announcement').hidden=!state.duelWinner;$('#jorjao-line').textContent=state.duelWinner?'Lembrei agora!':'Calma, não esqueci o resultado não!';$('#jorjao-placeholder').classList.remove('sad-reveal','winner-reveal');$('#jorjao-photo').src=state.duelWinner?'jorjao-lembrou.webp':'jorjao-esqueceu.webp';$('#jorjao-photo').alt=state.duelWinner?'Jorjão anunciando o campeão':'Jorjão pensando no resultado';$('#reveal-winner').hidden=!!state.duelWinner;$('#final-subtitle').textContent=`${state.rounds} rodadas concluídas · ${state.players.length} participantes`;const podium=$('#podium');const places=[ranking[1],ranking[0],ranking[2]],medals=['🥈','🥇','🥉'];podium.innerHTML=places.map((p,i)=>p?`<div class="podium-place ${i===1?'first':''}"><div class="podium-medal">${medals[i]}</div><div class="podium-name">${escapeHTML(p.name)}</div><div class="podium-points">${p.score}</div><div class="podium-label">PONTOS</div></div>`:'').join('');$('#final-ranking').innerHTML=ranking.map((p,i)=>`<div class="ranking-row"><span class="rank-number">${String(i+1).padStart(2,'0')}</span><div><div class="rank-name">${escapeHTML(p.name)} ${i===0?'👑':''}</div><div class="rank-stats">${p.correct} acerto${p.correct===1?'':'s'} · ${state.history.reduce((n,h)=>n+(h.answers.some(a=>a.player===p.name&&!a.skipped)?1:0),0)} respondida${state.history.reduce((n,h)=>n+(h.answers.some(a=>a.player===p.name&&!a.skipped)?1:0),0)===1?'':'s'}</div></div><span class="rank-points">${p.score}</span><span class="rank-unit">PTS</span></div>`).join('');$('.final-table .count-chip').textContent=state.rounds+' rodadas';if(!state.careerSaved){state.careerSaved=true;saveCareer(ranking,winner?.name)}}
  async function saveCareer(ranking,winnerName){const local=readCareer();const updates=[];const officialIds=new Set(officialPlayers.map(p=>String(p.id)));for(let i=0;i<state.players.length;i++){const name=state.players[i],playerId=state.playerIds[i];if(!officialIds.has(String(playerId)))continue;const delta={games:1,wins:name===winnerName?1:0,answered:0,correct:0,points:state.scores[name]||0,bestStreak:0};let streak=0;for(const h of state.history){const a=h.answers.find(x=>x.player===name);if(a?.skipped){streak=0;continue}if(a?.correct){delta.correct++;streak++;delta.bestStreak=Math.max(delta.bestStreak,streak)}else if(a)streak=0;if(a)delta.answered++}updates.push({playerId,name,delta});const s=local[playerId]||(local[playerId]={name,games:0,wins:0,answered:0,correct:0,points:0,bestStreak:0});s.name=name;s.games+=1;s.wins+=delta.wins;s.answered+=delta.answered;s.correct+=delta.correct;s.points+=delta.points;s.bestStreak=Math.max(s.bestStreak,delta.bestStreak)}writeCareer(local);renderCareer();if(!updates.length){toast('Partida concluída! Convidados não entram no Hall da Fama permanente.');return}if(!cloudReady){toast('Ranking dos jogadores oficiais salvo apenas neste dispositivo: Supabase não configurado.');return}try{for(const item of updates){await cloudRequest('rpc/record_player_stats',{method:'POST',body:JSON.stringify({p_player_id:item.playerId,p_games:item.delta.games,p_wins:item.delta.wins,p_answered:item.delta.answered,p_correct:item.delta.correct,p_points:item.delta.points,p_best_streak:item.delta.bestStreak})})}await refreshCloudCareer();
      // Persistência complementar: não interfere na pontuação nem no fluxo da partida.
      try{for(const item of updates){const byCategory={};for(const h of state.history){for(const a of h.answers){if(a.player!==item.name||a.skipped)continue;const category=a.question?.category;if(!category)continue;const row=byCategory[category]||(byCategory[category]={answered:0,correct:0,points:0,seconds:0});row.answered++;if(a.correct)row.correct++;row.points+=a.points||0;row.seconds+=Number(a.elapsed)||0;}}for(const [category,delta] of Object.entries(byCategory)){await cloudRequest('rpc/record_player_category_stats',{method:'POST',body:JSON.stringify({p_player_id:item.playerId,p_category:category,p_answered:delta.answered,p_correct:delta.correct,p_points:delta.points,p_response_seconds:Number(delta.seconds.toFixed(3))})})}}}catch(categoryError){console.warn('Não foi possível salvar o desempenho por categoria; o resultado principal já foi salvo:',categoryError)}
      toast('Resultado dos jogadores oficiais registrado no Hall da Fama!')}catch(e){console.error('Falha ao salvar estatísticas:',e);toast('Não foi possível atualizar o Hall da Fama online.')}}

  function startDuel(names){
    state.duelPlayers=[...names];state.duelUsed=state.questions.map(q=>q.id);state.duelWinner=null;
    $('#duel-intro').textContent=names.length===2?'A pontuação empatou! O título será decidido no confronto final.':'A pontuação empatou entre '+names.length+' participantes! O título será decidido no confronto final.';
    $('#duel-finalists').innerHTML=names.map((n,i)=>`<span class="duel-finalist"><b>${i+1}</b>${escapeHTML(n)}</span>`).join('');
    $('#duel-stage').innerHTML='<button id="duel-start" class="btn btn-primary">Começar confronto final →</button>';
    $('#duel-start').addEventListener('click',startDuelQuestion);show('duel');
  }
  function startDuelQuestion(){
    const usedKeys=new Set(window.QUIZ_QUESTIONS.filter(q=>state.duelUsed.includes(q.id)).map(conceptKey).filter(Boolean));const pool=window.QUIZ_QUESTIONS.filter(q=>q.difficulty==='genio'&&!state.duelUsed.includes(q.id)&&!usedKeys.has(conceptKey(q)));
    if(!pool.length){toast('O banco de desempate acabou; vamos reutilizar perguntas do banco.');state.duelUsed=[];return startDuelQuestion()}
    const q=pool[Math.floor(Math.random()*pool.length)];state.duelUsed.push(q.id);state.duelQuestion=q;state.duelIndex=0;state.duelAnswers=[];
    renderDuelTurn();
  }
  function renderDuelTurn(){
    const q=state.duelQuestion, name=state.duelPlayers[state.duelIndex];
    $('#duel-stage').innerHTML=`<div class="duel-round-label">PERGUNTA DE DESEMPATE · FINALISTA ${state.duelIndex+1} DE ${state.duelPlayers.length}</div><div class="duel-active">Vez de <strong>${escapeHTML(name)}</strong></div><p class="duel-question">${escapeHTML(q.q)}</p><div class="duel-answers" id="duel-answers"></div><p class="duel-feedback" id="duel-feedback">Passe o dispositivo apenas para ${escapeHTML(name)}.</p>`;
    state.duelDisplayedAnswers=shuffle(q.a.map((text,originalIndex)=>({text,originalIndex})));state.duelDisplayedAnswers.forEach((item,i)=>{const b=document.createElement('button');b.className='answer-option';b.innerHTML=`<span class="answer-letter">${'ABCD'[i]}</span><span>${escapeHTML(item.text)}</span>`;b.addEventListener('click',()=>submitDuelAnswer(item.originalIndex));$('#duel-answers').appendChild(b)});
  }
  function submitDuelAnswer(choice){
    const q=state.duelQuestion;state.duelAnswers.push({player:state.duelPlayers[state.duelIndex],choice,correct:choice===q.correct});
    if(state.duelIndex<state.duelPlayers.length-1){state.duelIndex++;renderDuelTurn();return}
    showDuelOutcome();
  }
  function showDuelOutcome(){
    const q=state.duelQuestion;
    const correct=state.duelAnswers.filter(a=>a.correct);
    const wrong=state.duelAnswers.filter(a=>!a.correct);
    const answerBlock=`<div class="correct-answer">✓ Resposta correta: ${escapeHTML(q.a[q.correct])}<br><small>${escapeHTML(q.explanation||'')}</small></div>`;
    const rows=state.duelAnswers.map(a=>`<div class="result-row ${a.correct?'':'missed'}"><span class="result-name">${escapeHTML(a.player)}</span><span class="result-detail">${a.correct?'✓ Continua no duelo':'✕ Eliminado'}</span></div>`).join('');
    let message='', button='';
    if(correct.length===1){
      state.duelWinner=correct[0].player;
      message=`<h2 class="duel-outcome-title">🏆 ${escapeHTML(state.duelWinner)} vence o Duelo Dourado!</h2><p class="duel-feedback">Acertou sozinho e é o campeão do Show do Jorjão!</p>`;
      button='<button id="duel-finish" class="btn btn-primary">Ver campeão no pódio →</button>';
    } else if(correct.length===0){
      message='<h2 class="duel-outcome-title">Ninguém acertou!</h2><p class="duel-feedback">Ninguém será eliminado nesta rodada. Todos os finalistas continuam para uma nova pergunta.</p>';
      button='<button id="duel-next" class="btn btn-primary">Nova pergunta para todos →</button>';
    } else {
      state.duelPlayers=correct.map(a=>a.player);
      message=`<h2 class="duel-outcome-title">${correct.length} finalistas continuam!</h2><p class="duel-feedback">${wrong.length} participante${wrong.length===1?' foi':'s foram'} eliminado${wrong.length===1?'':'s'}. A próxima pergunta será apenas para quem acertou.</p>`;
      button='<button id="duel-next" class="btn btn-primary">Continuar o duelo →</button>';
    }
    $('#duel-stage').innerHTML=`${message}${answerBlock}<div class="round-results">${rows}</div>${button}`;
    if(state.duelWinner) $('#duel-finish').addEventListener('click',()=>{renderFinal();show('results')});
    else $('#duel-next').addEventListener('click',startDuelQuestion);
  }
  function resetToHome(){show('home')}
  $('#reveal-winner').addEventListener('click',()=>{const box=$('#jorjao-placeholder');box.classList.remove('sad-reveal');box.classList.add('winner-reveal');$('#jorjao-photo').src='jorjao-lembrou.webp';$('#jorjao-photo').alt='Jorjão levantando o dedo ao lembrar o resultado';$('#jorjao-line').textContent='Lembrei agora!';$('#winner-announcement').hidden=false;$('#reveal-winner').hidden=true;});$('#play-again').addEventListener('click',()=>{$('#start-game').click()});$('#new-game').addEventListener('click',resetToHome);$('#quit-game').addEventListener('click',()=>{if(confirm('Sair da partida? O progresso atual será perdido.'))resetToHome()});
})();
