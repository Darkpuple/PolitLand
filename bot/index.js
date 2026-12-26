const { Client, GatewayIntentBits, Partials } = require("discord.js");

const {
  DISCORD_BOT_TOKEN,
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  SUPABASE_SECRET_KEY,
  DISCORD_GUILD_ID = "1513590066528780464",
  REGISTERED_ROLE_ID = "1513606734327845056",
  COMMAND_ROLE_ID = "1577010506533965935",
  PREFIX = "!"
} = process.env;

const ORGANIZATION_ROLES = [
  { id: "1574092641988116601", type: "ЧВК" },
  { id: "1574441184183722054", type: "Террористическая организация" },
  { id: "1574441111085260910", type: "Спецслужба" }
];

const DB_KEY = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_SECRET_KEY;
if (!DISCORD_BOT_TOKEN || !SUPABASE_URL || !DB_KEY) {
  throw new Error("Missing required environment variables: Discord token and Supabase credentials are required.");
}

const COUNTRIES = [{"key":"Abyssinia","name":"Abyssinia","ru":"Абиссиния (Эфиопия)"},{"key":"Afghanistan","name":"Afghanistan","ru":"Афганистан"},{"key":"Albania","name":"Albania","ru":"Албания"},{"key":"Algeria","name":"Algeria","ru":"Алжир"},{"key":"American Samoa","name":"American Samoa","ru":"Американское Самоа"},{"key":"Anglo-Egyptian Sudan","name":"Anglo-Egyptian Sudan","ru":"Англо-Египетский Судан"},{"key":"Angola","name":"Angola","ru":"Ангола"},{"key":"Anguilla","name":"Anguilla","ru":"Ангилья"},{"key":"Antigua and Barbuda","name":"Antigua and Barbuda","ru":"Антигуа и Барбуда"},{"key":"Arabia (Nejd)","name":"Arabia (Nejd)","ru":"Неджд (Аравия)"},{"key":"Argentina","name":"Argentina","ru":"Аргентина"},{"key":"Armenia","name":"Armenia","ru":"Армения"},{"key":"Australia","name":"Australia","ru":"Австралия"},{"key":"Austro-Hungarian Empire","name":"Austro-Hungarian Empire","ru":"Австро-Венгрия"},{"key":"Azerbaijan","name":"Azerbaijan","ru":"Азербайджан"},{"key":"Barbados","name":"Barbados","ru":"Барбадос"},{"key":"Belgian Congo","name":"Belgian Congo","ru":"Бельгийское Конго"},{"key":"Belgium","name":"Belgium","ru":"Бельгия"},{"key":"Belize","name":"Belize","ru":"Белиз"},{"key":"Bhutan","name":"Bhutan","ru":"Бутан"},{"key":"Bolivia","name":"Bolivia","ru":"Боливия"},{"key":"Botswana","name":"Botswana","ru":"Ботсвана"},{"key":"Brazil","name":"Brazil","ru":"Бразилия"},{"key":"British East Africa","name":"British East Africa","ru":"Британская Восточная Африка"},{"key":"British Protectorate","name":"British Protectorate","ru":"Британский протекторат"},{"key":"British Raj","name":"British Raj","ru":"Британская Индия"},{"key":"British Somaliland","name":"British Somaliland","ru":"Британское Сомали"},{"key":"Brunei","name":"Brunei","ru":"Бруней"},{"key":"Bulgaria","name":"Bulgaria","ru":"Болгария"},{"key":"Canada","name":"Canada","ru":"Канада"},{"key":"Ceylon","name":"Ceylon","ru":"Цейлон"},{"key":"Chile","name":"Chile","ru":"Чили"},{"key":"Colombia","name":"Colombia","ru":"Колумбия"},{"key":"Costa Rica","name":"Costa Rica","ru":"Коста-Рика"},{"key":"Cuba","name":"Cuba","ru":"Куба"},{"key":"Denmark","name":"Denmark","ru":"Дания"},{"key":"Djibouti","name":"Djibouti","ru":"Джибути"},{"key":"Dominica","name":"Dominica","ru":"Доминика"},{"key":"Dominican Republic","name":"Dominican Republic","ru":"Доминиканская Республика"},{"key":"Dominion of Newfoundland","name":"Dominion of Newfoundland","ru":"Доминион Ньюфаундленд"},{"key":"Ecuador","name":"Ecuador","ru":"Эквадор"},{"key":"Egypt","name":"Egypt","ru":"Египет"},{"key":"El Salvador","name":"El Salvador","ru":"Сальвадор"},{"key":"Empire of Japan","name":"Empire of Japan","ru":"Японская империя"},{"key":"Eritrea","name":"Eritrea","ru":"Эритрея"},{"key":"Fiji","name":"Fiji","ru":"Фиджи"},{"key":"France","name":"France","ru":"Франция"},{"key":"French Equatorial Africa","name":"French Equatorial Africa","ru":"Французская Экваториальная Африка"},{"key":"French Guiana","name":"French Guiana","ru":"Французская Гвиана"},{"key":"French Indochina","name":"French Indochina","ru":"Французский Индокитай"},{"key":"French West Africa","name":"French West Africa","ru":"Французская Западная Африка"},{"key":"Gambia, The","name":"Gambia, The","ru":"Гамбия"},{"key":"Georgia","name":"Georgia","ru":"Грузия"},{"key":"German E. Africa (Tanganyika)","name":"German E. Africa (Tanganyika)","ru":"Германская Восточная Африка (Танганьика)"},{"key":"German Empire","name":"German Empire","ru":"Германская империя"},{"key":"German South-West Africa","name":"German South-West Africa","ru":"Германская Юго-Западная Африка"},{"key":"Gold Coast","name":"Gold Coast","ru":"Золотой Берег"},{"key":"Grand Duchy of Finland","name":"Grand Duchy of Finland","ru":"Великое княжество Финляндское"},{"key":"Greece","name":"Greece","ru":"Греция"},{"key":"Grenada","name":"Grenada","ru":"Гренада"},{"key":"Guadeloupe","name":"Guadeloupe","ru":"Гваделупа"},{"key":"Guatemala","name":"Guatemala","ru":"Гватемала"},{"key":"Guyana","name":"Guyana","ru":"Гайана"},{"key":"Haiti","name":"Haiti","ru":"Гаити"},{"key":"Honduras","name":"Honduras","ru":"Гондурас"},{"key":"Hong Kong","name":"Hong Kong","ru":"Гонконг"},{"key":"Iceland","name":"Iceland","ru":"Исландия"},{"key":"Italian Somaliland","name":"Italian Somaliland","ru":"Итальянское Сомали"},{"key":"Kamerun","name":"Kamerun","ru":"Камерун (Германский)"},{"key":"Kingdom of Italy","name":"Kingdom of Italy","ru":"Королевство Италия"},{"key":"Kuwait","name":"Kuwait","ru":"Кувейт"},{"key":"Lesotho","name":"Lesotho","ru":"Лесото"},{"key":"Liberia","name":"Liberia","ru":"Либерия"},{"key":"Libya","name":"Libya","ru":"Ливия"},{"key":"Luxembourg","name":"Luxembourg","ru":"Люксембург"},{"key":"Madagascar (France)","name":"Madagascar (France)","ru":"Мадагаскар (Франция)"},{"key":"Malawi","name":"Malawi","ru":"Малави"},{"key":"Malaya","name":"Malaya","ru":"Малайя"},{"key":"Malta","name":"Malta","ru":"Мальта"},{"key":"Manchu Empire","name":"Manchu Empire","ru":"Империя Цин"},{"key":"Martinique","name":"Martinique","ru":"Мартиника"},{"key":"Mexico","name":"Mexico","ru":"Мексика"},{"key":"Mongolia","name":"Mongolia","ru":"Монголия"},{"key":"Montenegro","name":"Montenegro","ru":"Черногория"},{"key":"Montserrat","name":"Montserrat","ru":"Монтсеррат"},{"key":"Morocco","name":"Morocco","ru":"Марокко"},{"key":"Mozambique","name":"Mozambique","ru":"Мозамбик"},{"key":"Nepal","name":"Nepal","ru":"Непал"},{"key":"Netherlands","name":"Netherlands","ru":"Нидерланды"},{"key":"Netherlands Antilles","name":"Netherlands Antilles","ru":"Нидерландские Антильские острова"},{"key":"Netherlands Indies","name":"Netherlands Indies","ru":"Нидерландская Ост-Индия"},{"key":"New Zealand","name":"New Zealand","ru":"Новая Зеландия"},{"key":"Nicaragua","name":"Nicaragua","ru":"Никарагуа"},{"key":"Nigeria","name":"Nigeria","ru":"Нигерия"},{"key":"Niue","name":"Niue","ru":"Ниуэ"},{"key":"Norway","name":"Norway","ru":"Норвегия"},{"key":"Ottoman Empire","name":"Ottoman Empire","ru":"Османская империя"},{"key":"Panama","name":"Panama","ru":"Панама"},{"key":"Papua New Guinea","name":"Papua New Guinea","ru":"Папуа — Новая Гвинея"},{"key":"Paraguay","name":"Paraguay","ru":"Парагвай"},{"key":"Persia","name":"Persia","ru":"Персия"},{"key":"Peru","name":"Peru","ru":"Перу"},{"key":"Philippines","name":"Philippines","ru":"Филиппины"},{"key":"Portugal","name":"Portugal","ru":"Португалия"},{"key":"Portuguese Guinea","name":"Portuguese Guinea","ru":"Португальская Гвинея"},{"key":"Puerto Rico","name":"Puerto Rico","ru":"Пуэрто-Рико"},{"key":"Qatar","name":"Qatar","ru":"Катар"},{"key":"Rapa Nui","name":"Rapa Nui","ru":"Рапа-Нуи (остров Пасхи)"},{"key":"Rattanakosin Kingdom","name":"Rattanakosin Kingdom","ru":"Королевство Раттанакосин (Сиам)"},{"key":"Rhodesia","name":"Rhodesia","ru":"Родезия"},{"key":"Rio De Oro","name":"Rio De Oro","ru":"Рио-де-Оро"},{"key":"Romania","name":"Romania","ru":"Румыния"},{"key":"Russian Empire","name":"Russian Empire","ru":"Российская империя"},{"key":"Saint Barthelemy","name":"Saint Barthelemy","ru":"Сен-Бартелеми"},{"key":"Saint Kitts and Nevis","name":"Saint Kitts and Nevis","ru":"Сент-Китс и Невис"},{"key":"Saint Lucia","name":"Saint Lucia","ru":"Сент-Люсия"},{"key":"Saint Martin","name":"Saint Martin","ru":"Сен-Мартен"},{"key":"Saint Vincent and the Grenadines","name":"Saint Vincent and the Grenadines","ru":"Сент-Винсент и Гренадины"},{"key":"Sakhalin (RU)","name":"Sakhalin (RU)","ru":"Сахалин (Российская империя)"},{"key":"Samoa","name":"Samoa","ru":"Самоа"},{"key":"Serbia","name":"Serbia","ru":"Сербия"},{"key":"Sierra Leone","name":"Sierra Leone","ru":"Сьерра-Леоне"},{"key":"South Africa","name":"South Africa","ru":"ЮАР"},{"key":"Spain","name":"Spain","ru":"Испания"},{"key":"Spanish Guinea","name":"Spanish Guinea","ru":"Испанская Гвинея"},{"key":"Spanish Morocco","name":"Spanish Morocco","ru":"Испанское Марокко"},{"key":"Spanish Sahara","name":"Spanish Sahara","ru":"Испанская Сахара"},{"key":"Suriname","name":"Suriname","ru":"Суринам"},{"key":"Swaziland","name":"Swaziland","ru":"Свазиленд"},{"key":"Sweden","name":"Sweden","ru":"Швеция"},{"key":"Switzerland","name":"Switzerland","ru":"Швейцария"},{"key":"Tibet","name":"Tibet","ru":"Тибет"},{"key":"Togoland","name":"Togoland","ru":"Тоголенд"},{"key":"Tonga","name":"Tonga","ru":"Тонга"},{"key":"Tunisia","name":"Tunisia","ru":"Тунис"},{"key":"Uganda","name":"Uganda","ru":"Уганда"},{"key":"United Kingdom of Great Britain and Ireland","name":"United Kingdom of Great Britain and Ireland","ru":"Соединённое Королевство Великобритании и Ирландии"},{"key":"United States","name":"United States","ru":"США"},{"key":"United States Virgin Islands","name":"United States Virgin Islands","ru":"Американские Виргинские острова"},{"key":"Uruguay","name":"Uruguay","ru":"Уругвай"},{"key":"Venezuela","name":"Venezuela","ru":"Венесуэла"},{"key":"Wallis and Futuna Islands","name":"Wallis and Futuna Islands","ru":"Уоллис и Футуна"},{"key":"Xinjiang","name":"Xinjiang","ru":"Синьцзян"}];
const norm = value => String(value || "").normalize("NFKC").toLocaleLowerCase("ru")
  .replace(/[’']/g, "").replace(/[ё]/g, "е").replace(/[–—]/g, "-")
  .replace(/\s+/g, " ").trim();

const aliases = new Map();
for (const c of COUNTRIES) {
  for (const value of [c.key, c.name, c.ru]) {
    const key = norm(value);
    if (!key) continue;
    if (!aliases.has(key)) aliases.set(key, c);
    else if (aliases.get(key)?.key !== c.key) aliases.set(key, null);
  }
}
// Полные официальные и распространённые названия государств.
const EXTRA_ALIASES = {
  "Russia": ["Российская Федерация", "РФ", "Russian Federation"],
  "Belarus": ["Республика Беларусь", "Белоруссия", "Republic of Belarus"],
  "Ukraine": ["Украина", "Україна"],
  "Kazakhstan": ["Республика Казахстан", "Қазақстан Республикасы", "Republic of Kazakhstan"],
  "China": ["Китайская Народная Республика", "КНР", "People's Republic of China"],
  "India": ["Республика Индия", "Republic of India"],
  "Germany": ["Федеративная Республика Германия", "ФРГ", "Federal Republic of Germany"],
  "France": ["Французская Республика", "French Republic"],
  "Italy": ["Итальянская Республика", "Italian Republic"],
  "Poland": ["Республика Польша", "Republic of Poland"],
  "Austria": ["Австрийская Республика", "Republic of Austria"],
  "Switzerland": ["Швейцарская Конфедерация", "Swiss Confederation"],
  "Turkey": ["Турецкая Республика", "Republic of Türkiye", "Republic of Turkey"],
  "Iran": ["Исламская Республика Иран", "Islamic Republic of Iran"],
  "Pakistan": ["Исламская Республика Пакистан", "Islamic Republic of Pakistan"],
  "Afghanistan": ["Исламская Республика Афганистан", "Islamic Republic of Afghanistan"],
  "Bangladesh": ["Народная Республика Бангладеш", "People's Republic of Bangladesh"],
  "Vietnam": ["Социалистическая Республика Вьетнам", "Socialist Republic of Vietnam"],
  "Laos": ["Лаосская Народно-Демократическая Республика", "Lao People's Democratic Republic"],
  "North Korea": ["Корейская Народно-Демократическая Республика", "КНДР", "Democratic People's Republic of Korea"],
  "South Korea": ["Республика Корея", "Republic of Korea"],
  "Syria": ["Сирийская Арабская Республика", "Syrian Arab Republic"],
  "Egypt": ["Арабская Республика Египет", "Arab Republic of Egypt"],
  "Iraq": ["Республика Ирак", "Republic of Iraq"],
  "Lebanon": ["Ливанская Республика", "Lebanese Republic"],
  "Israel": ["Государство Израиль", "State of Israel"],
  "Palestine": ["Государство Палестина", "State of Palestine"],
  "Brazil": ["Федеративная Республика Бразилия", "Federative Republic of Brazil"],
  "Argentina": ["Аргентинская Республика", "Argentine Republic"],
  "Mexico": ["Мексиканские Соединённые Штаты", "United Mexican States"],
  "United States of America": ["Соединённые Штаты Америки", "США", "United States"],
  "Canada": ["Канада", "Canada"],
  "Australia": ["Австралийский Союз", "Commonwealth of Australia"],
  "United Kingdom": ["Соединённое Королевство", "Соединённое Королевство Великобритании и Северной Ирландии", "United Kingdom of Great Britain and Northern Ireland"],
  "Netherlands": ["Королевство Нидерландов", "Kingdom of the Netherlands"],
  "Belgium": ["Королевство Бельгия", "Kingdom of Belgium"],
  "Spain": ["Королевство Испания", "Kingdom of Spain"],
  "Norway": ["Королевство Норвегия", "Kingdom of Norway"],
  "Sweden": ["Королевство Швеция", "Kingdom of Sweden"],
  "Denmark": ["Королевство Дания", "Kingdom of Denmark"],
  "Saudi Arabia": ["Королевство Саудовская Аравия", "Kingdom of Saudi Arabia"],
  "United Arab Emirates": ["Объединённые Арабские Эмираты", "ОАЭ"],
  "South Africa": ["Южно-Африканская Республика", "ЮАР", "Republic of South Africa"],
  "Ethiopia": ["Федеративная Демократическая Республика Эфиопия", "Federal Democratic Republic of Ethiopia"],
  "Nigeria": ["Федеративная Республика Нигерия", "Federal Republic of Nigeria"],
  "Kenya": ["Республика Кения", "Republic of Kenya"],
  "Tanzania": ["Объединённая Республика Танзания", "United Republic of Tanzania"],
  "Uzbekistan": ["Республика Узбекистан", "Oʻzbekiston Respublikasi", "Republic of Uzbekistan"],
  "Kyrgyzstan": ["Кыргызская Республика", "Кыргыз Республикасы", "Kyrgyz Republic"],
  "Tajikistan": ["Республика Таджикистан", "Republic of Tajikistan"],
  "Turkmenistan": ["Туркменистан", "Türkmenistan"],
  "Azerbaijan": ["Азербайджанская Республика", "Republic of Azerbaijan"],
  "Armenia": ["Республика Армения", "Republic of Armenia"],
  "Georgia": ["Грузия", "საქართველო"],
  "Moldova": ["Республика Молдова", "Republic of Moldova"],
  "Romania": ["Румыния", "Romania"],
  "Czechia": ["Чешская Республика", "Czech Republic"],
  "Slovakia": ["Словацкая Республика", "Slovak Republic"],
  "Hungary": ["Венгрия", "Hungary"],
  "Greece": ["Греческая Республика", "Hellenic Republic"],
  "Finland": ["Финляндская Республика", "Republic of Finland"],
  "Iceland": ["Республика Исландия", "Republic of Iceland"],
  "Ireland": ["Ирландская Республика", "Republic of Ireland"],
  "Portugal": ["Португальская Республика", "Portuguese Republic"],
  "Croatia": ["Республика Хорватия", "Republic of Croatia"],
  "Slovenia": ["Республика Словения", "Republic of Slovenia"],
  "Serbia": ["Республика Сербия", "Republic of Serbia"],
  "Montenegro": ["Черногория", "Crna Gora"],
  "Albania": ["Республика Албания", "Republic of Albania"],
  "Kosovo": ["Республика Косово", "Republic of Kosovo"],
  "Cyprus": ["Республика Кипр", "Republic of Cyprus"],
  "Indonesia": ["Республика Индонезия", "Republic of Indonesia"],
  "Philippines": ["Республика Филиппины", "Republic of the Philippines"],
  "Singapore": ["Республика Сингапур", "Republic of Singapore"],
  "Mongolia": ["Монгол Улс", "Mongolia"],
  "Thailand": ["Королевство Таиланд", "Kingdom of Thailand"],
  "Cambodia": ["Королевство Камбоджа", "Kingdom of Cambodia"],
  "Bhutan": ["Королевство Бутан", "Kingdom of Bhutan"],
  "Morocco": ["Королевство Марокко", "Kingdom of Morocco"],
  "Jordan": ["Иорданское Хашимитское Королевство", "Hashemite Kingdom of Jordan"],
  "Oman": ["Султанат Оман", "Sultanate of Oman"],
  "Qatar": ["Государство Катар", "State of Qatar"],
  "Kuwait": ["Государство Кувейт", "State of Kuwait"],
  "Bahrain": ["Королевство Бахрейн", "Kingdom of Bahrain"],
  "Yemen": ["Йеменская Республика", "Republic of Yemen"],
  "Tunisia": ["Тунисская Республика", "Tunisian Republic"],
  "Algeria": ["Алжирская Народная Демократическая Республика", "People's Democratic Republic of Algeria"],
  "Libya": ["Государство Ливия", "State of Libya"],
  "Sudan": ["Республика Судан", "Republic of the Sudan"],
  "Somalia": ["Федеративная Республика Сомали", "Federal Republic of Somalia"],
  "South Sudan": ["Республика Южный Судан", "Republic of South Sudan"],
  "Democratic Republic of the Congo": ["Демократическая Республика Конго", "ДР Конго"],
  "Republic of the Congo": ["Республика Конго"],
  "Central African Republic": ["ЦАР", "Центрально-Африканская Республика"],
  "Ivory Coast": ["Республика Кот-д’Ивуар", "Republic of Côte d'Ivoire"],
  "Senegal": ["Республика Сенегал", "Republic of Senegal"],
  "Cameroon": ["Республика Камерун", "Republic of Cameroon"],
  "Angola": ["Республика Ангола", "Republic of Angola"],
  "Mozambique": ["Республика Мозамбик", "Republic of Mozambique"],
  "Zimbabwe": ["Республика Зимбабве", "Republic of Zimbabwe"],
  "Zambia": ["Республика Замбия", "Republic of Zambia"],
  "Namibia": ["Республика Намибия", "Republic of Namibia"],
  "Botswana": ["Республика Ботсвана", "Republic of Botswana"],
  "Rwanda": ["Республика Руанда", "Republic of Rwanda"],
  "Uganda": ["Республика Уганда", "Republic of Uganda"],
  "Malawi": ["Республика Малави", "Republic of Malawi"],
  "Mauritius": ["Республика Маврикий", "Republic of Mauritius"],
  "Madagascar": ["Республика Мадагаскар", "Republic of Madagascar"],
  "Haiti": ["Республика Гаити", "Republic of Haiti"],
  "Cuba": ["Республика Куба", "Republic of Cuba"],
  "Dominican Republic": ["Доминиканская Республика", "Dominican Republic"],
  "Colombia": ["Республика Колумбия", "Republic of Colombia"],
  "Venezuela": ["Боливарианская Республика Венесуэла", "Bolivarian Republic of Venezuela"],
  "Ecuador": ["Республика Эквадор", "Republic of Ecuador"],
  "Peru": ["Республика Перу", "Republic of Peru"],
  "Chile": ["Республика Чили", "Republic of Chile"],
  "Uruguay": ["Восточная Республика Уругвай", "Oriental Republic of Uruguay"],
  "Paraguay": ["Республика Парагвай", "Republic of Paraguay"],
  "Bolivia": ["Многонациональное Государство Боливия", "Plurinational State of Bolivia"],
  "Costa Rica": ["Республика Коста-Рика", "Republic of Costa Rica"],
  "Panama": ["Республика Панама", "Republic of Panama"],
  "Guatemala": ["Республика Гватемала", "Republic of Guatemala"],
  "Honduras": ["Республика Гондурас", "Republic of Honduras"],
  "Nicaragua": ["Республика Никарагуа", "Republic of Nicaragua"],
  "El Salvador": ["Республика Эль-Сальвадор", "Republic of El Salvador"]
};
for (const [countryKey, values] of Object.entries(EXTRA_ALIASES)) {
  const entry = COUNTRIES.find(item => item.key === countryKey);
  if (!entry) continue;
  for (const value of values) {
    const alias = norm(value);
    if (!alias) continue;
    if (!aliases.has(alias)) aliases.set(alias, entry);
    else if (aliases.get(alias)?.key !== entry.key) aliases.set(alias, null);
  }
}

const HISTORICAL_ALIASES = {"Russian Empire":["Россия","Российская империя","Российская Федерация","РФ","Russia","Russian Federation"],"German Empire":["Германия","Германская империя","Germany","Deutsches Kaiserreich"],"Austro-Hungarian Empire":["Австрия","Австро-Венгрия","Австро-Венгерская империя","Austria-Hungary"],"Ottoman Empire":["Турция","Османская империя","Османская Турция","Turkey"],"Empire of Japan":["Япония","Японская империя","Japan"],"Kingdom of Italy":["Италия","Королевство Италия","Italy"],"Grand Duchy of Finland":["Финляндия","Великое княжество Финляндское","Finland"],"United Kingdom of Great Britain and Ireland":["Великобритания","Соединённое Королевство","United Kingdom","Great Britain"],"Manchu Empire":["Китай","Империя Цин","Цинская империя","China"],"Persia":["Иран","Персия","Iran"],"Rattanakosin Kingdom":["Сиам","Таиланд","Королевство Сиам","Thailand"],"British Raj":["Индия","Британская Индия","India"],"Abyssinia":["Эфиопия","Абиссиния","Ethiopia"],"Dominion of Newfoundland":["Ньюфаундленд","Newfoundland"],"Netherlands Indies":["Голландская Ост-Индия","Нидерландская Ост-Индия","Dutch East Indies"],"Belgian Congo":["Конго","Бельгийское Конго"],"German E. Africa (Tanganyika)":["Танганьика","Германская Восточная Африка"],"German South-West Africa":["Намибия","Германская Юго-Западная Африка"],"Gold Coast":["Гана","Золотой Берег"],"Kamerun":["Камерун","Германский Камерун"],"British East Africa":["Кения","Британская Восточная Африка"],"British Somaliland":["Британское Сомали"],"Anglo-Egyptian Sudan":["Судан","Англо-Египетский Судан"],"French Indochina":["Французский Индокитай"],"French West Africa":["Французская Западная Африка"],"French Equatorial Africa":["Французская Экваториальная Африка"],"Spanish Sahara":["Испанская Сахара"],"Spanish Morocco":["Испанское Марокко"],"Spanish Guinea":["Испанская Гвинея"],"Arabia (Nejd)":["Неджд","Аравия (Неджд)"],"Swaziland":["Эсватини","Свазиленд"]};
for (const [historicalKey, values] of Object.entries(HISTORICAL_ALIASES)) { const entry=COUNTRIES.find(item=>item.key===historicalKey); if(!entry) continue; for(const value of values){const alias=norm(value); if(!alias) continue; if(!aliases.has(alias)) aliases.set(alias,entry); else if(aliases.get(alias)?.key!==entry.key) aliases.set(alias,null);} }

const FLAG_OVERRIDES = {"ru":"Russian Empire","de":"German Empire","at":"Austro-Hungarian Empire","tr":"Ottoman Empire","jp":"Empire of Japan","gb":"United Kingdom of Great Britain and Ireland","fi":"Grand Duchy of Finland","cn":"Manchu Empire","ir":"Persia","th":"Rattanakosin Kingdom","in":"British Raj","lk":"Ceylon","my":"Malaya","tz":"German E. Africa (Tanganyika)","cm":"Kamerun","na":"German South-West Africa","gh":"Gold Coast","ke":"British East Africa","so":"British Somaliland","sd":"Anglo-Egyptian Sudan","er":"Eritrea","et":"Abyssinia","mg":"Madagascar (France)","hk":"Hong Kong","sa":"Arabia (Nejd)","sy":"Ottoman Empire","iq":"Ottoman Empire","lb":"Ottoman Empire","jo":"Ottoman Empire","ps":"Ottoman Empire","ye":"Ottoman Empire","kr":"Empire of Japan","kp":"Empire of Japan","cd":"Belgian Congo","ug":"Uganda","ng":"Nigeria","za":"South Africa","us":"United States","fr":"France","es":"Spain","pt":"Portugal","se":"Sweden","no":"Norway","ch":"Switzerland","be":"Belgium","nl":"Netherlands","dk":"Denmark","ca":"Canada","au":"Australia","ar":"Argentina","br":"Brazil","mx":"Mexico","eg":"Egypt","gr":"Greece","bg":"Bulgaria","ro":"Romania","rs":"Serbia","me":"Montenegro","al":"Albania","af":"Afghanistan","np":"Nepal","bo":"Bolivia","pe":"Peru","cl":"Chile","uy":"Uruguay","ve":"Venezuela","co":"Colombia","ec":"Ecuador","pa":"Panama","cu":"Cuba","do":"Dominican Republic","ht":"Haiti","tn":"Tunisia","dz":"Algeria","ly":"Libya","ma":"Morocco","sl":"Sierra Leone","lr":"Liberia","gm":"Gambia, The","tg":"Togoland","ao":"Angola","mz":"Mozambique","bw":"Botswana","ls":"Lesotho","mw":"Malawi","zm":"Rhodesia","zw":"Rhodesia","fj":"Fiji","to":"Tonga","ws":"Samoa","nz":"New Zealand","ph":"Philippines","id":"Netherlands Indies","mn":"Mongolia","qa":"Qatar","kw":"Kuwait","om":"Oman","ge":"Georgia","am":"Armenia","az":"Azerbaijan","ua":"Russian Empire","by":"Russian Empire","ee":"Russian Empire","lv":"Russian Empire","lt":"Russian Empire","pl":"Russian Empire","cz":"Austro-Hungarian Empire","sk":"Austro-Hungarian Empire","hu":"Austro-Hungarian Empire","si":"Austro-Hungarian Empire","hr":"Austro-Hungarian Empire","ba":"Austro-Hungarian Empire","it":"Kingdom of Italy","ci":"French West Africa","sn":"French West Africa","ml":"French West Africa","ne":"French West Africa","bf":"French West Africa","mr":"French West Africa","cf":"French Equatorial Africa","td":"French Equatorial Africa","cg":"French Equatorial Africa","gw":"Portuguese Guinea","bi":"German E. Africa (Tanganyika)","rw":"German E. Africa (Tanganyika)"};
const country = value => aliases.get(norm(value)) || null;

// Распознаёт флаги-эмодзи по двум региональным символам Unicode.
const flagNames = {
  ru: new Intl.DisplayNames(["ru"], { type: "region" }),
  en: new Intl.DisplayNames(["en"], { type: "region" })
};
const countryFromFlag = code => {
  const override=FLAG_OVERRIDES[String(code||'').toLowerCase()];
  if(override){const historical=aliases.get(norm(override));if(historical)return historical;}
  for (const label of [flagNames.ru.of(code), flagNames.en.of(code)]) {
    const found = aliases.get(norm(label));
    if (found) return found;
  }
  return null;
};

// Единый заранее скомпилированный regex: один проход по нику вместо проверки сотен шаблонов.
const countryAliases = [...aliases.entries()].filter(([alias, entry]) => alias && entry).sort((a, b) => b[0].length - a[0].length);
const countryAliasRegex = new RegExp(
  "(^|[^\\p{L}\\p{N}])(" + countryAliases.map(([alias]) => alias.replace(/[.*+?^${}()|[\\]\\\\]/g, "\\$&")).join("|") + ")(?=$|[^\\p{L}\\p{N}])",
  "gu"
);

const countryInNickname = nickname => {
  const raw = String(nickname || "");
  const value = norm(raw);
  if (!value) return null;
  countryAliasRegex.lastIndex = 0;
  let textCountry = null, longest = 0, ambiguous = false, match;
  while ((match = countryAliasRegex.exec(value)) !== null) {
    const entry = aliases.get(match[2]);
    if (!entry) continue;
    if (match[2].length > longest) { textCountry = entry; longest = match[2].length; ambiguous = false; }
    else if (match[2].length === longest && textCountry.key !== entry.key) ambiguous = true;
  }
  if (ambiguous) textCountry = null;
  const points = Array.from(raw);
  const flagCountries = new Map();
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i].codePointAt(0), b = points[i + 1].codePointAt(0);
    if (a < 0x1F1E6 || a > 0x1F1FF || b < 0x1F1E6 || b > 0x1F1FF) continue;
    const code = String.fromCharCode(a - 0x1F1E6 + 65, b - 0x1F1E6 + 65).toLowerCase();
    const found = countryFromFlag(code);
    if (found) flagCountries.set(found.key, found);
    i++;
  }
  if (flagCountries.size > 1) return null;
  const flagCountry = flagCountries.size === 1 ? flagCountries.values().next().value : null;
  if (flagCountry && textCountry && flagCountry.key !== textCountry.key) return null;
  return flagCountry || textCountry;
};

