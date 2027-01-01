(() => {
'use strict';
const H=HealthInspector, $=id=>document.getElementById(id);
const translations={
en:{
local:'Offline · on your device',intro:'Understand Heartwood Doctor reports, prioritize findings and compare snapshots without connecting to a validator.',
import:'Import a report',paste:'Paste the complete Doctor text report',file:'Or choose a text file',analyze:'Analyze',demo:'Try sample',clear:'Clear',clearAll:'Clear all',format:'Supported: documented complete plain-text reports. No JSON or partial terminal excerpts in this version.',
make:'How to generate a report',makeNote:'On your own node, as its existing Linux user, run the official read-only command. Review its output locally and copy only the report.',makeNote2:'Use your existing instance selection if needed. Do not run as root, change the node, or paste keys or seed phrases.',
compare:'Compare snapshots',previous:'Paste an earlier complete text report',compareBtn:'Compare',compareHint:'Use the same node, profile and checks. Changed statuses are not proof of improvement or deterioration.',
empty:'No report loaded',emptyDesc:'Import a full report or open the clearly labeled synthetic sample.',demoBanner:'SIMULATED SAMPLE — not live validator data.',report:'Report status',save:'Download safe summary',
safeNote:'Exports counts and recognized check IDs/statuses only. Raw evidence and identities are excluded. Review before sharing.',findings:'Findings',all:'All statuses',areas:'All areas',host:'Host & clock',keys:'Keys & configuration',relay:'Relay & versions',forger:'Forger & quorum',network:'Network & firewall',other:'Other',changes:'Snapshot differences',diffHint:'Comparison covers status counts by check ID only. Missing checks may be due to scope or version changes.',
footer:'Independent community tool · v0.1.1 · Not an official IceRoot product or a security audit. Report evidence may be incomplete or stale.',docs:'Official Doctor reference',
filterText:'Search check or evidence',FAIL:'Failure reported',WARN:'Attention needed',UNKNOWN:'Unconfirmed checks',PASS:'No warning or failure reported',SKIPPED:'All findings skipped',checked:'findings',of:'of',none:'No matching findings.',summaryHint:'UNKNOWN and SKIPPED do not mean PASS. Treat evidence as untrusted text; verify before taking action.',
peerNote:'Peer disclosure may be disabled by design. Do not enable it just to clear an UNKNOWN result.',added:'Added',removed:'Removed',changed:'Changed',same:'Unchanged',noDiff:'No status-count changes found.',absent:'Not reported',currentFirst:'Analyze the current report first.',mixed:'Do not compare a synthetic sample with another report.',
EMPTY:'Paste a complete report first.',TOO_LARGE:'Report exceeds the 2 MiB limit.',JSON_UNSUPPORTED:'JSON is not supported yet. Use a complete text report.',CONTROL_CHAR:'Unexpected control characters.',BAD_HEADER:'Missing or invalid Doctor header.',TRAILING_CONTENT:'Unexpected content after the summary.',UNRECOGNIZED_LINE:'Unrecognized finding or wrapped line. Paste the complete raw text.',TOO_MANY:'Too many findings.',NO_FINDINGS:'No findings in report.',MISSING_SUMMARY:'Missing complete summary.',COUNT_MISMATCH:'Summary counts do not match findings. Report may be truncated.',FILE:'Could not read the file.'
},
tr:{
local:'Çevrimdışı · cihazınızda',intro:'Validatora bağlanmadan Heartwood Doctor raporlarını inceleyin, bulguları önceliklendirin ve iki raporu karşılaştırın.',
import:'Rapor içe aktar',paste:'Doctor raporunun tam metnini yapıştırın',file:'Veya metin dosyası seçin',analyze:'Analiz et',demo:'Örnek rapor',clear:'Temizle',clearAll:'Tümünü temizle',format:'Desteklenen biçim: belgelenmiş tam metin raporu. Bu sürüm JSON veya eksik terminal çıktılarını kabul etmez.',
make:'Rapor nasıl oluşturulur?',makeNote:'Kendi node kullanıcınızla resmi, salt okunur komutu çalıştırın. Çıktıyı yerel olarak inceleyin ve yalnızca raporu kopyalayın.',makeNote2:'Gerekliyse mevcut instance seçiminizi kullanın. Root olarak çalıştırmayın; node ayarlarını değiştirmeyin ve anahtar veya kurtarma kelimeleri yapıştırmayın.',
compare:'Raporları karşılaştır',previous:'Önceki tam metin raporunu yapıştırın',compareBtn:'Karşılaştır',compareHint:'Aynı node, profil ve kontrolleri kullanın. Durum farkları tek başına iyileşme veya kötüleşme kanıtı değildir.',
empty:'Rapor yüklenmedi',emptyDesc:'Tam bir rapor yükleyin ya da açıkça etiketlenmiş sentetik örneği açın.',demoBanner:'SENTETİK ÖRNEK — canlı validator verisi değildir.',report:'Rapor durumu',save:'Paylaşım özeti indir',
safeNote:'Yalnızca sayılar ve tanınan kontrol kimlikleri/durumları dışa aktarılır. Ham bulgular ve kimlikler dahil değildir. Paylaşmadan önce inceleyin.',findings:'Bulgular',all:'Tüm durumlar',areas:'Tüm alanlar',host:'Sunucu ve saat',keys:'Anahtar ve yapılandırma',relay:'Relay ve sürümler',forger:'Forger ve quorum',network:'Ağ ve güvenlik duvarı',other:'Diğer',changes:'Rapor farkları',diffHint:'Karşılaştırma yalnızca kontrol kimliği başına durum sayılarını kapsar. Eksik kontrollerin nedeni kapsam veya sürüm farkı olabilir.',
footer:'Bağımsız topluluk aracı · v0.1.1 · Resmi IceRoot ürünü veya güvenlik denetimi değildir. Rapor eski veya eksik olabilir.',docs:'Resmi Doctor belgeleri',
filterText:'Kontrol veya bulgu ara',FAIL:'Hata bildirildi',WARN:'İnceleme gerekiyor',UNKNOWN:'Doğrulanmamış kontroller',PASS:'Uyarı veya hata bildirilmedi',SKIPPED:'Tüm bulgular atlandı',checked:'bulgu',of:'/',none:'Eşleşen bulgu yok.',summaryHint:'UNKNOWN ve SKIPPED, PASS anlamına gelmez. Bulgular güvenilmeyen metin içerebilir; işlem yapmadan önce doğrulayın.',
peerNote:'Peer bilgileri tasarım gereği gizli olabilir. UNKNOWN sonucunu kaldırmak için paylaşımı açmayın.',added:'Eklendi',removed:'Kaldırıldı',changed:'Değişti',same:'Değişmedi',noDiff:'Durum sayılarında fark bulunmadı.',absent:'Raporda yok',currentFirst:'Önce güncel raporu analiz edin.',mixed:'Sentetik örneği başka bir raporla karşılaştırmayın.',
EMPTY:'Önce tam raporu yapıştırın.',TOO_LARGE:'Rapor 2 MiB sınırını aşıyor.',JSON_UNSUPPORTED:'JSON henüz desteklenmiyor. Tam metin raporu kullanın.',CONTROL_CHAR:'Beklenmedik kontrol karakterleri.',BAD_HEADER:'Doctor başlığı eksik veya geçersiz.',TRAILING_CONTENT:'Özetten sonra beklenmedik içerik var.',UNRECOGNIZED_LINE:'Bilinmeyen bulgu veya satır bölünmüş. Ham tam metni yapıştırın.',TOO_MANY:'Çok fazla bulgu.',NO_FINDINGS:'Rapor bulgu içermiyor.',MISSING_SUMMARY:'Tam özet eksik.',COUNT_MISMATCH:'Özet ile bulgu sayıları uyuşmuyor. Rapor kesilmiş olabilir.',FILE:'Dosya okunamadı.'
}};
let lang='en', report=null, prev=null, err='', cmpErr='', epoch=0;
const t=k=>translations[lang][k]||k;
function el(tag,cls,content){const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;}
function hide(id,flag){$(id).classList.toggle('hide',flag);}
function errors(){for(const [id,key] of [['err',err],['compareErr',cmpErr]]){$(id).hidden=!key;$(id).textContent=key?t(key):'';}}
function render(){errors();hide('empty',!!report);hide('overview',!report);hide('findings',!report);hide('diffpanel',!report||!prev);
if(!report){for(const id of ['header','status','number','counts','track','rows','diffs','visible'])$(id).replaceChildren();$('track').setAttribute('aria-label','');hide('demoBanner',true);return;}
hide('demoBanner',!report.demo);
const status=H.overall(report);$('status').className='status '+status.toLowerCase();$('status').textContent=t(status);
$('number').textContent=report.rows.length+' '+t('checked');$('header').textContent=report.header;
$('counts').replaceChildren();$('track').replaceChildren();
$('track').setAttribute('aria-label',H.statuses.map(s=>s+' '+report.counts[s]).join(', '));
for(const s of H.statuses){const n=report.counts[s], card=el('div','metric '+s.toLowerCase());card.append(el('strong','',n),el('span','',s));$('counts').append(card);const seg=el('div',s.toLowerCase());seg.style.width=(n/report.rows.length*100)+'%';$('track').append(seg);}
$('summaryHint').textContent=t('summaryHint');renderRows();renderDiff();}
function renderRows(){if(!report)return;
const q=$('search').value.toLowerCase().trim(), f=$('filter').value, g=$('group').value;
const rows=report.rows.filter(r=>(f==='all'||r.status===f)&&(g==='all'||H.group(r.id)===g)&&(!q||(r.id+' '+r.detail).toLowerCase().includes(q))).sort((a,b)=>H.statuses.indexOf(a.status)-H.statuses.indexOf(b.status)||a.id.localeCompare(b.id));
$('visible').textContent=rows.length+' '+t('of')+' '+report.rows.length+' '+t('checked');
$('rows').replaceChildren();if(!rows.length)$('rows').append(el('p','muted',t('none')));
for(const r of rows){const row=el('div','rowcheck'), content=el('div');row.append(el('span','checkpill '+r.status.toLowerCase(),r.status));content.append(el('div','identifier',r.id),el('div','group',t(H.group(r.id))),el('p','detail',r.detail));
if(r.status==='UNKNOWN'&&['peers.count','peers.height','peers.diversity','version.peers'].includes(r.id))content.append(el('p','detail',t('peerNote')));
row.append(content);$('rows').append(row);}
}
function compact(c){return H.statuses.filter(s=>c[s]).map(s=>s+' '+c[s]).join(' · ')||t('absent');}
function renderDiff(){if(!report||!prev){$('diffs').replaceChildren();return;}const d=H.compare(report,prev), types=['added','removed','changed','same'];
$('diffs').replaceChildren(el('p','small muted',types.map(k=>t(k)+': '+d.filter(x=>x.type===k).length).join(' · ')));
const changed=d.filter(x=>x.type!=='same');if(!changed.length)$('diffs').append(el('p','muted',t('noDiff')));
for(const x of changed){const node=el('div','diff');node.append(el('div','identifier',x.id),el('div','muted',t(x.type)+' · '+compact(x.before)+' → '+compact(x.after)));$('diffs').append(node);}}
function analyze(){++epoch;report=null;prev=null;err='';cmpErr='';try{report=H.parse($('input').value);}catch(e){err=e.message;}render();}
function compare(){prev=null;cmpErr='';try{if(!report)throw new Error('currentFirst');const p=H.parse($('previous').value);if(p.demo!==report.demo)throw new Error('mixed');prev=p;}catch(e){cmpErr=e.message;}render();}
function translate(){document.documentElement.lang=lang;$('lang').textContent=lang==='en'?'Türkçe':'English';for(const e of document.querySelectorAll('[data-i]'))e.textContent=t(e.dataset.i);$('search').placeholder=t('filterText');$('search').setAttribute('aria-label',t('filterText'));$('filter').setAttribute('aria-label',t('all'));$('group').setAttribute('aria-label',t('areas'));render();}
$('analyze').addEventListener('click',analyze);
$('demo').addEventListener('click',()=>{$('input').value=H.demo;$('file').value='';$('previous').value='';$('search').value='';$('filter').value='all';$('group').value='all';analyze();});
$('clear').addEventListener('click',()=>{$('input').value='';$('previous').value='';$('file').value='';$('search').value='';$('filter').value='all';$('group').value='all';++epoch;report=null;prev=null;err='';cmpErr='';render();});
$('input').addEventListener('input',()=>{++epoch;report=null;prev=null;err='';cmpErr='';render();});
$('previous').addEventListener('input',()=>{prev=null;cmpErr='';render();});
$('compare').addEventListener('click',compare);
$('clearPrev').addEventListener('click',()=>{$('previous').value='';prev=null;cmpErr='';render();});
$('file').addEventListener('change',async()=>{const f=$('file').files[0];if(!f)return;const token=++epoch;report=null;prev=null;err='';cmpErr='';$('input').value='';render();try{if(f.size>H.maxLength)throw new Error('TOO_LARGE');const raw=await f.text();if(token!==epoch)return;$('input').value=raw;analyze();}catch(e){if(token===epoch){err=e.message==='TOO_LARGE'?'TOO_LARGE':'FILE';render();}}});
for(const id of ['search','filter','group'])$(id).addEventListener(id==='search'?'input':'change',renderRows);
$('lang').addEventListener('click',()=>{lang=lang==='en'?'tr':'en';translate();});
$('save').addEventListener('click',()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(H.safeSummary(report),null,2)+'\n'],{type:'application/json'}));const a=el('a');a.href=url;a.download='anatolianode-health-summary.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);});
translate();
})();
