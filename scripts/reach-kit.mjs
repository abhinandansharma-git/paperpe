import { createElement as h } from 'react';
import satori from 'satori';
import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const out = '../PaperPe-Reach';
const topics = [
  ['drawdown', 'Drawdown', 'Down 20%. Will a 20% gain fix it?', 'Start with ₹10,000 in a practice account. A 20% loss leaves ₹8,000.', '₹8,000', 'AFTER THE LOSS', 'The base got smaller.', '20% of ₹8,000 is ₹1,600. Adding that back gives you ₹9,600.', '₹400', 'STILL TO RECOVER', 'What gets you back to even?', '₹2,000 divided by ₹8,000 gives 25%. Try the same exercise with a 10% loss.', '25%', 'GAIN NEEDED', '/tools/drawdown-risk', 'Drawdown calculator', '#PaperTrading #RiskManagement'],
  ['costs', 'Trading costs', 'A green trade. A red result.', 'Imagine a simulated trade earns ₹60 before costs. What do you keep?', '+₹60', 'GROSS RESULT', 'Count both orders.', 'Assume ₹35 to enter and ₹35 to exit. These are example costs for the exercise.', '₹70', 'ROUND TRIP COST', 'The final number flips.', '₹60 less ₹70 leaves a ₹10 loss. Compare another trade size and see what changes.', '−₹10', 'NET RESULT', '/tools/brokerage', 'Brokerage calculator', '#TradingCosts #PaperTradingIndia'],
  ['average', 'Average price', 'Is the average of ₹100 and ₹80 always ₹90?', 'Imagine buying 10 units at ₹100 and 30 units at ₹80. Guess the cost per unit.', '40', 'TOTAL UNITS', 'Weight each purchase.', 'The first 10 cost ₹1,000. The next 30 cost ₹2,400. Add the two amounts.', '₹3,400', 'TOTAL COST', 'Divide by all 40 units.', '₹3,400 divided by 40 gives ₹85 before charges. What if you reversed the quantities?', '₹85', 'AVERAGE PER UNIT', '/tools/averaging', 'Average price calculator', '#StockMarketIndia #MarketMath'],
  ['journal', 'Trade journal', 'Which trade followed the plan?', 'Two practice trades have the same planned exit rule. Hide their results for now.', 'A or B?', 'PICK ONE', 'Compare the decisions.', 'A followed the planned exit. B moved the exit twice after entry. Which one followed the rule?', 'A', 'PLAN FOLLOWED', 'Now reveal the result.', 'A followed the rule and lost ₹200. B gained ₹300. Save the exit rule and the outcome in separate journal columns.', '2 notes', 'DECISION + RESULT', '/blog/paper-trading-benefits', 'Paper trading guide', '#TradingJournal #TradingPsychology'],
  ['sizing', 'Position size', 'Double the stop distance. What changes?', 'Use a hypothetical ₹600 loss budget and a ₹3 gap between entry and stop.', '₹600', 'PRACTICE BUDGET', 'Start with a ₹3 gap.', '₹600 divided by ₹3 gives 200 units. This exercise leaves out fees and slippage.', '200', 'UNITS WITH A ₹3 GAP', 'Now try a ₹6 gap.', '₹600 divided by ₹6 gives 100 units. Actual fills can differ and lots may limit the quantity.', '100', 'UNITS WITH A ₹6 GAP', '/tools/position-size', 'Position size calculator', '#PositionSizing #PaperTrading'],
  ['win-rate', 'Win rate', 'Seven wins in ten. Still down?', 'Suppose seven practice trades make ₹100 each. The other three lose ₹300 each.', '70%', 'WIN RATE', 'Compare the totals.', 'The seven wins add ₹700. The three losses take away ₹900. Costs are excluded.', '−₹200', 'TOTAL RESULT', 'Average all ten trades.', 'That’s a ₹20 loss per trade. What if each loss was ₹200?', '−₹20', 'AVERAGE PER TRADE', '/tools/expectancy', 'Expectancy calculator', '#TradingJournal #TradingMath'],
  ['compounding', 'Compounding', 'Two years at 10%. Is that 20%?', 'Use ₹10,000 and a hypothetical 10% annual rate. No fees, tax or extra deposits.', '₹10,000', 'STARTING AMOUNT', 'Year one adds ₹1,000.', 'With annual compounding, year two starts at ₹11,000. The next 10% adds ₹1,100.', '₹12,100', 'END OF YEAR TWO', 'The first gain earns too.', 'The total gain is ₹2,100 over two years. Compare it with simple interest using the same inputs.', '21%', 'TOTAL EXAMPLE GROWTH', '/tools/interest', 'Interest calculator', '#FinancialLiteracy #Compounding'],
];
const logo = 'data:image/png;base64,' + readFileSync('public/brand/logo-mark.png').toString('base64');
const fonts = [['Geist-Regular', 400], ['Geist-Bold', 700]].map(([name, weight]) => ({
  name: 'Geist', data: readFileSync('public/fonts/' + name + '.ttf'), weight, style: 'normal',
}));
const box = (style, ...children) => h('div', {style: {display:'flex', ...style}}, ...children);
const label = (text, size = 26, color = 'inherit') => box({ fontSize:size, letterSpacing:1, fontWeight:700, color }, text);
const colors = ['#C9FF38', '#ACA2FF', '#6ADCE8', '#FFC470', '#FF978B', '#9AECC1', '#FBD06F'];
const dark = '#101312';
const light = '#F5F5ED';
const files = [];
const lessons = [];
for (const [i, topic] of topics.entries()) {
  const [slug, name] = topic;
  const [path, tool, tags] = topic.slice(-3);
  const dir = out + '/0' + (i + 1) + '-' + slug;
  mkdirSync(dir, {recursive:true});
  const accent = colors[i];
  const campaign = 'practice-week-' + slug;
  const url = source => 'https://paperpe.in' + path + '?utm_source=' + source + '&utm_medium=organic_social&utm_campaign=' + campaign;
  const alt = [];
  for (let n = 0; n < 3; n++) {
    const [headline, body, stat, tag] = topic.slice(2 + n*4, 6 + n*4);
    alt.push(headline + ' ' + body + ' ' + stat + ' (' + tag.toLowerCase() + ').');
    const bg = [accent, light, dark][n];
    const ink = n === 2 ? light : dark;
    const card = box({width:1080,height:1350,backgroundColor:bg,color:ink,fontFamily:'Geist',boxSizing:'border-box',padding:68,flexDirection:'column'},
      box({alignItems:'center',justifyContent:'space-between',borderBottom:'3px solid '+ink,paddingBottom:28},
        box({alignItems:'center',gap:13},h('img',{src:logo,width:62,height:62}),box({fontSize:46,fontWeight:700,letterSpacing:-2},'PaperPe')),
        label('PRACTICE LAB  /  0'+(i+1),25)),
      box({marginTop:56,alignItems:'center',gap:16},box({width:22,height:22,borderRadius:11,backgroundColor:ink}),label(name.toUpperCase(),28)),
      box({fontSize:headline.length>35?86:98,lineHeight:1.04,fontWeight:700,letterSpacing:-4,marginTop:22},headline),
      box({fontSize:43,lineHeight:1.25,marginTop:34,letterSpacing:-0.7},body),
      box({marginTop:'auto',backgroundColor:n===0?dark:accent,color:n===0?accent:dark,padding:'36px 44px',borderRadius:36,flexDirection:'column'},
        label(tag,25),
        box({alignItems:'center',justifyContent:'space-between'},
          box({fontWeight:700,fontSize:122,letterSpacing:-6},stat),
          box({alignItems:'flex-end',gap:11,height:120},...[40,70,104].map((v,k)=>box({width:30,height:v,borderRadius:6,backgroundColor:n===0?accent:dark,opacity:k===n?1:0.3}))))),
      box({marginTop:32,alignItems:'center',justifyContent:'space-between'},label(n===2 ? 'Try the '+tool.toLowerCase() : 'Swipe for the next step',31),label('0'+(n+1)+' / 03',26)),
      box({marginTop:36,alignItems:'center',justifyContent:'space-between'},label('paperpe.in',27),box({fontSize:25},'Educational example  ·  Virtual funds'))
    );
    const svg = await satori(card, {width:1080,height:1350,fonts});
    const file = dir + '/0' + (n+1) + '.jpg';
    await sharp(Buffer.from(svg)).jpeg({quality:94}).toFile(file);
    files.push(file);
  }
  const short = [
    'After a 20% loss, ₹10,000 becomes ₹8,000. A 20% gain takes it to ₹9,600. Getting back to ₹10,000 takes 25%. Try a different number.',
    'A simulated trade makes ₹60 before costs. If entry and exit cost ₹35 each, the net result is a ₹10 loss. What would change the result?',
    'You buy 10 units at ₹100 and 30 at ₹80. The average is ₹85 before charges. What happens if you reverse the quantities?',
    'Trade A follows your plan and loses ₹200. Trade B breaks it and makes ₹300. How would you score the decisions if you hid the results?',
    'A ₹600 paper loss budget allows 200 units at a ₹3 gap or 100 at ₹6. This simplified example excludes fees, lot constraints and slippage.',
    'Seven wins of ₹100. Three losses of ₹300. A 70% win rate still left this practice account down ₹200 before fees.',
    'Two years at a hypothetical 10% compounded annually turns ₹10,000 into ₹12,100 before fees and tax. The second year adds ₹1,100.',
  ][i];
  const script = [topic[2],topic[3],topic[7],topic[11]].join(' ');
  const captions = [
    'INSTAGRAM CAROUSEL', topic[2], topic[3]+' Swipe to check your answer.\n\nTry the '+tool.toLowerCase()+' at paperpe.in'+path+'. Follow @paperpe.in for the next example.\n\n'+tags,
    'FACEBOOK', script + '\n\n' + url('facebook'),
    'TELEGRAM', script + '\n\n' + url('telegram'),
    'X', short + '\n' + url('x'),
    'LINKEDIN', topic[2] + '\n\n' + topic[3] + '\n\n' + topic[7] + '\n\n' + topic[11] + '\n\n' + url('linkedin'),
    'YOUTUBE SHORT OR REEL SCRIPT', script + ' Try the exercise on PaperPe.',
    'ALT TEXT', ...alt.map((text, idx) => (idx+1) + '. ' + text),
  ];
  const copy = {};
  let section;
  for (const line of captions) {
    if (/^[A-Z ]+$/.test(line)) {
      section = line;
      copy[section] = '';
    } else {
      copy[section] = (copy[section] + '\n\n' + line).trim();
    }
  }
  lessons.push({ folder: dir.split('/').pop(), name, copy });
  writeFileSync(dir+'/captions.txt',captions.join('\n\n')+'\n');
}
console.log('Rendered', files.length, 'slides');

const template = readFileSync('scripts/reach-template.html','utf8');
writeFileSync(out+'/Start.html',template.replace('__DATA__', () => JSON.stringify(lessons).replaceAll('<','\\u003c')));
const rows = ['Day,Topic,Channel,Format,URL,Check at,Reach,Non-follower reach,Saves,Shares,Profile visits,New followers,Tagged browsers,Notes'];
for (const [i,item] of lessons.entries()) {
  for (const channel of ['Instagram','YouTube','Facebook','Telegram','X','LinkedIn']) {
    for (const time of ['24 hours','7 days']) {
      rows.push([i+1,item.name,channel,channel==='YouTube'?'Short':channel==='Instagram'?'Carousel':'Post','',time,...Array(8).fill('')].join(','));
    }
  }
}
writeFileSync(out+'/Tracking.csv',rows.join('\r\n')+'\r\n');