const memberCountryCache = new WeakMap();
const countryForMember = (member, nickname) => {
  if (memberCountryCache.has(member)) return memberCountryCache.get(member);
  const country = countryInNickname(nickname);
  memberCountryCache.set(member, country);
  return country;
};

async function db(path, options = {}) {
  const response = await fetch(SUPABASE_URL.replace(/\/$/, "") + "/rest/v1/" + path, {
    ...options,
    headers: {
      apikey: DB_KEY,
      Authorization: "Bearer " + DB_KEY,
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  if (!response.ok) {
    const body = await response.text();
    console.error("Supabase API", response.status, body.slice(0, 300));
    throw new Error("Supabase API " + response.status);
  }
  if (response.status === 204) return null;
  const body = await response.text();
  return body ? JSON.parse(body) : null;
}

function splitMessage(text, limit = 1900) {
  const parts = [];
  let current = "";
  for (const line of String(text).split("\n")) {
    if ((current + (current ? "\n" : "") + line).length > limit) {
      if (current) parts.push(current);
      current = line.slice(0, limit);
    } else current += (current ? "\n" : "") + line;
  }
  if (current) parts.push(current);
  return parts;
}
async function reply(message, content) {
  for (const part of splitMessage(content)) await message.reply({ content: part, allowedMentions: { repliedUser: false } });
}

let cachedGuildMembers = null;
let cachedGuildMembersAt = 0;
let guildMembersFetchPromise = null;
async function getGuildMembers(guild, { force = false } = {}) {
  // For an explicit sync command, always fetch the latest Discord member data.
  if (!force && cachedGuildMembers && Date.now() - cachedGuildMembersAt < 60000) return cachedGuildMembers;
  if (guildMembersFetchPromise && !force) return guildMembersFetchPromise;
  if (force) { cachedGuildMembers = null; cachedGuildMembersAt = 0; }
  guildMembersFetchPromise = guild.members.fetch({ force: true })
    .then(members => { cachedGuildMembers = members; cachedGuildMembersAt = Date.now(); return members; })
    .finally(() => { guildMembersFetchPromise = null; });
  return guildMembersFetchPromise;
}
async function syncLeaders(guild, members = null) {
  members = members || await getGuildMembers(guild);
  const groups = new Map();
  let roleCount = 0, unmatched = 0;

  for (const member of members.values()) {
    if (!member.roles.cache.has(REGISTERED_ROLE_ID)) continue;
    roleCount++;
    const nickname = member.nickname || member.user.globalName || member.user.username || "";
    // Страна может находиться в любой части ника — до или после |.
    const c = countryForMember(member, nickname);
    if (!c) { unmatched++; continue; }
    const displayName = String(member.user.globalName || member.user.username || "").trim();
    if (!groups.has(c.key)) groups.set(c.key, []);
    groups.get(c.key).push({ country: c, name: displayName, member });
  }

  const rows = [], conflicts = [], invalid = [];
  for (const [key, list] of groups) {
    if (list.length > 1) { conflicts.push(list[0].country.ru); continue; }
    const entry = list[0];
    const discordId = String(entry.member.user.id || "");
    if (!entry.name || entry.name.length > 80 || !/^\d{17,20}$/.test(discordId)) {
      invalid.push(entry.country.ru);
      continue;
    }
    rows.push({
      country_key: key,
      country_name: entry.country.ru,
      leader_name: entry.name,
      discord_username: entry.member.user.username || entry.member.user.globalName || "unknown",
      discord_nickname: entry.member.nickname || entry.member.user.globalName || entry.member.user.username || "не указан",
      discord_id: discordId
    });
  }

  // Keep only one currently registered Discord member per country.
  const savedRows = await db("state_leaders?select=country_key,discord_id") || [];
  const eligibleByCountry = new Map();
  for (const [key, list] of groups) {
    if (list.length !== 1) continue;
    const entry = list[0];
    const id = String(entry.member.user?.id || "");
    if (id && /^\d{17,20}$/.test(id) && !invalid.includes(entry.country.ru)) eligibleByCountry.set(key, id);
  }
  const staleRows = savedRows.filter(row =>
    row.discord_id && eligibleByCountry.get(row.country_key) !== String(row.discord_id)
  );
  const staleIds = [...new Set(staleRows.map(row => String(row.discord_id)))];
  let removed = 0;
  if (staleIds.length) {
    await db("state_leaders?discord_id=in.(" + staleIds.join(",") + ")", {
      method: "DELETE",
      headers: { Prefer: "return=minimal" }
    });
    removed = staleRows.length;
  }

  if (rows.length) {
    await db("state_leaders?on_conflict=country_key", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows)
    });
  }

  return { scanned: members.size, roleCount, updated: rows.length, removed, conflicts, invalid, unmatched };
}

async function syncOrganizations(guild, members = null) {
  members = members || await guild.members.fetch();
  const rows = [], unmatched = [], invalid = [];
  for (const member of members.values()) {
    const nickname = member.nickname || member.user.globalName || member.user.username || "";
    const matchedCountry = countryForMember(member, nickname);
    for (const role of ORGANIZATION_ROLES) {
      if (!member.roles.cache.has(role.id)) continue;
      const discordId = String(member.user.id || "");
      const displayName = String(member.user.globalName || member.user.username || "").trim();
      if (!/^\d{17,20}$/.test(discordId) || !displayName || displayName.length > 80) {
        invalid.push(role.type + ": " + (displayName || discordId || "без имени"));
        continue;
      }
      if (!matchedCountry) unmatched.push(role.type + ": " + displayName);
      rows.push({
        discord_id: discordId,
        organization_type: role.type,
        display_name: displayName,
        discord_username: member.user.username || member.user.globalName || "unknown",
        discord_nickname: String(nickname).slice(0, 100),
        country_key: matchedCountry ? matchedCountry.key : null,
        country_name: matchedCountry ? matchedCountry.ru : null
      });
    }
  }
  const saved = await db("state_organizations?select=discord_id,organization_type") || [];
  const active = new Set(rows.map(row => String(row.discord_id) + "|" + row.organization_type));
  const stale = saved.filter(row => row.discord_id && !active.has(String(row.discord_id) + "|" + row.organization_type));
  if (stale.length) {
    const types = [...new Set(stale.map(row => row.organization_type))];
    for (const type of types) {
      const ids = stale.filter(row => row.organization_type === type).map(row => String(row.discord_id));
      if (!ids.length) continue;
      await db("state_organizations?organization_type=eq." + encodeURIComponent(type) + "&discord_id=in.(" + ids.join(",") + ")", {
        method: "DELETE",
        headers: { Prefer: "return=minimal" }
      });
    }
  }
  if (rows.length) {
    await db("state_organizations?on_conflict=discord_id,organization_type", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify(rows)
    });
  }
  return { scanned: members.size, updated: rows.length, removed: stale.length, unmatched, invalid };
}

