(()=> {
'use strict';
const SUPABASE_URL='https://bmbseubpkyhryeidarts.supabase.co';
const SUPABASE_KEY='sb_publishable_AaE67PI0DKl19QZk3iOjoA_3cvN7dBH';
const DATA_URL='./assets/geodata/world/world_1914.geojson';
const $=id=>document.getElementById(id);
const politlandFetch=(input,init={})=>{const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(new Error('Тайм-аут запроса к серверу (15 секунд)')),15000);if(init.signal){if(init.signal.aborted)controller.abort(init.signal.reason);else init.signal.addEventListener('abort',()=>controller.abort(init.signal.reason),{once:true})}return fetch(input,{...init,signal:controller.signal}).finally(()=>clearTimeout(timeout))};
const sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{global:{fetch:politlandFetch},auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:window.localStorage}});
const map=L.map('map',{worldCopyJump:true,minZoom:2,preferCanvas:true,attributionControl:true,renderer:L.canvas({padding:0.5})}).setView([22,0],2);
let baseTiles=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri · Sources: Esri, HERE, Garmin, OpenStreetMap contributors'}).addTo(map);
let tileErrors=0,tileFallbackUsed=false;const activateTileFallback=()=>{if(tileFallbackUsed)return;tileFallbackUsed=true;try{map.removeLayer(baseTiles)}catch{}baseTiles=L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:19,attribution:'Tiles © Esri · Sources: Esri, HERE, Garmin, OpenStreetMap contributors'}).addTo(map);$('status').textContent='Включена резервная карта с городскими подписями.'};baseTiles.on('tileerror',()=>{if(++tileErrors>=4)activateTileFallback()});
map.getContainer().style.background='#a9cfe3';const sourceNote=L.control({position:'bottomright'});sourceNote.onAdd=()=>{const el=L.DomUtil.create('div','map-source-note');el.textContent='Исторические границы и столицы · 1914 · Подложка с географическими названиями';return el};sourceNote.addTo(map);
let mapResizeFrame=0,lastMapSize='';
if(typeof ResizeObserver!=='undefined'){
 const mapResizeObserver=new ResizeObserver(()=>{
  if(mapResizeFrame)return;
  mapResizeFrame=requestAnimationFrame(()=>{
   mapResizeFrame=0;
   const el=map.getContainer(),size=el.clientWidth+'x'+el.clientHeight;
   if(size!==lastMapSize){lastMapSize=size;map.invalidateSize({pan:false,debounceMoveend:true})}
  });
 });
 mapResizeObserver.observe(map.getContainer());
}
let features=[],geoLayer=null,selected=null,baseMode=false,editorPage=false,occupiedMode=false,geoNeedsRebuild=true,displayCache=null,expandedCountryKeys=new Set(),customLayersDirty=true,geoBoundsIndex=new Map(),cityMode=false,splitMode=false,splitPoints=[];
let currentUser=null,appRole='player',canEdit=false,adminPage=false,edits={},customAreas=[],leaders=[],rolePermissionCache={},userPermissionCache={},adminUsersCache=[];let leadersLoadPromise=null,leadersReloadRequested=false;let authMode='login',authBusy=false;
try{edits=JSON.parse(localStorage.getItem('politlandEdits')||localStorage.getItem('worldRpEdits')||'{}');customAreas=JSON.parse(localStorage.getItem('politlandCustomAreas')||localStorage.getItem('worldRpCustomAreas')||'[]')}catch{}
const russian={
"Afghanistan":"Афганистан","Albania":"Албания","Algeria":"Алжир","Andorra":"Андорра","Angola":"Ангола","Argentina":"Аргентина","Armenia":"Армения","Australia":"Австралия","Austria":"Австрия","Azerbaijan":"Азербайджан","Bahamas":"Багамы","Bahrain":"Бахрейн","Bangladesh":"Бангладеш","Belarus":"Беларусь","Belgium":"Бельгия","Belize":"Белиз","Benin":"Бенин","Bhutan":"Бутан","Bolivia":"Боливия","Bosnia and Herzegovina":"Босния и Герцеговина","Botswana":"Ботсвана","Brazil":"Бразилия","Brunei":"Бруней","Bulgaria":"Болгария","Burkina Faso":"Буркина-Фасо","Burundi":"Бурунди","Cambodia":"Камбоджа","Cameroon":"Камерун","Canada":"Канада","Central African Republic":"Центральноафриканская Республика","Chad":"Чад","Chile":"Чили","China":"Китай","Colombia":"Колумбия","Costa Rica":"Коста-Рика","Croatia":"Хорватия","Cuba":"Куба","Cyprus":"Кипр","Czechia":"Чехия","Democratic Republic of the Congo":"ДР Конго","Denmark":"Дания","Djibouti":"Джибути","Dominican Republic":"Доминиканская Республика","Ecuador":"Эквадор","Egypt":"Египет","El Salvador":"Сальвадор","Equatorial Guinea":"Экваториальная Гвинея","Eritrea":"Эритрея","Estonia":"Эстония","Eswatini":"Эсватини","Ethiopia":"Эфиопия","Fiji":"Фиджи","Finland":"Финляндия","France":"Франция","Gabon":"Габон","Gambia":"Гамбия","Georgia":"Грузия","Germany":"Германия","Ghana":"Гана","Greece":"Греция","Greenland":"Гренландия","Guatemala":"Гватемала","Guinea":"Гвинея","Guinea-Bissau":"Гвинея-Бисау","Guyana":"Гайана","Haiti":"Гаити","Honduras":"Гондурас","Hungary":"Венгрия","Iceland":"Исландия","India":"Индия","Indonesia":"Индонезия","Iran":"Иран","Iraq":"Ирак","Ireland":"Ирландия","Israel":"Израиль","Italy":"Италия","Ivory Coast":"Кот-д’Ивуар","Jamaica":"Ямайка","Japan":"Япония","Jordan":"Иордания","Kazakhstan":"Казахстан","Kenya":"Кения","Kosovo":"Косово","Kuwait":"Кувейт","Kyrgyzstan":"Кыргызстан","Laos":"Лаос","Latvia":"Латвия","Lebanon":"Ливан","Lesotho":"Лесото","Liberia":"Либерия","Libya":"Ливия","Liechtenstein":"Лихтенштейн","Lithuania":"Литва","Luxembourg":"Люксембург","Madagascar":"Мадагаскар","Malawi":"Малави","Malaysia":"Малайзия","Maldives":"Мальдивы","Mali":"Мали","Malta":"Мальта","Mauritania":"Мавритания","Mauritius":"Маврикий","Mexico":"Мексика","Moldova":"Молдова","Monaco":"Монако","Mongolia":"Монголия","Montenegro":"Черногория","Morocco":"Марокко","Mozambique":"Мозамбик","Myanmar":"Мьянма","Namibia":"Намибия","Nepal":"Непал","Netherlands":"Нидерланды","New Zealand":"Новая Зеландия","Nicaragua":"Никарагуа","Niger":"Нигер","Nigeria":"Нигерия","North Korea":"КНДР","North Macedonia":"Северная Македония","Norway":"Норвегия","Oman":"Оман","Pakistan":"Пакистан","Panama":"Панама","Papua New Guinea":"Папуа — Новая Гвинея","Paraguay":"Парагвай","Peru":"Перу","Philippines":"Филиппины","Poland":"Польша","Portugal":"Португалия","Qatar":"Катар","Republic of the Congo":"Республика Конго","Romania":"Румыния","Russia":"Россия","Rwanda":"Руанда","Saudi Arabia":"Саудовская Аравия","Senegal":"Сенегал","Serbia":"Сербия","Sierra Leone":"Сьерра-Леоне","Singapore":"Сингапур","Slovakia":"Словакия","Slovenia":"Словения","Somalia":"Сомали","South Africa":"ЮАР","South Korea":"Южная Корея","South Sudan":"Южный Судан","Spain":"Испания","Sri Lanka":"Шри-Ланка","Sudan":"Судан","Suriname":"Суринам","Sweden":"Швеция","Switzerland":"Швейцария","Syria":"Сирия","Taiwan":"Тайвань","Tajikistan":"Таджикистан","Tanzania":"Танзания","Thailand":"Таиланд","Togo":"Того","Trinidad and Tobago":"Тринидад и Тобаго","Tunisia":"Тунис","Turkey":"Турция","Turkmenistan":"Туркменистан","Uganda":"Уганда","Ukraine":"Украина","United Arab Emirates":"ОАЭ","United Kingdom":"Великобритания","United States of America":"США","United States":"США","Uruguay":"Уругвай","Uzbekistan":"Узбекистан","Venezuela":"Венесуэла","Vietnam":"Вьетнам","Yemen":"Йемен","Zambia":"Замбия","Zimbabwe":"Зимбабве","The Bahamas":"Багамы","The Gambia":"Гамбия","Czech Republic":"Чехия","Republic of Serbia":"Сербия","Dem. Rep. Congo":"ДР Конго"
};
Object.assign(russian,{"Abyssinia":"Абиссиния (Эфиопия)","American Samoa":"Американское Самоа","Anglo-Egyptian Sudan":"Англо-Египетский Судан","Anguilla":"Ангилья","Antigua and Barbuda":"Антигуа и Барбуда","Arabia (Nejd)":"Неджд (Аравия)","Austro-Hungarian Empire":"Австро-Венгрия","Barbados":"Барбадос","Belgian Congo":"Бельгийское Конго","British East Africa":"Британская Восточная Африка","British Protectorate":"Британский протекторат","British Raj":"Британская Индия","British Somaliland":"Британское Сомали","Ceylon":"Цейлон","Dominica":"Доминика","Dominion of Newfoundland":"Доминион Ньюфаундленд","Empire of Japan":"Японская империя","French Equatorial Africa":"Французская Экваториальная Африка","French Guiana":"Французская Гвиана","French Indochina":"Французский Индокитай","French West Africa":"Французская Западная Африка","Gambia, The":"Гамбия","German E. Africa (Tanganyika)":"Германская Восточная Африка (Танганьика)","German Empire":"Германская империя","German South-West Africa":"Германская Юго-Западная Африка","Gold Coast":"Золотой Берег","Grand Duchy of Finland":"Великое княжество Финляндское","Grenada":"Гренада","Guadeloupe":"Гваделупа","Hong Kong":"Гонконг","Italian Somaliland":"Итальянское Сомали","Kamerun":"Камерун (Германский)","Kingdom of Italy":"Королевство Италия","Madagascar (France)":"Мадагаскар (Франция)","Malaya":"Малайя","Manchu Empire":"Империя Цин","Martinique":"Мартиника","Montserrat":"Монтсеррат","Netherlands Antilles":"Нидерландские Антильские острова","Netherlands Indies":"Нидерландская Ост-Индия","Niue":"Ниуэ","Ottoman Empire":"Османская империя","Persia":"Персия","Portuguese Guinea":"Португальская Гвинея","Puerto Rico":"Пуэрто-Рико","Rapa Nui":"Рапа-Нуи (остров Пасхи)","Rattanakosin Kingdom":"Королевство Раттанакосин (Сиам)","Rhodesia":"Родезия","Rio De Oro":"Рио-де-Оро","Russian Empire":"Российская империя","Saint Barthelemy":"Сен-Бартелеми","Saint Kitts and Nevis":"Сент-Китс и Невис","Saint Lucia":"Сент-Люсия","Saint Martin":"Сен-Мартен","Saint Vincent and the Grenadines":"Сент-Винсент и Гренадины","Sakhalin (RU)":"Сахалин (Российская империя)","Samoa":"Самоа","Spanish Guinea":"Испанская Гвинея","Spanish Morocco":"Испанское Марокко","Spanish Sahara":"Испанская Сахара","Swaziland":"Свазиленд","Tibet":"Тибет","Togoland":"Тоголенд","Tonga":"Тонга","United Kingdom of Great Britain and Ireland":"Соединённое Королевство Великобритании и Ирландии","United States Virgin Islands":"Американские Виргинские острова","Wallis and Futuna Islands":"Уоллис и Футуна","Xinjiang":"Синьцзян"});
const rawName=f=>f.properties.ADMIN||f.properties.name||f.properties.NAME||'Неизвестная страна';
const nameOf=f=>russian[rawName(f)]||rawName(f);
const keyOf=f=>f.properties.ISO_A3||f.properties.ADM0_A3||rawName(f);
const palette=['#D97757','#4F8FBA','#8B72B8','#4C9A83','#C59A45','#B66B91','#6C88C5','#9A9655','#5D9C9C','#BA7853','#7D83B5','#8C9B65','#B46F6F','#5687A0','#A17CB8','#719B72','#C18C4D','#6F8EB8','#A66E8B','#6B9B91','#9C895E','#8172A6','#B07862','#648C9E'];
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function defaultColor(f){return palette[hash(keyOf(f))%palette.length]}
const normalizeCountryLabel=value=>String(value||'').normalize('NFKC').toLocaleLowerCase('ru').replace(/[’']/g,'').replace(/[ё]/g,'е').replace(/[–—]/g,'-').replace(/\s+/g,' ').trim();
let leaderCountryIndex=new Set();
function addLeaderAlias(value){const normalized=normalizeCountryLabel(value);if(normalized)leaderCountryIndex.add(normalized)}
function rebuildLeaderCountryIndex(){leaderCountryIndex=new Set();for(const item of leaders){for(const value of [item.country_key,item.country_name]){addLeaderAlias(value);if(russian[value])addLeaderAlias(russian[value]);const reverse=Object.entries(russian).find(([english,ru])=>normalizeCountryLabel(ru)===normalizeCountryLabel(value));if(reverse)addLeaderAlias(reverse[0])}}}
function featureHasLeader(f){const p=f?.properties||{};const candidates=[keyOf(f),rawName(f),nameOf(f),p.ADMIN,p.NAME,p.name,p.ISO_A3,p.ADM0_A3,p.SOV_A3,p.GU_A3];for(const value of candidates){const normalized=normalizeCountryLabel(value);if(normalized&&leaderCountryIndex.has(normalized))return true;if(russian[value]&&leaderCountryIndex.has(normalizeCountryLabel(russian[value])))return true}return false}
function style(f){const e=edits[keyOf(f)],isExpanded=!baseMode&&expandedCountryKeys.has(keyOf(f)),hasLeader=featureHasLeader(f),countryColor=e?.color||defaultColor(f),countryOpacity=e?.owner?.trim()?0.48:0.25;if(occupiedMode)return{pane:isExpanded?'capturedCountries':'overlayPane',color:hasLeader?'#ffe08a':'#43536a',weight:hasLeader?2.4:0.5,opacity:hasLeader?1:.12,fillColor:countryColor,fillOpacity:hasLeader?0.9:0.008};return{pane:isExpanded?'capturedCountries':'overlayPane',color:baseMode?'#62758c':'#172536',weight:baseMode?1.05:1.25,opacity:1,fillColor:baseMode?'#263343':countryColor,fillOpacity:baseMode?0.12:countryOpacity}}
function customStyle(f){const c=f.properties?.color||'#69a7ff';return{color:c,weight:2,fillColor:c,fillOpacity:.32,radius:8}}
function territoryStyle(f){const c=f.properties?.color||'#69a7ff';return{color:c,weight:2.5,opacity:1,fillColor:c,fillOpacity:.48}}
function militaryIcon(kind){const symbols={hq:'Ш',base:'Б',airbase:'А',naval:'М',logistics:'Л',radar:'Р'};const symbol=symbols[kind]||'В';return L.divIcon({className:'military-map-icon',html:'<span>'+symbol+'</span>',iconSize:[30,30],iconAnchor:[15,15]})}
const drawnItems=L.featureGroup().addTo(map);
const editableItems=L.featureGroup().addTo(map);
const directionDecorations=L.featureGroup().addTo(map);
const drawControl=new L.Control.Draw({draw:{polygon:false,circlemarker:false,polyline:false,rectangle:false,circle:false,marker:{icon:militaryIcon('base')}},edit:{featureGroup:editableItems,remove:true}});
let drawControlAdded=false,geoLoaded=false;
function buildList(containerId,filterText=''){const box=$(containerId);if(!box)return;box.replaceChildren();const q=filterText.toLocaleLowerCase('ru').trim();if(!q)return;const arr=features.filter(f=>nameOf(f).toLocaleLowerCase('ru').includes(q)).sort((a,b)=>nameOf(a).localeCompare(nameOf(b),'ru')).slice(0,8);for(const f of arr){const k=keyOf(f),e=edits[k],d=document.createElement('div'),sw=document.createElement('span'),nm=document.createElement('span'),meta=document.createElement('span');d.className='country';sw.className='swatch';sw.style.background=baseMode?'#263343':(e?.color||defaultColor(f));nm.className='country-name';nm.textContent=nameOf(f);meta.className='small';meta.textContent=e?.owner||'—';d.append(sw,nm,meta);d.onclick=()=>{focusCountry(f);if(containerId!=='playerCountries'){selected=k;$('country').value=k;$('selectedCountry').textContent='Выбрано: '+nameOf(f);$('owner').value=nameOf(f);$('color').value=e?.color||defaultColor(f)}};box.append(d)}}
let showBorders=true,showObjects=true,showBaseTiles=true,placeSearchTimer=null,placeSearchMarker=null;
function syncMapLayers(){
 if(geoLayer){if(showBorders&&!baseMode){if(!map.hasLayer(geoLayer))geoLayer.addTo(map)}else if(map.hasLayer(geoLayer))map.removeLayer(geoLayer)}
 if(drawnItems){if(showObjects&&!baseMode&&!occupiedMode){if(!map.hasLayer(drawnItems))drawnItems.addTo(map)}else if(map.hasLayer(drawnItems))map.removeLayer(drawnItems)}
 if(directionDecorations){if(showObjects&&!baseMode&&!occupiedMode){if(!map.hasLayer(directionDecorations))directionDecorations.addTo(map)}else if(map.hasLayer(directionDecorations))map.removeLayer(directionDecorations)}
 if(editableItems){if(showObjects&&!baseMode&&!occupiedMode&&canEdit&&currentUser){if(!map.hasLayer(editableItems))editableItems.addTo(map)}else if(map.hasLayer(editableItems))map.removeLayer(editableItems)}
 if(showBaseTiles){if(!map.hasLayer(baseTiles))baseTiles.addTo(map)}else if(map.hasLayer(baseTiles))map.removeLayer(baseTiles);
 $('toggleBorders')?.classList.toggle('active',showBorders);$('toggleObjects')?.classList.toggle('active',showObjects);$('toggleBaseTiles')?.classList.toggle('active',showBaseTiles);
}
$('toggleBorders').onclick=()=>{showBorders=!showBorders;syncMapLayers()};
$('toggleObjects').onclick=()=>{showObjects=!showObjects;syncMapLayers()};
$('toggleBaseTiles').onclick=()=>{showBaseTiles=!showBaseTiles;syncMapLayers()};
$('placeSearch').addEventListener('input',()=>{
 clearTimeout(placeSearchTimer);const q=$('placeSearch').value.trim(),box=$('placeResults');box.replaceChildren();if(q.length<3)return;
 placeSearchTimer=setTimeout(async()=>{
  try{
   const response=await fetch('https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=ru&q='+encodeURIComponent(q));
   if(!response.ok)throw new Error('Поиск временно недоступен');
   const results=await response.json();box.replaceChildren();
   results.forEach(item=>{const b=document.createElement('button');b.type='button';b.style.width='100%';b.style.textAlign='left';b.style.marginBottom='5px';b.textContent=item.display_name;b.onclick=()=>{const lat=Number(item.lat),lon=Number(item.lon);if(!Number.isFinite(lat)||!Number.isFinite(lon))return;map.setView([lat,lon],Math.max(map.getZoom(),10));if(placeSearchMarker)map.removeLayer(placeSearchMarker);placeSearchMarker=L.marker([lat,lon]).addTo(map).bindPopup(item.display_name).openPopup();box.replaceChildren()};box.append(b)});
   if(!results.length){const p=document.createElement('p');p.className='hint';p.textContent='Ничего не найдено.';box.append(p)}
  }catch(err){const p=document.createElement('p');p.className='hint';p.textContent='Не удалось выполнить поиск места.';box.replaceChildren(p)}
 },500);
});
function prepareGeoIndex(items){
 return new Promise(resolve=>{
  const fallback=()=>{
   geoBoundsIndex.clear();
   const walk=(value,box)=>{
    if(!Array.isArray(value))return;
    if(typeof value[0]==='number'&&typeof value[1]==='number'){
     const lon=value[0],lat=value[1];if(Number.isFinite(lon)&&Number.isFinite(lat)){box.minX=Math.min(box.minX,lon);box.minY=Math.min(box.minY,lat);box.maxX=Math.max(box.maxX,lon);box.maxY=Math.max(box.maxY,lat)}return;
    }
    for(const child of value)walk(child,box);
   };
   items.forEach(f=>{const box={minX:Infinity,minY:Infinity,maxX:-Infinity,maxY:-Infinity};walk(f.geometry?.coordinates,box);if(Number.isFinite(box.minX))geoBoundsIndex.set(keyOf(f),[[box.minY,box.minX],[box.maxY,box.maxX]])});
   resolve()
  };
  if(!('Worker' in window)){fallback();return}
  try{
   const worker=new Worker('./assets/js/geometry-worker.js');let settled=false;
   const finish=fn=>{if(settled)return;settled=true;clearTimeout(timer);worker.terminate();fn()};
   const timer=setTimeout(()=>finish(fallback),5000);
   worker.onmessage=e=>finish(()=>{geoBoundsIndex=new Map(Object.entries(e.data?.bounds||{}));resolve()});
   worker.onerror=()=>finish(fallback);
   worker.postMessage(items)
  }catch{fallback()}
 });
}
function animateCountryFocus(layer){const path=layer?.getElement?.();if(!path||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;path.classList.remove('country-focus-pulse');void path.getBoundingClientRect();path.classList.add('country-focus-pulse');clearTimeout(path.__politlandPulseTimer);path.__politlandPulseTimer=setTimeout(()=>path.classList.remove('country-focus-pulse'),900)}
function focusCountry(f){if(!f)return;const indexed=geoBoundsIndex.get(keyOf(f)),bounds=indexed?L.latLngBounds(indexed):L.geoJSON(f).getBounds();if(bounds.isValid()){const targetZoom=Math.min(6,map.getBoundsZoom(bounds,{padding:[28,28]}));map.flyTo(bounds.getCenter(),targetZoom,{duration:1.05,maxDuration:1.25});}}
function renderCountrySelect(){const select=$('country'),old=selected,copy=$('copyTarget');select.replaceChildren();if(copy)copy.replaceChildren();features.slice().sort((a,b)=>nameOf(a).localeCompare(nameOf(b),'ru')).forEach(f=>{const o=document.createElement('option');o.value=keyOf(f);o.textContent=nameOf(f);select.append(o);if(copy){const c=document.createElement('option');c.value=keyOf(f);c.textContent=nameOf(f);copy.append(c)}});if(old)select.value=old}
function mergeCountryTerritory(countryFeature,territoryFeature,allowLongDistance=false){
 try{
  const base=turf.feature(countryFeature.geometry,{...countryFeature.properties});
  const extension=turf.feature(territoryFeature.geometry,{...territoryFeature.properties});
  if(turf.booleanIntersects(base,extension))return turf.union(turf.featureCollection([base,extension]));
  const baseLine=turf.polygonToLine(base),extensionLine=turf.polygonToLine(extension);
  const coordsOf=g=>{const out=[];const walk=v=>{if(Array.isArray(v)&&typeof v[0]==='number'&&typeof v[1]==='number')out.push(v);else if(Array.isArray(v))v.forEach(walk)};walk(g.coordinates);return out};
  let best=null;
  const test=(points,line,reverse)=>points.forEach(c=>{const p=turf.point(c),near=turf.nearestPointOnLine(line,p,{units:'kilometers'}),d=turf.distance(p,near,{units:'kilometers'});if(!best||d<best.distance)best={distance:d,a:reverse?near.geometry.coordinates:c,b:reverse?c:near.geometry.coordinates}});
  test(coordsOf(base.geometry),extensionLine,true);
  test(coordsOf(extension.geometry),baseLine,false);
  if(!best)return null;
  if(best.distance>100&&!allowLongDistance)return{requiresConfirmation:true,distance:best.distance};
  if(best.distance>100&&allowLongDistance){
   const polygons=[];
   const addGeometry=g=>{if(g.type==='Polygon')polygons.push(g.coordinates);else if(g.type==='MultiPolygon')polygons.push(...g.coordinates)};
   addGeometry(base.geometry);addGeometry(extension.geometry);
   return turf.multiPolygon(polygons,{...base.properties,...extension.properties});
  }
  const bridgeRadius=Math.max(best.distance*1.15,0.5);
  const nearby=[turf.point(best.a),turf.point(best.b)];
  for(const coord of [...coordsOf(base.geometry),...coordsOf(extension.geometry)]){
   const p=turf.point(coord);
   if(Math.min(turf.distance(p,turf.point(best.a),{units:'kilometers'}),turf.distance(p,turf.point(best.b),{units:'kilometers'}))<=bridgeRadius)nearby.push(p);
  }
  let bridge=nearby.length>=3?turf.convex(turf.featureCollection(nearby)):null;
  if(!bridge){const bridgeWidth=Math.max(best.distance/2+0.05,0.1);bridge=turf.buffer(turf.lineString([best.a,best.b]),bridgeWidth,{units:'kilometers',steps:8})}
  return turf.union(turf.featureCollection([base,extension,bridge]));
 }catch(err){console.error('Не удалось объединить границы страны:',err);return null}
}
function invalidateMapGeometry(){displayCache=null;geoNeedsRebuild=true;customLayersDirty=true;expandedCountryKeys=new Set(customAreas.filter(a=>a.properties?.kind==='territory'&&a.properties?.country_key).map(a=>a.properties.country_key))}
function displayCountryFeatures(){
 if(baseMode)return features;
 if(displayCache)return displayCache;
 const territoriesByCountry=new Map();
 for(const area of customAreas){
  const p=area.properties||{};
  if(p.kind!=='territory'||!p.country_key)continue;
  if(!territoriesByCountry.has(p.country_key))territoriesByCountry.set(p.country_key,[]);
  territoriesByCountry.get(p.country_key).push(area);
 }
 expandedCountryKeys=new Set(territoriesByCountry.keys());
 displayCache=features.map(f=>{
  const key=keyOf(f),territories=territoriesByCountry.get(key);
  if(!territories?.length)return f;
  let combined={...f};
  for(const territory of territories){
   const merged=mergeCountryTerritory(combined,territory,true);
   if(merged)combined={...combined,geometry:merged.geometry};
  }
  return combined;
 }).sort((a,b)=>Number(expandedCountryKeys.has(keyOf(a)))-Number(expandedCountryKeys.has(keyOf(b))));
 return displayCache;
}
function cityIcon(capital){return L.divIcon({className:capital?'city-capital':'city-marker',html:'<span>'+(capital?'★':'●')+'</span>',iconSize:[26,26],iconAnchor:[13,13]})}
const HISTORICAL_CAPITALS=[["Санкт-Петербург / Петроград","Российская империя",59.9343,30.3351],["Берлин","Германская империя",52.52,13.405],["Вена","Австро-Венгрия",48.2082,16.3738],["Будапешт","Австро-Венгрия",47.4979,19.0402],["Константинополь","Османская империя",41.0082,28.9784],["Лондон","Соединённое Королевство",51.5072,-0.1276],["Париж","Франция",48.8566,2.3522],["Рим","Королевство Италия",41.9028,12.4964],["Мадрид","Испания",40.4168,-3.7038],["Лиссабон","Португалия",38.7223,-9.1393],["Амстердам","Нидерланды",52.3676,4.9041],["Брюссель","Бельгия",50.8503,4.3517],["Копенгаген","Дания",55.6761,12.5683],["Стокгольм","Швеция",59.3293,18.0686],["Христиания (Осло)","Норвегия",59.9139,10.7522],["Берн","Швейцария",46.948,7.4474],["Белград","Сербия",44.7866,20.4489],["Цетине","Черногория",42.3931,18.9116],["София","Болгария",42.6977,23.3219],["Бухарест","Румыния",44.4268,26.1025],["Афины","Греция",37.9838,23.7275],["Влёра","Албания",40.4661,19.4914],["Хельсинки","Великое княжество Финляндское",60.1699,24.9384],["Пекин","Империя Цин",39.9042,116.4074],["Токио","Японская империя",35.6762,139.6503],["Тегеран","Персия",35.6892,51.389],["Бангкок","Сиам",13.7563,100.5018],["Кабул","Афганистан",34.5553,69.2075],["Катманду","Непал",27.7172,85.324],["Аддис-Абеба","Абиссиния",8.9806,38.7578],["Каир","Египет",30.0444,31.2357],["Фес","Марокко",34.0181,-5.0078],["Тунис","Тунис",36.8065,10.1815],["Алжир","Алжир",36.7538,3.0588],["Триполи","Османская Ливия",32.8872,13.1913],["Дели","Британская Индия",28.6139,77.209],["Коломбо","Цейлон",6.9271,79.8612],["Рангун","Британская Бирма",16.8661,96.1951],["Манила","Филиппины",14.5995,120.9842],["Батавия (Джакарта)","Нидерландская Ост-Индия",-6.2088,106.8456],["Ханой","Французский Индокитай",21.0278,105.8342],["Претория","Южно-Африканский Союз",-25.7479,28.2293],["Оттава","Канада",45.4215,-75.6972],["Вашингтон","США",38.9072,-77.0369],["Мехико","Мексика",19.4326,-99.1332],["Гавана","Куба",23.1136,-82.3666],["Рио-де-Жанейро","Бразилия",-22.9068,-43.1729],["Буэнос-Айрес","Аргентина",-34.6037,-58.3816],["Сантьяго","Чили",-33.4489,-70.6693],["Лима","Перу",-12.0464,-77.0428],["Ла-Пас","Боливия",-16.4897,-68.1193],["Монтевидео","Уругвай",-34.9011,-56.1645],["Каракас","Венесуэла",10.4806,-66.9036],["Богота","Колумбия",4.711,-74.0721],["Кито","Эквадор",-0.1807,-78.4678],["Монровия","Либерия",6.3004,-10.7969],["Мельбурн","Австралия",-37.8136,144.9631],["Веллингтон","Новая Зеландия",-41.2866,174.7756]];
const historicalCapitalLayer=L.layerGroup().addTo(map);
let capitalLabelsVisible=null;
function syncCapitalLabels(){const visible=map.getZoom()>=4;if(capitalLabelsVisible===visible)return;capitalLabelsVisible=visible;historicalCapitalLayer.eachLayer(marker=>{if(visible)marker.openTooltip();else marker.closeTooltip()})}
function renderHistoricalCapitals(){if(historicalCapitalLayer.getLayers().length)return;HISTORICAL_CAPITALS.forEach(([name,state,lat,lon])=>{const marker=L.marker([lat,lon],{icon:L.divIcon({className:'capital-anchor',html:'<span></span>',iconSize:[8,8],iconAnchor:[4,4]}),keyboard:true,title:'Столица: '+name,zIndexOffset:1000,interactive:true});marker.bindTooltip(name,{permanent:true,direction:'top',offset:[0,-4],className:'capital-label'});marker.bindPopup('<strong>'+name+'</strong><br>'+state+' · историческая столица 1914 года');historicalCapitalLayer.addLayer(marker)});syncCapitalLabels()}
map.on('zoomend',syncCapitalLabels);
function renderMapNow(){
 renderHistoricalCapitals();
 if(!map.getPane('capturedCountries')){map.createPane('capturedCountries');map.getPane('capturedCountries').style.zIndex='450'}
 if(!geoLayer){geoLayer=L.geoJSON(null,{renderer:map.options.renderer,style,onEachFeature:(f,l)=>{l.bindTooltip(nameOf(f),{sticky:true});l.on('click',()=>{if(baseMode)return;focusCountry(f);animateCountryFocus(l);const key=keyOf(f),edit=edits[key],safe=nameOf(f).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const flag=edit?.flag_url&&/^https?:\/\//i.test(edit.flag_url)?'<br><img src="'+edit.flag_url.replace(/["'<>]/g,'')+'" alt="Флаг" style="max-width:90px;max-height:55px">':'';L.popup({maxWidth:260}).setLatLng(l.getBounds().getCenter()).setContent('<strong>'+safe+'</strong><br>Площадь исходной геометрии: '+Math.round(turf.area(f)/1000000).toLocaleString('ru-RU')+' км²<br>Владелец: '+(edit?.owner||safe)+flag).openOn(map);if(canEdit){selected=key;$('country').value=key;$('selectedCountry').textContent='Выбрано: '+safe;$('owner').value=safe;$('color').value=edit?.color||defaultColor(f);$('flagUrl').value=edit?.flag_url||''}})}}).addTo(map)}
 if(features.length){if(geoNeedsRebuild){geoLayer.clearLayers();geoLayer.addData(displayCountryFeatures());geoNeedsRebuild=false}else geoLayer.setStyle(style);geoLoaded=true}
 if(customLayersDirty){drawnItems.clearLayers();editableItems.clearLayers();directionDecorations.clearLayers();if(!baseMode)customAreas.forEach(f=>{const p=f.properties||{};if(p.kind==='territory'||p.kind==='country_meta')return;if(f.geometry?.type==='Point'&&p.kind==='city'){const c=f.geometry.coordinates,layer=L.marker([c[1],c[0]],{icon:cityIcon(!!p.capital)});layer.feature=f;layer.bindTooltip((p.capital?'Столица: ':'Город: ')+(p.name||''),{sticky:true});drawnItems.addLayer(layer);if(canEdit&&currentUser&&p.created_by===currentUser.id)editableItems.addLayer(layer)}else if(f.geometry?.type==='Point'&&p.militaryType){const c=f.geometry.coordinates,layer=L.marker([c[1],c[0]],{icon:militaryIcon(p.militaryType)});layer.feature=f;layer.bindTooltip((p.name||'Военный объект')+' · '+(p.kindLabel||'Объект'),{sticky:true});drawnItems.addLayer(layer);if(canEdit&&currentUser&&p.created_by===currentUser.id)editableItems.addLayer(layer)}else if(f.geometry?.type==='LineString'&&p.kind==='rp_direction'){const coords=f.geometry.coordinates,latlngs=coords.map(c=>[c[1],c[0]]),line=L.polyline(latlngs,{color:p.color||'#f2c14e',weight:4,opacity:.9});line.feature=f;line.bindTooltip('RP-направление: '+(p.name||'Без подписи'),{sticky:true});drawnItems.addLayer(line);if(canEdit&&currentUser&&p.created_by===currentUser.id)editableItems.addLayer(line);if(latlngs.length>=2){const a=map.latLngToLayerPoint(latlngs[latlngs.length-2]),b=map.latLngToLayerPoint(latlngs[latlngs.length-1]),angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;const head=L.marker(latlngs[latlngs.length-1],{interactive:false,icon:L.divIcon({className:'rp-direction-arrow',html:'<span style="display:block;color:'+(p.color||'#f2c14e')+';font-size:25px;line-height:24px;transform:rotate('+angle+'deg);text-shadow:0 1px 3px #111">➤</span>',iconSize:[24,24],iconAnchor:[12,12]})});directionDecorations.addLayer(head)}}else{const group=L.geoJSON(f,{style:territoryStyle,onEachFeature:(feature,l)=>l.bindTooltip((p.name||'Участок')+' · '+(p.owner||'Владелец не указан'),{sticky:true})});group.eachLayer(layer=>{layer.feature=f;drawnItems.addLayer(layer);if(canEdit&&currentUser&&p.created_by===currentUser.id)editableItems.addLayer(layer)})}});customLayersDirty=false}
 if(baseMode){if(map.hasLayer(drawnItems))map.removeLayer(drawnItems);if(map.hasLayer(editableItems))map.removeLayer(editableItems);if(drawControlAdded){map.removeControl(drawControl);drawControlAdded=false}}else{if(!map.hasLayer(drawnItems))map.addLayer(drawnItems);if(!map.hasLayer(editableItems))map.addLayer(editableItems);if(canEdit&&!drawControlAdded){map.addControl(drawControl);drawControlAdded=true}else if(!canEdit&&drawControlAdded){map.removeControl(drawControl);drawControlAdded=false}}
 buildList('countries',$('filter').value);buildList('playerCountries',$('playerFilter').value);$('count').textContent=Object.keys(edits).length+customAreas.length+' изменений';syncMapLayers()
}
let renderFramePending=false;
function renderMap(){
 if(renderFramePending)return;
 renderFramePending=true;
 requestAnimationFrame(()=>{
  renderFramePending=false;
  try{renderMapNow();requestAnimationFrame(()=>map.invalidateSize({pan:false,debounceMoveend:true}))}catch(error){console.error('PolitLand map render:',error);$('status').textContent='Ошибка отображения карты: '+(error?.message||'неизвестная ошибка')}
 });
}
function setMode(base){occupiedMode=false;if(baseMode!==base){geoNeedsRebuild=true;customLayersDirty=true}baseMode=base;$('adminPanel').classList.toggle('hidden',!adminPage||appRole!=='admin');$('baseInfo').classList.toggle('hidden',!base||adminPage);$('playerPanel').classList.toggle('hidden',base||editorPage||adminPage);$('editor').classList.toggle('hidden',base||!editorPage||!canEdit||adminPage);$('playerTab').classList.toggle('active',!base&&!editorPage&&!adminPage);$('editTab').classList.toggle('active',!base&&editorPage&&!adminPage);$('adminTab').classList.toggle('active',adminPage);$('baseTab').classList.toggle('active',base&&!adminPage);$('export').classList.toggle('hidden',!editorPage||!canEdit||!canDo('import_export')||base||adminPage);$('import').classList.toggle('hidden',!editorPage||!canEdit||!canDo('import_export')||base||adminPage);$('mapLabel').textContent=adminPage?'Администрирование · закрытый раздел':occupiedMode?'Занятые страны · государства с действующим лидером':base?'Карта без изменений':editorPage?'Редактор территорий':'Карта игроков · просмотр территорий';$('shell').classList.toggle('occupied-view',occupiedMode);$('tabsBar').classList.toggle('hidden',occupiedMode);renderMap()}
const editUndoStack=[],editRedoStack=[];
let lastEditSnapshot=null,applyingHistory=false;
function editSnapshot(){return JSON.stringify({edits,customAreas})}
function updateHistoryButtons(){
 const u=$('undoEdit'),r=$('redoEdit');
 if(u)u.disabled=!editUndoStack.length;
 if(r)r.disabled=!editRedoStack.length;
 const h=$('historyHint');
 if(h)h.textContent='Отмен: '+editUndoStack.length+' · Повторов: '+editRedoStack.length+' · Черновик сохраняется на этом устройстве.';
}
function restoreEditSnapshot(raw){
 try{const state=JSON.parse(raw);edits=state.edits||{};customAreas=state.customAreas||[];invalidateMapGeometry();persistLocal();renderMap();applyingHistory=true;save();applyingHistory=false;updateHistoryButtons()}catch(err){console.error('Не удалось восстановить действие:',err)}
}
$('undoEdit').onclick=()=>{if(!editUndoStack.length)return;editRedoStack.push(editSnapshot());restoreEditSnapshot(editUndoStack.pop())};
$('redoEdit').onclick=()=>{if(!editRedoStack.length)return;editUndoStack.push(editSnapshot());restoreEditSnapshot(editRedoStack.pop())};
lastEditSnapshot=editSnapshot();updateHistoryButtons();
function persistLocal(){try{localStorage.setItem('politlandEdits',JSON.stringify(edits));localStorage.setItem('politlandCustomAreas',JSON.stringify(customAreas));return true}catch(err){console.warn('PolitLand: локальный черновик не помещается в хранилище браузера:',err);return false}}
let remoteCountrySnapshot=null,remoteOwnAreaSnapshot=null,removedCountryKeys=new Set(),pendingAuditAction='area_update',pendingAuditSummary='Изменения карты';
function countrySnapshot(rows){return JSON.stringify((rows||[]).map(r=>[r.country_key,r.owner,r.color,r.updated_by]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))))}
function areaSnapshot(rows){return JSON.stringify((rows||[]).filter(r=>r.created_by===currentUser?.id).map(r=>[r.id||'',r.owner,r.color,r.geojson]).sort((a,b)=>String(a[0]).localeCompare(String(b[0]))))}
let saveInProgress=false,saveQueued=false;
async function save(){
 if(!canEdit||!canDo('edit_territories',$('country').value)||!currentUser){$('status').textContent='У вашей роли нет разрешения на изменение территорий.';return}
 if(saveInProgress){saveQueued=true;persistLocal();$('status').textContent='Изменения поставлены в очередь на сохранение…';return}
 saveInProgress=true;
 const currentSnapshot=editSnapshot();
 if(!applyingHistory&&lastEditSnapshot!==null&&currentSnapshot!==lastEditSnapshot){editUndoStack.push(lastEditSnapshot);if(editUndoStack.length>30)editUndoStack.shift();editRedoStack.length=0}
 lastEditSnapshot=currentSnapshot;updateHistoryButtons();
 const draftSaved=persistLocal();renderMap();$('status').textContent='Сохраняем изменения в общей базе…';
 try{
  const [{data:remoteCountries,error:checkCountries},{data:remoteAreas,error:checkAreas}]=await Promise.all([
   sb.from('country_edits').select('*'),
   sb.from('custom_areas').select('id,owner,color,geojson,created_by').eq('created_by',currentUser.id)
  ]);
  if(checkCountries)throw checkCountries;
  if(checkAreas)throw checkAreas;
  if(remoteCountrySnapshot!==null&&countrySnapshot(remoteCountries)!==remoteCountrySnapshot)throw new Error('Обнаружено параллельное изменение карты. Обнови страницу перед повторным сохранением.');
  if(remoteOwnAreaSnapshot!==null&&areaSnapshot(remoteAreas)!==remoteOwnAreaSnapshot)throw new Error('Твои объекты изменились в другой вкладке. Обнови страницу перед повторным сохранением.');
  if(removedCountryKeys.size){
   const {error:removeErr}=await sb.from('country_edits').delete().in('country_key',[...removedCountryKeys]);
   if(removeErr)throw removeErr;
   removedCountryKeys.clear();
  }
  const countryRows=Object.entries(edits).map(([country_key,e])=>({country_key,owner:e.owner,color:e.color,updated_by:currentUser.id}));
  if(countryRows.length){const {error}=await sb.from('country_edits').upsert(countryRows,{onConflict:'country_key'});if(error)throw error}
  const ownAreas=customAreas.filter(f=>f.properties?.created_by===currentUser.id);
  const usedIds=new Set();
  const rows=ownAreas.map(f=>{
   let id=f.properties?.local_id;
   if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(id||'')))id=crypto.randomUUID();
   f.properties={...(f.properties||{}),local_id:id};
   usedIds.add(id);
   return {id,owner:f.properties.owner||'Территория',color:f.properties.color||'#69a7ff',geojson:f,created_by:currentUser.id};
  });
  if(rows.length){const {error}=await sb.from('custom_areas').upsert(rows,{onConflict:'id'});if(error)throw error}
  const removedIds=(remoteAreas||[]).map(r=>r.id).filter(id=>!usedIds.has(id));
  if(removedIds.length){const {error}=await sb.from('custom_areas').delete().eq('created_by',currentUser.id).in('id',removedIds);if(error)throw error}
  const [{data:afterCountries,error:afterCountryError},{data:afterAreas,error:afterAreaError}]=await Promise.all([
   sb.from('country_edits').select('*'),
   sb.from('custom_areas').select('id,owner,color,geojson,created_by').eq('created_by',currentUser.id)
  ]);
  if(afterCountryError)throw afterCountryError;
  if(afterAreaError)throw afterAreaError;
  remoteCountrySnapshot=countrySnapshot(afterCountries);remoteOwnAreaSnapshot=areaSnapshot(afterAreas);
  $('status').textContent=draftSaved?'Изменения сохранены в общей базе.':'Изменения сохранены в базе, но локальный черновик не удалось обновить.';
  try{await sb.from('admin_audit_logs').insert({actor_id:currentUser.id,action:pendingAuditAction,target_id:'world_map',details:{summary:pendingAuditSummary,description:'Сохранено изменений стран: '+Object.keys(edits).length+'; пользовательских объектов и территорий: '+customAreas.length}})}catch(logErr){console.warn('Журнал карты недоступен для записи:',logErr)}
  pendingAuditAction='area_update';pendingAuditSummary='Изменения карты';
 }catch(err){
  console.error('PolitLand save:',err);
  $('status').textContent='Ошибка синхронизации: '+(err.message||'проверь права доступа')+'. Локальный черновик '+(draftSaved?'сохранён.':'не удалось сохранить — экспортируй изменения.');
 }finally{
  saveInProgress=false;
  if(saveQueued){saveQueued=false;queueMicrotask(()=>save())}
 }
}
$('apply').onclick=()=>{const k=$('country').value,target=features.find(f=>keyOf(f)===k),flag=$('flagUrl').value.trim();if((flag!==((edits[k]?.flag_url)||'')||$('color').value!==(edits[k]?.color||defaultColor(target)))&&!canDo('manage_flags')){$('status').textContent='У вашей роли нет разрешения на изменение флагов.';return}if(!k||!target){$('status').textContent='Сначала выбери страну.';return}if(flag&&!/^https?:\/\//i.test(flag)){$('status').textContent='Ссылка на флаг должна начинаться с http:// или https://';return}removedCountryKeys.delete(k);pendingAuditAction='country_update';pendingAuditSummary='Обновлено государство: '+nameOf(target);edits[k]={...(edits[k]||{}),owner:nameOf(target),color:$('color').value,flag_url:flag};const ix=customAreas.findIndex(f=>f.properties?.kind==='country_meta'&&f.properties?.country_key===k&&f.properties?.created_by===currentUser?.id);const meta={type:'Feature',properties:{kind:'country_meta',country_key:k,flag_url:flag,owner:nameOf(target),color:$('color').value,created_by:currentUser.id,local_id:'meta-'+k},geometry:{type:'Point',coordinates:[0,0]}};if(ix>=0)customAreas[ix]=meta;else if(flag)customAreas.push(meta);$('owner').value=nameOf(target);renderMap();save()};
$('clear').onclick=()=>{const k=$('country').value,target=features.find(f=>keyOf(f)===k);if(k&&edits[k]){removedCountryKeys.add(k);customAreas=customAreas.filter(f=>!(f.properties?.kind==='country_meta'&&f.properties?.country_key===k&&f.properties?.created_by===currentUser?.id));pendingAuditAction='country_reset';pendingAuditSummary='Сброшено государство: '+nameOf(target);delete edits[k];$('owner').value=target?nameOf(target):'';$('color').value=target?defaultColor(target):'#3978c6';save()}};
$('filter').oninput=()=>buildList('countries',$('filter').value);$('playerFilter').oninput=()=>buildList('playerCountries',$('playerFilter').value);$('country').onchange=()=>{selected=$('country').value;const e=edits[selected],f=features.find(x=>keyOf(x)===selected);$('selectedCountry').textContent=f?'Выбрано: '+nameOf(f):'Страна не выбрана';$('owner').value=nameOf(f);$('color').value=e?.color||(f?defaultColor(f):'#3978c6');focusCountry(f)};
function closeNav(){$('navOverlay').classList.add('hidden');$('menuBtn').setAttribute('aria-expanded','false')}function openNav(){$('navOverlay').classList.remove('hidden');$('menuBtn').setAttribute('aria-expanded','true')}function showOccupiedCountries(){adminPage=false;editorPage=false;baseMode=false;occupiedMode=true;closeNav();$('adminPanel').classList.add('hidden');$('baseInfo').classList.add('hidden');$('playerPanel').classList.add('hidden');$('editor').classList.add('hidden');$('playerTab').classList.remove('active');$('editTab').classList.remove('active');$('adminTab').classList.remove('active');$('baseTab').classList.remove('active');$('mapLabel').textContent='Занятые страны · государства с действующим лидером';$('shell').classList.add('occupied-view');$('tabsBar').classList.add('hidden');renderMap();loadLeaders()}$('menuBtn').onclick=()=>{if($('navOverlay').classList.contains('hidden'))openNav();else closeNav()};$('navClose').onclick=closeNav;$('navOverlay').addEventListener('click',e=>{if(e.target===$('navOverlay'))closeNav()});$('navMap').onclick=()=>{adminPage=false;editorPage=false;closeNav();$('shell').classList.remove('occupied-view');$('tabsBar').classList.remove('hidden');setMode(false)};$('navOccupied').onclick=()=>showOccupiedCountries();$('navEditor').onclick=()=>{$('editTab').click();closeNav()};$('navAdmin').onclick=()=>{$('adminTab').click();closeNav()};$('playerTab').onclick=()=>{adminPage=false;editorPage=false;setMode(false)};$('editTab').onclick=()=>{if(!canEdit)return;adminPage=false;editorPage=true;setMode(false)};$('adminTab').onclick=async()=>{if(appRole!=='admin')return;adminPage=true;editorPage=false;setMode(false);await loadAdminData()};$('baseTab').onclick=()=>{adminPage=false;editorPage=false;setMode(true)};
$('accountBtn').onclick=()=>{$('authScreen').classList.remove('hidden')};$('closeAuth').onclick=()=>{if(currentUser)$('authScreen').classList.add('hidden')};
function setAuthMode(mode){authMode=mode;const registering=mode==='register';$('modeLogin').classList.toggle('active',!registering);$('modeRegister').classList.toggle('active',registering);$('usernameField').classList.toggle('hidden',!registering);$('signIn').classList.toggle('hidden',registering);$('signUp').classList.toggle('hidden',!registering);$('authTitle').textContent=registering?'Создать аккаунт':'Вход в PolitLand';$('authPassword').autocomplete=registering?'new-password':'current-password';$('authStatus').textContent=registering?'Аккаунт игрока создаётся автоматически.':'Введите почту и пароль.'}
$('modeLogin').onclick=()=>setAuthMode('login');$('modeRegister').onclick=()=>setAuthMode('register');
$('signOut').onclick=async()=>{const {error}=await sb.auth.signOut();$('authStatus').textContent=error?error.message:'Вы вышли из аккаунта.';if(!error){currentUser=null;canEdit=false;appRole='player';editorPage=false;$('authScreen').classList.add('hidden');await refreshAuth()}};
$('export').onclick=()=>{const blob=new Blob([JSON.stringify({version:2,edits,customAreas},null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='world-rp-map-edits.json';a.click();URL.revokeObjectURL(a.href)};
$('import').onclick=()=>$('importFile').click();$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const data=JSON.parse(await f.text());if(!data.edits||typeof data.edits!=='object')throw Error();edits=data.edits;customAreas=Array.isArray(data.customAreas)?data.customAreas:[];await save()}catch{$('status').textContent='Не удалось прочитать файл изменений.'}e.target.value=''};
map.on(L.Draw.Event.CREATED,e=>{if(baseMode||!canEdit||!currentUser)return;const layer=e.layer;if(layer instanceof L.Polygon){const key=$('country').value,target=features.find(f=>keyOf(f)===key);if(!target){alert('Сначала выбери страну-владельца в редакторе.');return}const owner=$('owner').value.trim()||nameOf(target),color=$('color').value,name=prompt('Название нового участка для '+owner+':','Участок — '+owner);if(!name?.trim())return;layer.setStyle(territoryStyle({properties:{color}}));layer.feature={type:'Feature',properties:{name:name.trim(),owner,color,country_key:key,kind:'territory',kindLabel:'Территория',created_by:currentUser.id},geometry:layer.toGeoJSON().geometry}}else{const kind=$('militaryType').value,labels={hq:'Штаб',base:'Военная база',airbase:'Авиабаза',naval:'Военно-морская база',logistics:'Логистический центр',radar:'Радарный объект'},name=prompt('Название объекта ('+labels[kind]+'):');if(!name?.trim())return;layer.setIcon(militaryIcon(kind));layer.feature={type:'Feature',properties:{name:name.trim(),militaryType:kind,kindLabel:labels[kind],created_by:currentUser.id},geometry:layer.toGeoJSON().geometry}}drawnItems.addLayer(layer);editableItems.addLayer(layer);customAreas=drawnItems.toGeoJSON().features;save()});
let freehandMode=false,freehandPoints=[],freehandPreview=null,freehandPointer=null;
let directionMode=false,directionPoints=[];
function setDirectionMode(enabled){directionMode=enabled;directionPoints=[];$('drawDirection').classList.toggle('active',enabled);$('drawDirection').textContent=enabled?'Отменить RP-направление':'➤ Добавить RP-направление';$('directionHint').textContent=enabled?'Нажми начальную и конечную точки. Для отмены нажми кнопку ещё раз.':'Условная стрелка для игровых обозначений: нажми две точки на карте. Видна всем игрокам.';if(enabled){setFreehandMode(false);cityMode=false;splitMode=false;map.getContainer().style.cursor='crosshair'}else map.getContainer().style.cursor=''}
$('drawDirection').onclick=()=>{if(!canEdit||!currentUser||baseMode||!editorPage){$('status').textContent='Инструмент доступен только редакторам.';return}setDirectionMode(!directionMode)};
map.on('click',e=>{if(!directionMode||baseMode||!canEdit||!canDo('edit_territories',$('country').value)||!currentUser)return;directionPoints.push(e.latlng);if(directionPoints.length===1){$('status').textContent='Начальная точка выбрана. Нажми конечную точку.';return}const name=prompt('Подпись RP-направления:','Игровое направление');if(!name?.trim()){setDirectionMode(false);return}const color=$('color').value||'#f2c14e',feature={type:'Feature',properties:{kind:'rp_direction',kindLabel:'RP-направление',name:name.trim(),color,created_by:currentUser.id,local_id:crypto.randomUUID()},geometry:{type:'LineString',coordinates:directionPoints.map(p=>[p.lng,p.lat])}};customAreas.push(feature);setDirectionMode(false);invalidateMapGeometry();pendingAuditAction='rp_direction_create';pendingAuditSummary='Добавлено RP-направление';save()});
function setFreehandMode(enabled){if(enabled&&directionMode)setDirectionMode(false);freehandMode=enabled;$('drawTerritory').classList.toggle('active',enabled);$('drawTerritory').textContent=enabled?'✏️ Завершить рисование (выкл.)':'✏️ Рисовать границу страны';$('drawHint').textContent=enabled?'Зажми экран/кнопку мыши и обведи контур страны. Отпусти, чтобы закончить.':'Выбери страну, включи рисование и обведи участок мышкой или пальцем.';if(!enabled&&freehandPreview){map.removeLayer(freehandPreview);freehandPreview=null}if(!enabled){freehandPoints=[];map.dragging.enable()}}
$('placeCity').onclick=()=>{if(!canEdit||!canDo('manage_cities')||!currentUser||!$('country').value||!$('cityName').value.trim()){$('status').textContent='Выбери страну и укажи название города.';return}cityMode=!cityMode;splitMode=false;splitPoints=[];$('placeCity').textContent=cityMode?'Нажми на карте для размещения':'📍 Разместить город'};
$('mergeTerritories').onclick=()=>{const key=$('country').value,items=customAreas.filter(f=>f.properties?.kind==='territory'&&f.properties?.country_key===key&&f.properties?.created_by===currentUser?.id);if(!canEdit||!canDo('merge_territories')||items.length<2){$('status').textContent='Нужно минимум два своих участка выбранной страны.';return}try{const merged=turf.union(turf.featureCollection(items.map(f=>turf.feature(f.geometry,f.properties||{}))));if(!merged)throw Error('Пустой результат');pendingAuditAction='territory_merge';pendingAuditSummary='Объединены участки государства '+key;customAreas=customAreas.filter(f=>!items.includes(f));merged.properties={...(items[0].properties||{}),kind:'territory',country_key:key,created_by:currentUser.id,local_id:'merge-'+Date.now()};customAreas.push(merged);invalidateMapGeometry();save()}catch(err){$('status').textContent='Не удалось объединить: '+err.message}};
$('copyTerritory').onclick=()=>{const from=$('country').value,to=$('copyTarget').value;if(!canEdit||!canDo('copy_territories')||!currentUser||!from||!to||from===to){$('status').textContent='Выбери исходную и целевую страны.';return}const sources=customAreas.filter(f=>f.properties?.kind==='territory'&&f.properties?.country_key===from&&f.properties?.created_by===currentUser.id);if(!sources.length){$('status').textContent='Свои участки выбранной страны не найдены.';return}const dest=features.find(f=>keyOf(f)===to),stamp=Date.now(),copies=sources.map((src,i)=>{const copy=JSON.parse(JSON.stringify(src));copy.properties={...copy.properties,local_id:'copy-'+stamp+'-'+i,country_key:to,country_name:dest?nameOf(dest):to,owner:dest?nameOf(dest):to,created_by:currentUser.id,name:(copy.properties?.name||'Территория')+' (копия)'};return copy});pendingAuditAction='territory_copy';pendingAuditSummary='Скопировано участков из '+from+' в '+to+': '+copies.length;customAreas.push(...copies);invalidateMapGeometry();save()};
$('splitTerritory').onclick=()=>{if(!canEdit||!canDo('split_territories')||!currentUser)return;if(!splitMode){splitMode=true;cityMode=false;splitPoints=[];$('splitTerritory').textContent='Завершить разделение';$('geometryHint').textContent='Поставь точки линии через территорию, затем нажми «Завершить разделение».';return}splitMode=false;$('splitTerritory').textContent='Разделить участок';const key=$('country').value,src=customAreas.find(f=>f.properties?.kind==='territory'&&f.properties?.country_key===key&&f.properties?.created_by===currentUser.id);try{if(!src||splitPoints.length<2)throw Error('Нужны свой участок и минимум две точки линии');const cutter=turf.buffer(turf.lineString(splitPoints),0.15,{units:'kilometers',steps:4}),result=turf.difference(turf.featureCollection([turf.feature(src.geometry,src.properties||{}),cutter]));if(!result||result.geometry?.type!=='MultiPolygon')throw Error('Линия должна пересечь участок насквозь и разделить его на две части');pendingAuditAction='territory_split';pendingAuditSummary='Разделён участок государства '+key;src.geometry=result.geometry;src.properties.local_id='split-'+Date.now();splitPoints=[];invalidateMapGeometry();save()}catch(err){splitPoints=[];$('status').textContent='Разделение не выполнено: '+err.message}};
map.on('click',e=>{if(cityMode){const key=$('country').value,target=features.find(f=>keyOf(f)===key),name=$('cityName').value.trim();if(!target||!name||!currentUser)return;pendingAuditAction='city_create';pendingAuditSummary='Добавлен город: '+name;customAreas.push({type:'Feature',properties:{kind:'city',name,capital:$('cityCapital').checked,kindLabel:$('cityCapital').checked?'Столица':'Город',country_key:key,owner:nameOf(target),color:edits[key]?.color||defaultColor(target),created_by:currentUser.id,local_id:'city-'+Date.now()},geometry:{type:'Point',coordinates:[e.latlng.lng,e.latlng.lat]}});cityMode=false;$('placeCity').textContent='📍 Разместить город';invalidateMapGeometry();save()}else if(splitMode){splitPoints.push([e.latlng.lng,e.latlng.lat]);$('geometryHint').textContent='Точек линии: '+splitPoints.length}}); 
$('drawTerritory').onclick=()=>{const key=$('country').value;if(!key){$('status').textContent='Сначала выбери страну.';return}if(!canEdit||!currentUser)return;setFreehandMode(!freehandMode);$('status').textContent=freehandMode?'Режим рисования включён. Обведи участок на карте.':'Режим рисования выключен.'};
const mapEl=map.getContainer();
mapEl.addEventListener('pointerdown',e=>{if(!freehandMode||baseMode||!canEdit||!currentUser)return;const key=$('country').value,target=features.find(f=>keyOf(f)===key);if(!target){$('status').textContent='Сначала выбери страну.';return}$('color').value=edits[key]?.color||defaultColor(target);e.preventDefault();e.stopPropagation();freehandPointer=e.pointerId;try{mapEl.setPointerCapture(e.pointerId)}catch{}map.dragging.disable();freehandPoints=[map.mouseEventToLatLng(e)];if(freehandPreview)map.removeLayer(freehandPreview);freehandPreview=L.polyline(freehandPoints,{color:$('color').value,weight:3,dashArray:'6 5'}).addTo(map)},true);
mapEl.addEventListener('pointermove',e=>{if(!freehandMode||freehandPointer!==e.pointerId)return;e.preventDefault();e.stopPropagation();const rect=mapEl.getBoundingClientRect(),pt=L.point(e.clientX-rect.left,e.clientY-rect.top),last=freehandPoints[freehandPoints.length-1],lastPt=map.latLngToContainerPoint(last);if(pt.distanceTo(lastPt)>=3){freehandPoints.push(map.containerPointToLatLng(pt));freehandPreview?.setLatLngs(freehandPoints)}},true);
function finishFreehand(e){
 if(freehandPointer!==e.pointerId)return;
 e.preventDefault();e.stopPropagation();freehandPointer=null;map.dragging.enable();
 if(freehandPreview){map.removeLayer(freehandPreview);freehandPreview=null}
 const pts=freehandPoints;freehandPoints=[];
 if(pts.length<3){$('status').textContent='Контур слишком короткий — обведи участок ещё раз.';return}
 const key=$('country').value,target=features.find(f=>keyOf(f)===key);if(!target)return;
 const owner=nameOf(target),color=edits[key]?.color||defaultColor(target);$('color').value=color;
 const draft=L.polygon(pts).toGeoJSON(),draftAreaKm2=turf.area(draft)/1000000;
 if(!confirm('Предпросмотр участка: примерно '+Math.round(draftAreaKm2).toLocaleString('ru-RU')+' км². Добавить эту территорию?')){$('status').textContent='Добавление отменено.';setFreehandMode(false);return}
 let merged=mergeCountryTerritory(target,draft);
 if(merged?.requiresConfirmation){
  const km=Math.round(merged.distance);
  if(!confirm('Внимание! Новый участок находится примерно в '+km+' км от ближайшей границы государства. Он будет добавлен отдельной территорией без соединительной линии. Продолжить?')){$('status').textContent='Изменение отменено.';setFreehandMode(false);return}
  merged=mergeCountryTerritory(target,draft,true);
 }
 if(!merged||merged.requiresConfirmation){$('status').textContent='Не удалось проверить участок. Попробуй нарисовать контур ещё раз.';setFreehandMode(false);return}
 const feature={type:'Feature',properties:{name:owner,owner,country_name:owner,color,country_key:key,kind:'territory',kindLabel:'Территория',created_by:currentUser.id,local_id:'territory-'+Date.now()},geometry:draft.geometry};
 customAreas.push(feature);invalidateMapGeometry();setFreehandMode(false);pendingAuditAction='area_create';pendingAuditSummary='Добавлен участок государства '+owner;save();
}
mapEl.addEventListener('pointerup',finishFreehand,true);mapEl.addEventListener('pointercancel',finishFreehand,true);
const syncOwnedDrawnAreas=()=>{const own=editableItems.getLayers().map(layer=>{const f=layer.toGeoJSON();return {...f,properties:{...(layer.feature?.properties||f.properties||{}),created_by:currentUser?.id}}});customAreas=[...customAreas.filter(f=>f.properties?.created_by!==currentUser?.id),...own];customLayersDirty=true};map.on(L.Draw.Event.EDITED,()=>{syncOwnedDrawnAreas();save()});map.on(L.Draw.Event.DELETED,()=>{syncOwnedDrawnAreas();save()});
async function loadSharedData(){
 if(saveInProgress)return;
 const [{data:rows,error},{data:areas,error:areaErr}]=await Promise.all([
  sb.from('country_edits').select('*'),
  sb.from('custom_areas').select('*')
 ]);
 if(error){console.error(error);$('status').textContent='Не удалось загрузить общие изменения: '+error.message;return}
 if(areaErr){console.error(areaErr);$('status').textContent='Не удалось загрузить территории: '+areaErr.message+'. Локальные данные не перезаписаны.';return}
 edits={};(rows||[]).forEach(r=>edits[r.country_key]={owner:r.owner,color:r.color});
 remoteCountrySnapshot=countrySnapshot(rows);
 customAreas=(areas||[]).map(r=>({...r.geojson,properties:{...(r.geojson?.properties||{}),owner:r.owner,color:r.color,created_by:r.created_by,local_id:r.id||r.geojson?.properties?.local_id}}));
 remoteOwnAreaSnapshot=areaSnapshot(areas||[]);
 customAreas.filter(f=>f.properties?.kind==='country_meta').forEach(f=>{const k=f.properties.country_key;if(k){edits[k]=edits[k]||{};edits[k].flag_url=f.properties.flag_url||''}});
 invalidateMapGeometry();persistLocal();if(features.length)renderMap();$('status').textContent='Общая карта синхронизирована.'
}

const withRequestTimeout=(promise,label,ms=10000)=>Promise.race([promise,new Promise((_,reject)=>setTimeout(()=>reject(new Error(label+' не ответил за '+(ms/1000)+' секунд')),ms))]);
async function loadLeadersNow(){
 const box=$('leadersPublic'),orgBox=$('organizationsPublic');
 if(box)box.textContent='Загружаем глав государств…';
 if(orgBox)orgBox.textContent='Загружаем организации…';
 const leaderTask=(async()=>{
  try{
   const {data,error}=await withRequestTimeout(sb.from('state_leaders').select('country_key,country_name,leader_name,discord_username,discord_nickname,discord_id').order('country_name'),'Загрузка глав государств');
   if(error)throw error;
   leaders=data||[];rebuildLeaderCountryIndex();
   if(occupiedMode){if(geoLayer)geoLayer.setStyle(style);renderMap()}
   if(!box)return;
   box.replaceChildren();
   if(!leaders.length){const empty=document.createElement('p');empty.className='hint';empty.textContent='Пока нет добавленных глав государств.';box.append(empty);return}
   for(const item of leaders){const card=document.createElement('div'),strong=document.createElement('strong'),meta=document.createElement('span');card.className='leader-card';const countryName=(!item.country_name||/страна не определена/i.test(item.country_name))?'Неизвестно':item.country_name;strong.textContent=countryName+' — '+(item.leader_name||'Имя не указано');meta.textContent='Discord: '+(item.discord_username||'не указан')+' · Ник: '+(item.discord_nickname||'не указан');card.append(strong,meta);box.append(card)}
  }catch(error){console.error('PolitLand state_leaders:',error);if(box)box.textContent='Главы государств не загружены: '+(error?.message||'ошибка запроса')}
 })();
 const orgTask=(async()=>{
  try{
   const {data,error}=await withRequestTimeout(sb.from('state_organizations').select('discord_id,organization_type,display_name,discord_username,discord_nickname,country_key,country_name').order('organization_type').order('country_name'),'Загрузка организаций');
   if(error)throw error;
   if(!orgBox)return;
   orgBox.replaceChildren();
   const groups=[['ЧВК','ЧВК'],['Террористическая организация','Террористические организации'],['Спецслужба','Спецслужбы']];
   for(const [type,label] of groups){const heading=document.createElement('h3'),list=document.createElement('div');heading.textContent=label;heading.style.cssText='font-size:12px;color:var(--muted);margin:8px 0 2px';list.className='leader-list';const rows=(data||[]).filter(item=>item.organization_type===type);if(!rows.length){const empty=document.createElement('p');empty.className='hint';empty.textContent='Пока нет записей.';list.append(empty)}for(const item of rows){const card=document.createElement('div'),strong=document.createElement('strong'),meta=document.createElement('span');card.className='leader-card';const countryName=(!item.country_name||/страна не определена/i.test(item.country_name))?'Неизвестно':item.country_name;strong.textContent=countryName+' — '+(item.display_name||'Без названия');meta.textContent='Discord: '+(item.discord_username||'не указан')+' · Ник: '+(item.discord_nickname||'не указан');card.append(strong,meta);list.append(card)}orgBox.append(heading,list)}
  }catch(error){console.error('PolitLand state_organizations:',error);if(orgBox)orgBox.textContent='Организации не загружены: '+(error?.message||'ошибка запроса')}
 })();
 await Promise.allSettled([leaderTask,orgTask]);
}

function loadLeaders(){
 if(leadersLoadPromise){leadersReloadRequested=true;return leadersLoadPromise}
 leadersLoadPromise=(async()=>{
  do{leadersReloadRequested=false;await loadLeadersNow()}while(leadersReloadRequested)
 })().finally(()=>{leadersLoadPromise=null});
 return leadersLoadPromise;
}
$('saveLeader').onclick=async()=>{if(!canEdit||!canDo('manage_leaders')||!currentUser){$('status').textContent='У вашей роли нет разрешения на управление главами государств.';return}const key=$('country').value,f=features.find(x=>keyOf(x)===key),leader=$('leaderName').value.trim(),discord=$('leaderDiscord').value.trim().replace(/^@/,''),discordId=$('leaderDiscordId').value.trim();if(!key||!f||!leader||!discord){$('status').textContent='Выбери страну и заполни имя главы и Discord username.';return}if(discordId&&!/^\d{17,20}$/.test(discordId)){$('status').textContent='Discord ID должен содержать 17–20 цифр.';return}const {error}=await sb.from('state_leaders').upsert({country_key:key,country_name:nameOf(f),leader_name:leader,discord_username:discord,discord_id:discordId||null,updated_by:currentUser.id},{onConflict:'country_key'});if(error){$('status').textContent='Не удалось сохранить: '+error.message;return}$('status').textContent='Глава государства сохранён.';$('leaderName').value='';$('leaderDiscord').value='';$('leaderDiscordId').value='';await loadLeaders()};
async function resetWorldMap(){if(appRole!=='admin'||!currentUser)return;const out=$('resetStatus');if(!confirm('СБРОСИТЬ ВСЕ ИЗМЕНЕНИЯ? Будут удалены раскраска стран, все нарисованные территории и все добавленные объекты у всех редакторов. Исходная карта останется.'))return;if(!confirm('Последнее подтверждение: удалить раскраску стран, территории, объекты и всех глав государств?'))return;out.textContent='Удаляем изменения стран и все добавленные территории…';const {error:countryError}=await sb.from('country_edits').delete().neq('country_key','');if(countryError){out.textContent='Не удалось сбросить страны: '+countryError.message;return}const {error:areaError}=await sb.from('custom_areas').delete().neq('owner','__POLITLAND_NO_MATCH__');if(areaError){out.textContent='Страны сброшены, но территории/объекты не удалены: '+areaError.message+' Проверьте RLS-политику DELETE для администратора в custom_areas.';return}const {data:deletedLeaders,error:leadersError}=await sb.from('state_leaders').delete().neq('country_key','').select('country_key');if(leadersError){out.textContent='Карта сброшена, но список глав государств не удалён: '+leadersError.message+' Проверьте RLS-политику DELETE для администратора в state_leaders.';return}if(!deletedLeaders||deletedLeaders.length===0){out.textContent='Карта сброшена, но главы государств остались: Supabase не разрешил удаление. Добавьте DELETE-политику для роли admin в таблице state_leaders.';return}edits={};customAreas=[];invalidateMapGeometry();persistLocal();renderMap();out.textContent='Готово: раскраска стран, территории, объекты и список глав государств удалены. Удалено глав: '+deletedLeaders.length+'. Исходная карта сохранена.';await loadLeaders();await loadAdminData()}
$('resetWorld').onclick=resetWorldMap;
const permissionLabels={edit_territories:'Изменять территории',manage_cities:'Добавлять города и столицы',copy_territories:'Копировать территории',merge_territories:'Объединять территории',split_territories:'Разделять территории',manage_flags:'Менять флаги и цвета',manage_leaders:'Управлять главами государств',import_export:'Импортировать и экспортировать карту'};
function canDo(permission,countryKey){if(appRole==='admin')return true;const k=countryKey===undefined?($('country')?.value||''):countryKey,o=userPermissionCache[permission];if(o&&(!o.expires_at||Date.parse(o.expires_at)>Date.now())){if(!o.enabled)return false;if(o.country_keys?.length)return !!k&&o.country_keys.includes(k);return true}const v=rolePermissionCache[appRole]?.[permission];return v===undefined?appRole==='moderator':!!v}
async function loadCurrentRolePermissions(){rolePermissionCache[appRole]={};userPermissionCache={};if(!currentUser)return;const [{data:r,error:re},{data:u,error:ue}]=await Promise.all([sb.from('politland_role_permissions').select('permission,enabled').eq('role',appRole),sb.from('politland_user_permissions').select('permission,enabled,expires_at,country_keys').eq('user_id',currentUser.id)]);if(!re)(r||[]).forEach(x=>rolePermissionCache[appRole][x.permission]=!!x.enabled);else console.warn(re.message);if(!ue)(u||[]).forEach(x=>userPermissionCache[x.permission]=x);else console.warn(ue.message)}
const permissionGroups={'Карта и территории':['edit_territories','copy_territories','merge_territories','split_territories','import_export'],'Города и флаги':['manage_cities','manage_flags'],'Управление':['manage_leaders']};
function renderPersonPermissions(){const uid=$('permUser')?.value,box=$('permCategories');if(!box)return;box.replaceChildren();if(!uid){$('permPreview').textContent='Выбери человека для предпросмотра доступа.';return}const u=adminUsersCache.find(x=>x.id===uid),role=u?.role||'player',scope=$('permCountry').value,active=(window.__politlandRoleRows||[]).filter(x=>x.role===role),overrides=window.__politlandPermRows||[],effective=Object.keys(permissionLabels).filter(k=>{const ov=overrides.find(x=>x.user_id===uid&&x.permission===k),valid=ov&&(!ov.expires_at||Date.parse(ov.expires_at)>Date.now()),base=active.find(x=>x.permission===k)?.enabled??(role==='moderator');if(valid){if(!ov.enabled)return false;if(ov.country_keys?.length)return !!scope&&ov.country_keys.includes(scope);return true}return !!base});$('permPreview').textContent='Доступ: '+(u?.username||u?.email||uid)+' · роль '+role+'. Разрешено: '+effective.map(k=>permissionLabels[k]).join(', ')+(scope?' · выбранное государство':' · общие права');const q=$('permSearch').value.toLocaleLowerCase('ru');for(const [group,keys] of Object.entries(permissionGroups)){const shown=keys.filter(k=>permissionLabels[k].toLocaleLowerCase('ru').includes(q));if(!shown.length)continue;const d=document.createElement('details'),sum=document.createElement('summary'),body=document.createElement('div'),actions=document.createElement('div');d.className='perm-category';d.dataset.keys=JSON.stringify(shown);sum.textContent=group+' · '+shown.length;body.className='perm-category-body';actions.className='perm-actions';for(const [txt,val] of [['Включить все',true],['Отключить все',false]]){const btn=document.createElement('button');btn.type='button';btn.textContent=txt;btn.onclick=()=>savePermissionBatch(uid,shown,val);actions.append(btn)}body.append(actions);for(const key of shown){const label=document.createElement('label'),check=document.createElement('input'),span=document.createElement('span'),row=(window.__politlandPermRows||[]).find(x=>x.user_id===uid&&x.permission===key);label.className='perm-item';check.type='checkbox';check.checked=!!row?.enabled;check.onchange=()=>savePersonPermission(uid,key,check.checked);span.textContent=permissionLabels[key];label.append(check,span);body.append(label)}d.append(sum,body);box.append(d)}}
async function savePersonPermission(uid,key,enabled){return savePermissionBatch(uid,[key],enabled)}
async function savePermissionBatch(uid,keys,val){
 if(!uid||!Array.isArray(keys)||!keys.length||!currentUser||appRole!=='admin')return;
 const uniqueKeys=[...new Set(keys)].filter(key=>Object.hasOwn(permissionLabels,key));
 if(!uniqueKeys.length)return;
 const days=Number($('permDuration').value),country=$('permCountry').value;
 const expires_at=days?new Date(Date.now()+days*86400000).toISOString():null,country_keys=country?[country]:null;
 const rows=uniqueKeys.map(permission=>({user_id:uid,permission,enabled:val,expires_at,country_keys,updated_by:currentUser.id}));
 $('permStatus').textContent='Сохраняем '+uniqueKeys.length+' разрешений…';
 const {error}=await sb.from('politland_user_permissions').upsert(rows,{onConflict:'user_id,permission'});
 if(error){$('permStatus').textContent='Ошибка сохранения прав: '+error.message;return}
 const cached=window.__politlandPermRows||[];
 for(const item of rows){const i=cached.findIndex(x=>x.user_id===uid&&x.permission===item.permission);const value={user_id:uid,permission:item.permission,enabled:item.enabled,expires_at:item.expires_at,country_keys:item.country_keys};if(i<0)cached.push(value);else cached[i]=value}
 window.__politlandPermRows=cached;
 const auditRows=uniqueKeys.map(key=>({actor_id:currentUser.id,action:'permission_change',target_id:uid,details:{summary:permissionLabels[key],description:(val?'Выдано':'Отозвано')+' · '+(country||'все государства')+' · '+(days?days+' дней':'без срока')}}));
 const {error:auditError}=await sb.from('admin_audit_logs').insert(auditRows);
 $('permStatus').textContent=auditError?'Права сохранены, но журнал не обновился: '+auditError.message:'Сохранено: '+uniqueKeys.length+' разрешений. Изменения добавлены в журнал.';
 renderPersonPermissions()
}
async function loadPersonPermissionRows(uid){if(!uid){window.__politlandPermRows=[];return}const [{data,error},{data:roles,error:roleError}]=await Promise.all([sb.from('politland_user_permissions').select('user_id,permission,enabled,expires_at,country_keys').eq('user_id',uid),window.__politlandRoleRows?Promise.resolve({data:window.__politlandRoleRows,error:null}):sb.from('politland_role_permissions').select('role,permission,enabled')]);if(error){$('permStatus').textContent='Ошибка загрузки персональных прав: '+error.message;return}if(roleError){$('permStatus').textContent='Ошибка загрузки базовых прав: '+roleError.message;return}window.__politlandPermRows=data||[];window.__politlandRoleRows=roles||[]}
function setupPersonPermissionUI(){const sel=$('permUser'),country=$('permCountry');if(!sel)return;const fill=()=>{const q=$('permUserSearch').value.toLocaleLowerCase('ru'),old=sel.value;sel.replaceChildren(new Option('Выбери пользователя',''));adminUsersCache.filter(u=>[u.username,u.email,u.id].some(v=>(v||'').toLocaleLowerCase('ru').includes(q))).forEach(u=>sel.add(new Option((u.username||u.email||'Без имени')+' · '+String(u.id).slice(0,6),u.id)));if([...sel.options].some(o=>o.value===old))sel.value=old};fill();country.replaceChildren(new Option('Все государства',''));features.forEach(f=>country.add(new Option(nameOf(f),keyOf(f))));sel.onchange=async()=>{await loadPersonPermissionRows(sel.value);renderPersonPermissions()};$('permUserSearch').oninput=fill;$('permSearch').oninput=renderPersonPermissions;$('permCountry').onchange=renderPersonPermissions;for(const [id,val] of [['permGrantAll',true],['permRevokeAll',false]])$(id).onclick=()=>{const d=$('permCategories').querySelector('.perm-category[open]')||$('permCategories').querySelector('.perm-category');if(sel.value&&d)savePermissionBatch(sel.value,JSON.parse(d.dataset.keys),val)}}
let adminPageNumber=0,adminTotalUsers=0,adminHasMore=false,adminUsersRequestId=0,adminSearchTimer=null,adminLogsLoaded=false;
async function loadAdminUsersPage(){if(appRole!=='admin'||!currentUser)return;const requestId=++adminUsersRequestId,box=$('adminUsers'),q=$('adminSearch').value.trim(),from=adminPageNumber*25;box.textContent='Загружаем пользователей…';try{let query=sb.from('profiles').select('id,username,email,role,created_at').order('created_at',{ascending:false}).range(from,from+25);if(q){const safe=q.replace(/[,%()]/g,' ').trim();if(safe){const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(safe);query=uuid?query.eq('id',safe):query.or('username.ilike.%'+safe+'%,email.ilike.%'+safe+'%')}}const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);let result;try{result=await query.abortSignal(controller.signal)}finally{clearTimeout(timer)}if(requestId!==adminUsersRequestId)return;const {data,error}=result;if(error)throw error;const rows=data||[];adminHasMore=rows.length>25;const users=rows.slice(0,25);adminTotalUsers=from+users.length;adminUsersCache=users;$('adminUserCount').textContent='Показано: '+adminTotalUsers+(adminHasMore?'+':'')+' · страница '+(adminPageNumber+1);$('adminPrev').disabled=adminPageNumber===0;$('adminNext').disabled=!adminHasMore;$('adminPageLabel').textContent='Страница '+(adminPageNumber+1);box.replaceChildren();if(!users.length)box.textContent=q?'Ничего не найдено.':'Игроков пока нет.';for(const u of users){const card=document.createElement('div'),info=document.createElement('div'),name=document.createElement('strong'),meta=document.createElement('span'),role=document.createElement('select');card.className='admin-user';name.textContent=u.username||'Без имени';meta.textContent=(u.email||'Почта не указана')+' · ID: '+String(u.id||'').slice(0,6)+'…';meta.title='Полный ID: '+u.id;info.append(name,meta);['player','moderator','admin'].forEach(v=>{const o=document.createElement('option');o.value=v;o.textContent=v==='player'?'Игрок':v==='moderator'?'Редактор':'Администратор';role.append(o)});role.value=u.role;role.onchange=async()=>{if(u.id===currentUser.id&&role.value!=='admin'){role.value='admin';alert('Нельзя снять роль администратора с текущего аккаунта.');return}if(!confirm('Изменить роль пользователя '+(u.username||u.email)+' на «'+role.options[role.selectedIndex].text+'»?')){role.value=u.role;return}role.disabled=true;const nextRole=role.value,{error}=await sb.from('profiles').update({role:nextRole}).eq('id',u.id);role.disabled=false;if(error){alert('Не удалось изменить роль: '+error.message);role.value=u.role}else{const previous=u.role;u.role=nextRole;await sb.from('admin_audit_logs').insert({actor_id:currentUser.id,action:'role_change',target_id:u.id,details:{summary:'Изменена роль пользователя',description:previous+' → '+nextRole}});if($('permUser').value===u.id)renderPersonPermissions()}};card.append(info,role);box.append(card)}refreshPermissionUserOptions()}catch(error){if(requestId!==adminUsersRequestId)return;console.error('PolitLand loadAdminUsersPage:',error);box.textContent=error?.name==='AbortError'?'База не ответила за 15 секунд. Проверь подключение и права чтения таблицы profiles.':'Ошибка загрузки игроков: '+(error?.message||'неизвестная ошибка');$('adminUserCount').textContent='Список игроков не загружен';$('adminNext').disabled=true}}
function refreshPermissionUserOptions(){const sel=$('permUser');if(!sel)return;const old=sel.value;sel.replaceChildren(new Option('Выбери пользователя',''));adminUsersCache.forEach(u=>sel.add(new Option((u.username||u.email||'Без имени')+' · '+String(u.id).slice(0,6),u.id)));if([...sel.options].some(o=>o.value===old))sel.value=old;else if(old){window.__politlandPermRows=[];$('permPreview').textContent='Выбери человека на текущей странице.';$('permCategories').replaceChildren()}}
async function loadAdminLogs(){const box=$('adminLogs');box.textContent='Загружаем журнал…';const {data:logs,error}=await sb.from('admin_audit_logs').select('id,actor_id,action,target_id,details,created_at').order('created_at',{ascending:false}).limit(100);if(error){box.textContent='Ошибка загрузки журнала: '+error.message;return}box.replaceChildren();if(!logs?.length){box.textContent='Записей пока нет.';adminLogsLoaded=true;return}for(const item of logs){const card=document.createElement('div'),strong=document.createElement('strong'),meta=document.createElement('small'),details=document.createElement('div');card.className='admin-log';const names={role_change:'Изменение роли',country_update:'Изменение государства',country_reset:'Сброс государства',area_create:'Добавление объекта',area_update:'Изменение объекта',area_delete:'Удаление объекта',login:'Вход в аккаунт',permission_change:'Изменение прав'};strong.textContent=(names[item.action]||String(item.action||'Действие').replace(/[_-]+/g,' '))+' · '+(item.details?.summary||item.details?.country_name||item.target_id||'без подробностей');meta.textContent=new Date(item.created_at).toLocaleString('ru-RU')+' · ID: '+String(item.actor_id||'—').slice(0,8);details.textContent=item.details?.description||item.details?.reason||'';card.append(strong,document.createElement('br'),meta);if(details.textContent)card.append(document.createElement('br'),details);box.append(card)}adminLogsLoaded=true}
async function loadAdminStats(){if(appRole!=='admin'||!currentUser)return;const status=$('adminStatsStatus');status.textContent='Обновляем статистику…';const tables=[['profiles','statUsers'],['country_edits','statEdits'],['custom_areas','statAreas'],['state_leaders','statLeaders'],['state_organizations','statOrganizations']];const results=await Promise.all(tables.map(async([table,id])=>{try{const {count,error}=await sb.from(table).select('*',{count:'exact',head:true});if(error)throw error;return{id,count:count??0}}catch(error){console.warn('Admin stats '+table,error);return{id,count:null}}}));for(const item of results)$(item.id).textContent=item.count===null?'—':item.count.toLocaleString('ru-RU');const failed=results.filter(x=>x.count===null).length;status.textContent='Обновлено: '+new Date().toLocaleTimeString('ru-RU')+(failed?' · недоступно источников: '+failed:' · все источники доступны')}
$('refreshAdminStats').onclick=loadAdminStats;
$('refreshAdminUsers').onclick=()=>{adminPageNumber=0;loadAdminUsersPage()};
$('refreshAdminLogs').onclick=()=>{adminLogsLoaded=false;loadAdminLogs()};
async function loadAdminData(){if(appRole!=='admin'||!currentUser)return;try{await loadAdminStats();await loadAdminUsersPage();setupPersonPermissionUI();if(!window.__politlandRoleRows){const {data,error}=await sb.from('politland_role_permissions').select('role,permission,enabled');if(error)throw error;window.__politlandRoleRows=data||[]}if(!$('permUser').value){$('permPreview').textContent='Выбери пользователя на текущей странице.';$('permCategories').replaceChildren()}}catch(error){console.error('PolitLand loadAdminData:',error);$('adminUserCount').textContent='Не удалось открыть панель: '+(error?.message||'ошибка загрузки');$('adminUsers').textContent='Ошибка загрузки панели администратора.'}}
$('adminPrev').onclick=async()=>{if(adminPageNumber>0){adminPageNumber--;await loadAdminUsersPage()}};
$('adminNext').onclick=async()=>{if(adminHasMore){adminPageNumber++;await loadAdminUsersPage()}};
$('adminSearch').oninput=()=>{clearTimeout(adminSearchTimer);adminSearchTimer=setTimeout(()=>{adminPageNumber=0;loadAdminUsersPage()},300)};
$('loadAdminLogs').onclick=loadAdminLogs;
let authRefreshPromise=null;
async function refreshAuth(){if(authRefreshPromise)return authRefreshPromise;authRefreshPromise=(async()=>{try{const result=await Promise.race([sb.auth.getSession(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Тайм-аут проверки сессии')),10000))]);currentUser=result.data?.session?.user||null}catch(error){console.warn('PolitLand session check:',error);currentUser=null}if(currentUser){appRole='player';try{const profileResult=await Promise.race([sb.from('profiles').select('role').eq('id',currentUser.id).single(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Тайм-аут загрузки профиля')),8000))]);appRole=profileResult.data?.role||'player'}catch(error){console.warn('PolitLand profile:',error)}try{await Promise.race([loadCurrentRolePermissions(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Тайм-аут загрузки разрешений')),8000))])}catch(error){console.warn('PolitLand permissions:',error)}canEdit=['admin','moderator','player'].includes(appRole)&&(canDo('edit_territories')||!!userPermissionCache.edit_territories?.enabled);$('adminTab').classList.toggle('hidden',appRole!=='admin');if(appRole!=='admin')adminPage=false;$('authStatus').textContent='Вход выполнен: '+currentUser.email;$('roleLabel').textContent='Роль: '+appRole;$('accountBtn').textContent='Аккаунт · '+appRole;$('editTab').classList.toggle('hidden',!canEdit);$('navEditor').classList.toggle('hidden',!canEdit);$('navAdmin').classList.toggle('hidden',appRole!=='admin')}else{appRole='player';rolePermissionCache={};userPermissionCache={};canEdit=false;adminPage=false;$('adminTab').classList.add('hidden');$('authStatus').textContent='Доступ к PolitLand закрыт. Войдите в аккаунт или создайте его.';$('roleLabel').textContent='Доступ только для зарегистрированных пользователей';$('accountBtn').textContent='Войти';$('editTab').classList.add('hidden');$('navEditor').classList.add('hidden');$('navAdmin').classList.add('hidden');editorPage=false}$('signOut').classList.toggle('hidden',!currentUser);$('closeAuth').classList.toggle('hidden',!currentUser);if(currentUser){$('authScreen').classList.add('hidden');try{setMode(false)}catch(error){console.error('PolitLand map mode initialization:',error)}loadLeaders().catch(error=>console.warn('PolitLand leaders:',error));loadSharedData().catch(error=>console.warn('PolitLand shared map data:',error))}else{$('authScreen').classList.remove('hidden');setAuthMode('login')}})();try{return await authRefreshPromise}finally{authRefreshPromise=null}}
$('signUp').onclick=async()=>{if(authBusy)return;const email=$('authEmail').value.trim(),password=$('authPassword').value,username=$('authUsername').value.trim();if(!email||password.length<8||username.length<2){$('authStatus').textContent='Укажи имя, почту и пароль минимум из 8 символов.';return}authBusy=true;$('signUp').disabled=true;$('authStatus').textContent='Создаём аккаунт…';let timeoutId;try{const result=await Promise.race([sb.auth.signUp({email,password,options:{data:{username}}}),new Promise((_,reject)=>{timeoutId=setTimeout(()=>reject(new Error('Сервер регистрации не ответил за 15 секунд. Проверь соединение и повтори попытку.')),16000)})]);const {data,error}=result;$('authStatus').textContent=error?error.message:(data.session?'Аккаунт создан. Вы вошли.':'Аккаунт создан. Подтверди почту по письму, затем войди.');if(data.session){currentUser=data.user||data.session.user||null;$('authScreen').classList.add('hidden');refreshAuth().catch(e=>console.error('PolitLand post-signup initialization:',e))}}catch(error){console.error('PolitLand sign-up:',error);$('authStatus').textContent=error?.message||'Не удалось связаться с сервером регистрации.'}finally{clearTimeout(timeoutId);authBusy=false;$('signUp').disabled=false}};
$('signIn').onclick=async()=>{if(authBusy)return;const email=$('authEmail').value.trim(),password=$('authPassword').value;if(!email||!password){$('authStatus').textContent='Введи почту и пароль.';return}authBusy=true;$('signIn').disabled=true;$('authStatus').textContent='Проверяем данные входа…';let timeoutId;try{const result=await Promise.race([sb.auth.signInWithPassword({email,password}),new Promise((_,reject)=>{timeoutId=setTimeout(()=>reject(new Error('Сервер входа не ответил за 15 секунд. Проверь соединение и повтори попытку.')),16000)})]);const {data,error}=result;if(error){$('authStatus').textContent=error.message;return}if(!data?.session){$('authStatus').textContent='Вход не завершён. Проверь подтверждение почты и попробуй снова.';return}currentUser=data.user||data.session.user||null;$('authStatus').textContent='Вход выполнен.';$('authScreen').classList.add('hidden');$('accountBtn').textContent='Аккаунт';refreshAuth().catch(profileError=>console.error('PolitLand post-login initialization:',profileError));}catch(error){console.error('PolitLand sign-in:',error);$('authStatus').textContent=error?.message||'Не удалось связаться с сервером входа.'}finally{clearTimeout(timeoutId);authBusy=false;$('signIn').disabled=false}};
$('status').textContent='Загружаем карту…';
fetch(DATA_URL,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json()}).then(data=>{if(!data||!Array.isArray(data.features)||!data.features.length)throw Error('Файл геоданных пустой или имеет неверный формат');features=data.features;prepareGeoIndex(features).finally(()=>{renderCountrySelect();renderMap();$('status').textContent='Карта загружена · стран: '+features.length;$('playerStatus').textContent='Карта загружена · '+features.length+' государств; выбери страну на карте или через поиск.';requestAnimationFrame(()=>map.invalidateSize({pan:false}))})}).catch(err=>{$('status').textContent='Ошибка загрузки геоданных: '+err.message;$('playerStatus').textContent='Не удалось загрузить карту: '+err.message;console.error('PolitLand GeoJSON:',err)});

async function reloadCountryEditsRealtime(){
 if(saveInProgress)return;
 const {data:rows,error}=await sb.from('country_edits').select('*');
 if(error){console.warn('Realtime country_edits:',error.message);return}
 edits={};(rows||[]).forEach(r=>edits[r.country_key]={owner:r.owner,color:r.color});remoteCountrySnapshot=countrySnapshot(rows);
 persistLocal();
 if(geoLayer)geoLayer.setStyle(style);
 buildList('countries',$('filter').value);
 buildList('playerCountries',$('playerFilter').value);
 $('count').textContent=Object.keys(edits).length+customAreas.length+' изменений';
}
async function reloadCustomAreasRealtime(){
 if(saveInProgress)return;
 const {data:areas,error}=await sb.from('custom_areas').select('*');
 if(error){console.warn('Realtime custom_areas:',error.message);return}
 customAreas=(areas||[]).map(r=>({...r.geojson,properties:{...(r.geojson?.properties||{}),owner:r.owner,color:r.color,created_by:r.created_by,local_id:r.id||r.geojson?.properties?.local_id}}));remoteOwnAreaSnapshot=areaSnapshot(areas||[]);
 customAreas.filter(f=>f.properties?.kind==='country_meta').forEach(f=>{const k=f.properties.country_key;if(k){edits[k]=edits[k]||{};edits[k].flag_url=f.properties.flag_url||''}});
 invalidateMapGeometry();persistLocal();if(features.length)renderMap();
}
const realtimeTimers={};
function queueRealtimeReload(kind,payload){
 const row=payload?.new||payload?.old||{},actor=row.updated_by||row.created_by;if(currentUser&&actor===currentUser.id)return;if(document.hidden)return;
 const queueKey=(kind==='state_leaders'||kind==='state_organizations')?'leaders':kind;
 if(realtimeTimers[queueKey])clearTimeout(realtimeTimers[queueKey]);
 realtimeTimers[queueKey]=setTimeout(()=>{
  delete realtimeTimers[queueKey];
  if(queueKey==='country_edits')reloadCountryEditsRealtime();
  else if(queueKey==='custom_areas')reloadCustomAreasRealtime();
  else if(queueKey==='leaders')loadLeaders();
 },700);
}
sb.channel('politland-live-sync')
 .on('postgres_changes',{event:'*',schema:'public',table:'country_edits'},payload=>queueRealtimeReload('country_edits',payload))
 .on('postgres_changes',{event:'*',schema:'public',table:'custom_areas'},payload=>queueRealtimeReload('custom_areas',payload))
 .on('postgres_changes',{event:'*',schema:'public',table:'state_leaders'},payload=>queueRealtimeReload('state_leaders',payload))
 .on('postgres_changes',{event:'*',schema:'public',table:'state_organizations'},payload=>queueRealtimeReload('state_organizations',payload))
 .subscribe((status,error)=>{
  if(status==='SUBSCRIBED')console.info('PolitLand Realtime: connected');
  else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT'||status==='CLOSED')console.warn('PolitLand Realtime:',status,error||'');
 });
document.addEventListener('visibilitychange',()=>{
 if(currentUser&&!document.hidden&&navigator.onLine)loadSharedData();
});
window.addEventListener('online',()=>{if(currentUser&&!saveInProgress){$('status').textContent='Соединение восстановлено. Синхронизируем карту…';loadSharedData()}});
window.addEventListener('offline',()=>{$('status').textContent='Нет подключения к интернету. Изменения останутся в локальном черновике до восстановления связи.'});
sb.auth.onAuthStateChange((event,session)=>{currentUser=session?.user||null;setTimeout(refreshAuth,0)});setAuthMode('login');$('leadersPublic').textContent='Войдите в аккаунт, чтобы открыть данные.';$('organizationsPublic').textContent='Войдите в аккаунт, чтобы открыть данные.';$('closeAuth').classList.add('hidden');refreshAuth().catch(error=>{console.error('PolitLand auth initialization:',error);$('authStatus').textContent='Не удалось проверить сессию: '+(error?.message||'ошибка')});
})();
