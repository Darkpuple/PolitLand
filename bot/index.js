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

const COUNTRIES = [{"key":"Indonesia","name":"Indonesia","ru":"Индонезия"},{"key":"Malaysia","name":"Malaysia","ru":"Малайзия"},{"key":"Chile","name":"Chile","ru":"Чили"},{"key":"Bolivia","name":"Bolivia","ru":"Боливия"},{"key":"Peru","name":"Peru","ru":"Перу"},{"key":"Argentina","name":"Argentina","ru":"Аргентина"},{"key":"Dhekelia Sovereign Base Area","name":"Dhekelia Sovereign Base Area","ru":"Dhekelia Sovereign Base Area"},{"key":"Cyprus","name":"Cyprus","ru":"Кипр"},{"key":"India","name":"India","ru":"Индия"},{"key":"China","name":"China","ru":"Китай"},{"key":"Israel","name":"Israel","ru":"Израиль"},{"key":"Palestine","name":"Palestine","ru":"Palestine"},{"key":"Lebanon","name":"Lebanon","ru":"Ливан"},{"key":"Ethiopia","name":"Ethiopia","ru":"Эфиопия"},{"key":"South Sudan","name":"South Sudan","ru":"Южный Судан"},{"key":"Somalia","name":"Somalia","ru":"Сомали"},{"key":"Kenya","name":"Kenya","ru":"Кения"},{"key":"Malawi","name":"Malawi","ru":"Малави"},{"key":"United Republic of Tanzania","name":"United Republic of Tanzania","ru":"United Republic of Tanzania"},{"key":"Syria","name":"Syria","ru":"Сирия"},{"key":"Somaliland","name":"Somaliland","ru":"Somaliland"},{"key":"France","name":"France","ru":"Франция"},{"key":"Suriname","name":"Suriname","ru":"Суринам"},{"key":"Guyana","name":"Guyana","ru":"Гайана"},{"key":"South Korea","name":"South Korea","ru":"Южная Корея"},{"key":"North Korea","name":"North Korea","ru":"КНДР"},{"key":"Morocco","name":"Morocco","ru":"Марокко"},{"key":"Western Sahara","name":"Western Sahara","ru":"Western Sahara"},{"key":"Costa Rica","name":"Costa Rica","ru":"Коста-Рика"},{"key":"Nicaragua","name":"Nicaragua","ru":"Никарагуа"},{"key":"Republic of the Congo","name":"Republic of the Congo","ru":"Республика Конго"},{"key":"Democratic Republic of the Congo","name":"Democratic Republic of the Congo","ru":"ДР Конго"},{"key":"Bhutan","name":"Bhutan","ru":"Бутан"},{"key":"Ukraine","name":"Ukraine","ru":"Украина"},{"key":"Belarus","name":"Belarus","ru":"Беларусь"},{"key":"Namibia","name":"Namibia","ru":"Намибия"},{"key":"South Africa","name":"South Africa","ru":"ЮАР"},{"key":"Saint Martin","name":"Saint Martin","ru":"Saint Martin"},{"key":"Sint Maarten","name":"Sint Maarten","ru":"Sint Maarten"},{"key":"Oman","name":"Oman","ru":"Оман"},{"key":"Uzbekistan","name":"Uzbekistan","ru":"Узбекистан"},{"key":"Kazakhstan","name":"Kazakhstan","ru":"Казахстан"},{"key":"Tajikistan","name":"Tajikistan","ru":"Таджикистан"},{"key":"Lithuania","name":"Lithuania","ru":"Литва"},{"key":"Brazil","name":"Brazil","ru":"Бразилия"},{"key":"Uruguay","name":"Uruguay","ru":"Уругвай"},{"key":"Mongolia","name":"Mongolia","ru":"Монголия"},{"key":"Russia","name":"Russia","ru":"Россия"},{"key":"Czechia","name":"Czechia","ru":"Чехия"},{"key":"Germany","name":"Germany","ru":"Германия"},{"key":"Estonia","name":"Estonia","ru":"Эстония"},{"key":"Latvia","name":"Latvia","ru":"Латвия"},{"key":"Norway","name":"Norway","ru":"Норвегия"},{"key":"Sweden","name":"Sweden","ru":"Швеция"},{"key":"Finland","name":"Finland","ru":"Финляндия"},{"key":"Vietnam","name":"Vietnam","ru":"Вьетнам"},{"key":"Cambodia","name":"Cambodia","ru":"Камбоджа"},{"key":"Luxembourg","name":"Luxembourg","ru":"Люксембург"},{"key":"United Arab Emirates","name":"United Arab Emirates","ru":"ОАЭ"},{"key":"Belgium","name":"Belgium","ru":"Бельгия"},{"key":"Georgia","name":"Georgia","ru":"Грузия"},{"key":"North Macedonia","name":"North Macedonia","ru":"Северная Македония"},{"key":"Albania","name":"Albania","ru":"Албания"},{"key":"Azerbaijan","name":"Azerbaijan","ru":"Азербайджан"},{"key":"Kosovo","name":"Kosovo","ru":"Косово"},{"key":"Turkey","name":"Turkey","ru":"Турция"},{"key":"Spain","name":"Spain","ru":"Испания"},{"key":"Laos","name":"Laos","ru":"Лаос"},{"key":"Kyrgyzstan","name":"Kyrgyzstan","ru":"Кыргызстан"},{"key":"Armenia","name":"Armenia","ru":"Армения"},{"key":"Denmark","name":"Denmark","ru":"Дания"},{"key":"Libya","name":"Libya","ru":"Ливия"},{"key":"Tunisia","name":"Tunisia","ru":"Тунис"},{"key":"Romania","name":"Romania","ru":"Румыния"},{"key":"Hungary","name":"Hungary","ru":"Венгрия"},{"key":"Slovakia","name":"Slovakia","ru":"Словакия"},{"key":"Poland","name":"Poland","ru":"Польша"},{"key":"Ireland","name":"Ireland","ru":"Ирландия"},{"key":"United Kingdom","name":"United Kingdom","ru":"Великобритания"},{"key":"Greece","name":"Greece","ru":"Греция"},{"key":"Zambia","name":"Zambia","ru":"Замбия"},{"key":"Sierra Leone","name":"Sierra Leone","ru":"Сьерра-Леоне"},{"key":"Guinea","name":"Guinea","ru":"Гвинея"},{"key":"Liberia","name":"Liberia","ru":"Либерия"},{"key":"Central African Republic","name":"Central African Republic","ru":"Центральноафриканская Республика"},{"key":"Sudan","name":"Sudan","ru":"Судан"},{"key":"Djibouti","name":"Djibouti","ru":"Джибути"},{"key":"Eritrea","name":"Eritrea","ru":"Эритрея"},{"key":"Austria","name":"Austria","ru":"Австрия"},{"key":"Iraq","name":"Iraq","ru":"Ирак"},{"key":"Italy","name":"Italy","ru":"Италия"},{"key":"Switzerland","name":"Switzerland","ru":"Швейцария"},{"key":"Iran","name":"Iran","ru":"Иран"},{"key":"Netherlands","name":"Netherlands","ru":"Нидерланды"},{"key":"Liechtenstein","name":"Liechtenstein","ru":"Лихтенштейн"},{"key":"Ivory Coast","name":"Ivory Coast","ru":"Кот-д’Ивуар"},{"key":"Republic of Serbia","name":"Republic of Serbia","ru":"Сербия"},{"key":"Mali","name":"Mali","ru":"Мали"},{"key":"Senegal","name":"Senegal","ru":"Сенегал"},{"key":"Nigeria","name":"Nigeria","ru":"Нигерия"},{"key":"Benin","name":"Benin","ru":"Бенин"},{"key":"Angola","name":"Angola","ru":"Ангола"},{"key":"Croatia","name":"Croatia","ru":"Хорватия"},{"key":"Slovenia","name":"Slovenia","ru":"Словения"},{"key":"Qatar","name":"Qatar","ru":"Катар"},{"key":"Saudi Arabia","name":"Saudi Arabia","ru":"Саудовская Аравия"},{"key":"Botswana","name":"Botswana","ru":"Ботсвана"},{"key":"Zimbabwe","name":"Zimbabwe","ru":"Зимбабве"},{"key":"Pakistan","name":"Pakistan","ru":"Пакистан"},{"key":"Bulgaria","name":"Bulgaria","ru":"Болгария"},{"key":"Thailand","name":"Thailand","ru":"Таиланд"},{"key":"San Marino","name":"San Marino","ru":"San Marino"},{"key":"Haiti","name":"Haiti","ru":"Гаити"},{"key":"Dominican Republic","name":"Dominican Republic","ru":"Доминиканская Республика"},{"key":"Chad","name":"Chad","ru":"Чад"},{"key":"Kuwait","name":"Kuwait","ru":"Кувейт"},{"key":"El Salvador","name":"El Salvador","ru":"Сальвадор"},{"key":"Guatemala","name":"Guatemala","ru":"Гватемала"},{"key":"East Timor","name":"East Timor","ru":"East Timor"},{"key":"Brunei","name":"Brunei","ru":"Бруней"},{"key":"Monaco","name":"Monaco","ru":"Монако"},{"key":"Algeria","name":"Algeria","ru":"Алжир"},{"key":"Mozambique","name":"Mozambique","ru":"Мозамбик"},{"key":"eSwatini","name":"eSwatini","ru":"eSwatini"},{"key":"Burundi","name":"Burundi","ru":"Бурунди"},{"key":"Rwanda","name":"Rwanda","ru":"Руанда"},{"key":"Myanmar","name":"Myanmar","ru":"Мьянма"},{"key":"Bangladesh","name":"Bangladesh","ru":"Бангладеш"},{"key":"Andorra","name":"Andorra","ru":"Андорра"},{"key":"Afghanistan","name":"Afghanistan","ru":"Афганистан"},{"key":"Montenegro","name":"Montenegro","ru":"Черногория"},{"key":"Bosnia and Herzegovina","name":"Bosnia and Herzegovina","ru":"Босния и Герцеговина"},{"key":"Uganda","name":"Uganda","ru":"Уганда"},{"key":"US Naval Base Guantanamo Bay","name":"US Naval Base Guantanamo Bay","ru":"US Naval Base Guantanamo Bay"},{"key":"Cuba","name":"Cuba","ru":"Куба"},{"key":"Honduras","name":"Honduras","ru":"Гондурас"},{"key":"Ecuador","name":"Ecuador","ru":"Эквадор"},{"key":"Colombia","name":"Colombia","ru":"Колумбия"},{"key":"Paraguay","name":"Paraguay","ru":"Парагвай"},{"key":"Brazilian Island","name":"Brazilian Island","ru":"Brazilian Island"},{"key":"Portugal","name":"Portugal","ru":"Португалия"},{"key":"Moldova","name":"Moldova","ru":"Молдова"},{"key":"Turkmenistan","name":"Turkmenistan","ru":"Туркменистан"},{"key":"Jordan","name":"Jordan","ru":"Иордания"},{"key":"Nepal","name":"Nepal","ru":"Непал"},{"key":"Lesotho","name":"Lesotho","ru":"Лесото"},{"key":"Cameroon","name":"Cameroon","ru":"Камерун"},{"key":"Gabon","name":"Gabon","ru":"Габон"},{"key":"Niger","name":"Niger","ru":"Нигер"},{"key":"Burkina Faso","name":"Burkina Faso","ru":"Буркина-Фасо"},{"key":"Togo","name":"Togo","ru":"Того"},{"key":"Ghana","name":"Ghana","ru":"Гана"},{"key":"Guinea-Bissau","name":"Guinea-Bissau","ru":"Гвинея-Бисау"},{"key":"Gibraltar","name":"Gibraltar","ru":"Gibraltar"},{"key":"United States of America","name":"United States of America","ru":"США"},{"key":"Canada","name":"Canada","ru":"Канада"},{"key":"Mexico","name":"Mexico","ru":"Мексика"},{"key":"Belize","name":"Belize","ru":"Белиз"},{"key":"Panama","name":"Panama","ru":"Панама"},{"key":"Venezuela","name":"Venezuela","ru":"Венесуэла"},{"key":"Papua New Guinea","name":"Papua New Guinea","ru":"Папуа — Новая Гвинея"},{"key":"Egypt","name":"Egypt","ru":"Египет"},{"key":"Yemen","name":"Yemen","ru":"Йемен"},{"key":"Mauritania","name":"Mauritania","ru":"Мавритания"},{"key":"Equatorial Guinea","name":"Equatorial Guinea","ru":"Экваториальная Гвинея"},{"key":"Gambia","name":"Gambia","ru":"Гамбия"},{"key":"Hong Kong S.A.R.","name":"Hong Kong S.A.R.","ru":"Hong Kong S.A.R."},{"key":"Vatican","name":"Vatican","ru":"Vatican"},{"key":"Northern Cyprus","name":"Northern Cyprus","ru":"Northern Cyprus"},{"key":"Cyprus No Mans Area","name":"Cyprus No Mans Area","ru":"Cyprus No Mans Area"},{"key":"Siachen Glacier","name":"Siachen Glacier","ru":"Siachen Glacier"},{"key":"Baykonur Cosmodrome","name":"Baykonur Cosmodrome","ru":"Baykonur Cosmodrome"},{"key":"Akrotiri Sovereign Base Area","name":"Akrotiri Sovereign Base Area","ru":"Akrotiri Sovereign Base Area"},{"key":"Southern Patagonian Ice Field","name":"Southern Patagonian Ice Field","ru":"Southern Patagonian Ice Field"},{"key":"Bir Tawil","name":"Bir Tawil","ru":"Bir Tawil"},{"key":"Antarctica","name":"Antarctica","ru":"Antarctica"},{"key":"Australia","name":"Australia","ru":"Австралия"},{"key":"Greenland","name":"Greenland","ru":"Гренландия"},{"key":"Fiji","name":"Fiji","ru":"Фиджи"},{"key":"New Zealand","name":"New Zealand","ru":"Новая Зеландия"},{"key":"New Caledonia","name":"New Caledonia","ru":"New Caledonia"},{"key":"Madagascar","name":"Madagascar","ru":"Мадагаскар"},{"key":"Philippines","name":"Philippines","ru":"Филиппины"},{"key":"Sri Lanka","name":"Sri Lanka","ru":"Шри-Ланка"},{"key":"Curaçao","name":"Curaçao","ru":"Curaçao"},{"key":"Aruba","name":"Aruba","ru":"Aruba"},{"key":"The Bahamas","name":"The Bahamas","ru":"Багамы"},{"key":"Turks and Caicos Islands","name":"Turks and Caicos Islands","ru":"Turks and Caicos Islands"},{"key":"Taiwan","name":"Taiwan","ru":"Тайвань"},{"key":"Japan","name":"Japan","ru":"Япония"},{"key":"Saint Pierre and Miquelon","name":"Saint Pierre and Miquelon","ru":"Saint Pierre and Miquelon"},{"key":"Iceland","name":"Iceland","ru":"Исландия"},{"key":"Pitcairn Islands","name":"Pitcairn Islands","ru":"Pitcairn Islands"},{"key":"French Polynesia","name":"French Polynesia","ru":"French Polynesia"},{"key":"French Southern and Antarctic Lands","name":"French Southern and Antarctic Lands","ru":"French Southern and Antarctic Lands"},{"key":"Seychelles","name":"Seychelles","ru":"Seychelles"},{"key":"Kiribati","name":"Kiribati","ru":"Kiribati"},{"key":"Marshall Islands","name":"Marshall Islands","ru":"Marshall Islands"},{"key":"Trinidad and Tobago","name":"Trinidad and Tobago","ru":"Тринидад и Тобаго"},{"key":"Grenada","name":"Grenada","ru":"Grenada"},{"key":"Saint Vincent and the Grenadines","name":"Saint Vincent and the Grenadines","ru":"Saint Vincent and the Grenadines"},{"key":"Barbados","name":"Barbados","ru":"Barbados"},{"key":"Saint Lucia","name":"Saint Lucia","ru":"Saint Lucia"},{"key":"Dominica","name":"Dominica","ru":"Dominica"},{"key":"United States Minor Outlying Islands","name":"United States Minor Outlying Islands","ru":"United States Minor Outlying Islands"},{"key":"Montserrat","name":"Montserrat","ru":"Montserrat"},{"key":"Antigua and Barbuda","name":"Antigua and Barbuda","ru":"Antigua and Barbuda"},{"key":"Saint Kitts and Nevis","name":"Saint Kitts and Nevis","ru":"Saint Kitts and Nevis"},{"key":"United States Virgin Islands","name":"United States Virgin Islands","ru":"United States Virgin Islands"},{"key":"Saint Barthelemy","name":"Saint Barthelemy","ru":"Saint Barthelemy"},{"key":"Puerto Rico","name":"Puerto Rico","ru":"Puerto Rico"},{"key":"Anguilla","name":"Anguilla","ru":"Anguilla"},{"key":"British Virgin Islands","name":"British Virgin Islands","ru":"British Virgin Islands"},{"key":"Jamaica","name":"Jamaica","ru":"Ямайка"},{"key":"Cayman Islands","name":"Cayman Islands","ru":"Cayman Islands"},{"key":"Bermuda","name":"Bermuda","ru":"Bermuda"},{"key":"Heard Island and McDonald Islands","name":"Heard Island and McDonald Islands","ru":"Heard Island and McDonald Islands"},{"key":"Saint Helena","name":"Saint Helena","ru":"Saint Helena"},{"key":"Mauritius","name":"Mauritius","ru":"Маврикий"},{"key":"Comoros","name":"Comoros","ru":"Comoros"},{"key":"São Tomé and Principe","name":"São Tomé and Principe","ru":"São Tomé and Principe"},{"key":"Cabo Verde","name":"Cabo Verde","ru":"Cabo Verde"},{"key":"Malta","name":"Malta","ru":"Мальта"},{"key":"Jersey","name":"Jersey","ru":"Jersey"},{"key":"Guernsey","name":"Guernsey","ru":"Guernsey"},{"key":"Isle of Man","name":"Isle of Man","ru":"Isle of Man"},{"key":"Aland","name":"Aland","ru":"Aland"},{"key":"Faroe Islands","name":"Faroe Islands","ru":"Faroe Islands"},{"key":"Indian Ocean Territories","name":"Indian Ocean Territories","ru":"Indian Ocean Territories"},{"key":"British Indian Ocean Territory","name":"British Indian Ocean Territory","ru":"British Indian Ocean Territory"},{"key":"Singapore","name":"Singapore","ru":"Сингапур"},{"key":"Norfolk Island","name":"Norfolk Island","ru":"Norfolk Island"},{"key":"Cook Islands","name":"Cook Islands","ru":"Cook Islands"},{"key":"Tonga","name":"Tonga","ru":"Tonga"},{"key":"Wallis and Futuna","name":"Wallis and Futuna","ru":"Wallis and Futuna"},{"key":"Samoa","name":"Samoa","ru":"Samoa"},{"key":"Solomon Islands","name":"Solomon Islands","ru":"Solomon Islands"},{"key":"Tuvalu","name":"Tuvalu","ru":"Tuvalu"},{"key":"Maldives","name":"Maldives","ru":"Мальдивы"},{"key":"Nauru","name":"Nauru","ru":"Nauru"},{"key":"Federated States of Micronesia","name":"Federated States of Micronesia","ru":"Federated States of Micronesia"},{"key":"South Georgia and the Islands","name":"South Georgia and the Islands","ru":"South Georgia and the Islands"},{"key":"Falkland Islands","name":"Falkland Islands","ru":"Falkland Islands"},{"key":"Vanuatu","name":"Vanuatu","ru":"Vanuatu"},{"key":"Niue","name":"Niue","ru":"Niue"},{"key":"American Samoa","name":"American Samoa","ru":"American Samoa"},{"key":"Palau","name":"Palau","ru":"Palau"},{"key":"Guam","name":"Guam","ru":"Guam"},{"key":"Northern Mariana Islands","name":"Northern Mariana Islands","ru":"Northern Mariana Islands"},{"key":"Bahrain","name":"Bahrain","ru":"Бахрейн"},{"key":"Coral Sea Islands","name":"Coral Sea Islands","ru":"Coral Sea Islands"},{"key":"Spratly Islands","name":"Spratly Islands","ru":"Spratly Islands"},{"key":"Clipperton Island","name":"Clipperton Island","ru":"Clipperton Island"},{"key":"Macao S.A.R","name":"Macao S.A.R","ru":"Macao S.A.R"},{"key":"Ashmore and Cartier Islands","name":"Ashmore and Cartier Islands","ru":"Ashmore and Cartier Islands"},{"key":"Bajo Nuevo Bank (Petrel Is.)","name":"Bajo Nuevo Bank (Petrel Is.)","ru":"Bajo Nuevo Bank (Petrel Is.)"},{"key":"Serranilla Bank","name":"Serranilla Bank","ru":"Serranilla Bank"},{"key":"Scarborough Reef","name":"Scarborough Reef","ru":"Scarborough Reef"}];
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

const country = value => aliases.get(norm(value)) || null;

// Распознаёт флаги-эмодзи по двум региональным символам Unicode.
const flagNames = {
  ru: new Intl.DisplayNames(["ru"], { type: "region" }),
  en: new Intl.DisplayNames(["en"], { type: "region" })
};
const countryFromFlag = code => {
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
  const eligibleIds = new Set(eligibleByCountry.values());
  const staleIds = [...new Set(savedRows.filter(row => row.discord_id && !eligibleIds.has(String(row.discord_id))).map(row => String(row.discord_id)))];
  let removed = 0;
  if (staleIds.length) {
    await db("state_leaders?discord_id=in.(" + staleIds.join(",") + ")", {
      method: "DELETE",
      headers: { Prefer: "return=minimal" }
    });
    removed = savedRows.filter(row => row.discord_id && staleIds.includes(String(row.discord_id))).length;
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