function syncReport(result, organizations) {
  const lines = [
    "**Синхронизация PolitLand завершена**",
    "Участников проверено: " + result.scanned,
    "С ролью «Зарегистрирован»: " + result.roleCount,
    "Глав добавлено/обновлено: " + result.updated,
    "Устаревших записей удалено: " + (result.removed || 0),
    "Нераспознанных никнеймов глав государств: " + result.unmatched,
    "Организаций и структур синхронизировано: " + organizations.updated,
    "Устаревших организаций удалено: " + (organizations.removed || 0),
    "Без определённой страны: " + organizations.unmatched.length
  ];
  if (result.conflicts.length) lines.push("Конфликты (пропущены): " + result.conflicts.slice(0, 15).join(", "));
  if (result.invalid.length) lines.push("Некорректные записи глав (пропущены): " + result.invalid.slice(0, 15).join(", "));
  if (organizations.unmatched.length) lines.push("Страна не распознана у организаций: " + organizations.unmatched.slice(0, 10).join("; "));
  if (organizations.invalid.length) lines.push("Некорректные записи организаций: " + organizations.invalid.slice(0, 10).join("; "));
  lines.push("Удалялись только устаревшие привязки глав; роли Discord не изменялись.");
  return lines.join("\n");
}

async function showLeaders(message, query) {
  const rows = await db("state_leaders?select=country_key,country_name,leader_name,discord_username,discord_nickname&order=country_name.asc&limit=1000") || [];
  if (query) {
    const c = country(query);
    const row = rows.find(item => (c && item.country_key === c.key) ||
      norm(item.country_name) === norm(query) || norm(item.country_key) === norm(query));
    return reply(message, row
      ? "**" + row.country_name + "** — " + row.leader_name + "\nDiscord: " + (row.discord_username || "не указан")
      : "Для этого государства глава пока не указан.");
  }
  if (!rows.length) return reply(message, "Список глав государств пока пуст.");
  const output = "**Главы государств PolitLand**\n" +
    rows.map(row => "• **" + row.country_name + "** — " + row.leader_name + " · " + (row.discord_nickname || row.discord_username || "ник не указан")).join("\n");
  return reply(message, output);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel]
});

