/* Country dial codes for the booking form and the WhatsApp chat.
   One list so the two can never offer different countries. UAE first because most
   guests who type a number are already in the country, then the usual source markets. */
const raw =
  'AE UAE 971|SA Saudi Arabia 966|QA Qatar 974|KW Kuwait 965|BH Bahrain 973|OM Oman 968|IN India 91|PK Pakistan 92|GB UK 44|US US / Canada 1|RU Russia 7|DE Germany 49|FR France 33|IT Italy 39|ES Spain 34|NL Netherlands 31|BE Belgium 32|CH Switzerland 41|AT Austria 43|IE Ireland 353|SE Sweden 46|NO Norway 47|DK Denmark 45|FI Finland 358|PL Poland 48|PT Portugal 351|GR Greece 30|RO Romania 40|CZ Czechia 420|HU Hungary 36|UA Ukraine 380|TR Turkey 90|EG Egypt 20|JO Jordan 962|LB Lebanon 961|IQ Iraq 964|IR Iran 98|IL Israel 972|MA Morocco 212|DZ Algeria 213|TN Tunisia 216|NG Nigeria 234|GH Ghana 233|KE Kenya 254|ET Ethiopia 251|ZA South Africa 27|BD Bangladesh 880|LK Sri Lanka 94|NP Nepal 977|PH Philippines 63|ID Indonesia 62|MY Malaysia 60|SG Singapore 65|TH Thailand 66|VN Vietnam 84|CN China 86|HK Hong Kong 852|JP Japan 81|KR South Korea 82|AU Australia 61|NZ New Zealand 64|KZ Kazakhstan 7|UZ Uzbekistan 998|AZ Azerbaijan 994|GE Georgia 995|AM Armenia 374|BR Brazil 55|MX Mexico 52|AR Argentina 54|CO Colombia 57|CL Chile 56';

export const dialCodes = raw.split('|').map(row => {
  const parts = row.split(' ');
  const iso = parts[0];
  const code = parts[parts.length - 1];
  return { iso, code, name: parts.slice(1, -1).join(' ') };
});