client.once("ready", () => {
  console.log("PolitLand bot online as " + client.user.tag);
});

const processedCommandIds = new Set();

client.on("messageCreate", async message => {
  if (!message.guild || message.author.bot || message.guild.id !== DISCORD_GUILD_ID) return;
  if (!message.content.startsWith(PREFIX)) return;

  const [rawCommand, ...args] = message.content.slice(PREFIX.length).trim().split(/\\s+/);
  const command = (rawCommand || "").toLowerCase();
  if (!["helpmap", "leadermap", "syncmap"].includes(command)) return;

  if (!message.member?.roles.cache.has(COMMAND_ROLE_ID)) {
    await reply(message, "Нет доступа. Требуется роль с ID " + COMMAND_ROLE_ID + ".");
    return;
  }

  try {
    // Защита от повторного события и от параллельных экземпляров бота.
    if (processedCommandIds.has(message.id)) return;
    processedCommandIds.add(message.id);
    const claimed = await db("bot_processed_commands?on_conflict=message_id", {
      method: "POST",
      headers: { Prefer: "resolution=ignore-duplicates,return=representation" },
      body: JSON.stringify({ message_id: String(message.id) })
    });
    if (!Array.isArray(claimed) || claimed.length === 0) return;
    if (processedCommandIds.size > 5000) processedCommandIds.clear();

    if (command === "helpmap") {
      await reply(message,
        "**PolitLand Bot**\n" +
        "`!helpmap` — список команд\n" +
        "`!leadermap [государство]` — список глав или глава выбранного государства\n" +
        "`!syncmap` — синхронизация глав и организаций по ролям Discord\n" +
        "Бот не меняет роли Discord; устаревшие записи без актуальной роли удаляются.");
    } else if (command === "leadermap") {
      // !leadermap must reflect current Discord leaders, not only the last saved snapshot.
      const progress = await message.reply({ content: "⏳ Проверяю актуальных глав в Discord…", allowedMentions: { repliedUser: false } });
      const members = await getGuildMembers(message.guild, { force: true });
      const syncResult = await syncLeaders(message.guild, members);
      await showLeaders(message, args.join(" "));
      const notes = [];
      if (syncResult.conflicts.length) notes.push("Конфликт ролей: " + syncResult.conflicts.join(", "));
      if (syncResult.unmatched) notes.push("Не распознано стран: " + syncResult.unmatched);
      if (syncResult.removed) notes.push("Удалено устаревших записей: " + syncResult.removed);
      if (notes.length) await progress.edit({ content: "⚠️ Список обновлён с оговорками. " + notes.join(" · ") });
      else await progress.edit({ content: "✅ Список глав проверен по актуальным участникам Discord." });
    } else if (command === "syncmap") {
      const startedAt = Date.now();
      const progress = await message.reply({ content: "⏳ Загружаю участников Discord и проверяю страны…", allowedMentions: { repliedUser: false } });
      const members = await getGuildMembers(message.guild, { force: true });
      const result = await syncLeaders(message.guild, members);
      const organizations = await syncOrganizations(message.guild, members);
      const report = syncReport(result, organizations) + "\\nВремя выполнения: " + ((Date.now() - startedAt) / 1000).toFixed(1) + " сек."; 
      await progress.edit({ content: report });
    }
  } catch (error) {
    console.error("Command error:", error?.stack || error);
    await reply(message, "Не удалось выполнить команду. Проверьте доступ бота к участникам сервера и подключение Supabase.");
  }
});

client.login(DISCORD_BOT_TOKEN).catch(error => {
  console.error("Discord login failed:", error?.message || error);
  process.exit(1);
});
