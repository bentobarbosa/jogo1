// Números do jogo: carros, cartas, missões e mapas. Mude aqui para deixar mais fácil ou mais difícil.
export const RARIDADES=[
 {n:'Comum',c:'#9aa4b2'},{n:'Incomum',c:'#37b24d'},{n:'Raro',c:'#1c7ed6'},{n:'Épico',c:'#9c36b5'},
 {n:'Mítico',c:'#e8367a'},{n:'Lendário',c:'#f08c00'},{n:'Ultra lendário',c:'#00b8c4'}];
// Cada classe muda um pouco os números da raridade
export const CLASSES={
 equi:{n:'Equilibrado',vm:1.03,ac:1.04,cv:1.03,ad:1.03,ma:1.15,vi:1.05},
 velo:{n:'Velocista',vm:1.1,ac:1.15,cv:1,ad:1.05,ma:1,vi:.86},
 tanque:{n:'Tanque',vm:.95,ac:.95,cv:.96,ad:1,ma:2,vi:1.4},
 mano:{n:'Manobrista',vm:1,ac:1.08,cv:1.13,ad:1.02,ma:1,vi:.95},
 moto:{n:'Moto',vm:1.05,ac:1.3,cv:1.24,ad:1.12,ma:.55,vi:.72}};
// r raridade (0 a 6), k classe. Vida, velocidade e controle sobem com a raridade.
const L=[
 {id:'besouro',n:'Besouro',r:0,k:'equi',p:'O primeiro a gente nunca esquece'},
 {id:'mini',n:'Pulguinha',r:0,k:'mano',p:'Pequeno, passa em qualquer beco'},
 {id:'perua',n:'Perua da Praia',r:0,k:'tanque',p:'Aguenta muita batida'},
 {id:'popular',n:'Mil Popular',r:0,k:'equi',p:'Simples e valente'},
 {id:'lambreta',n:'Lambreta',r:0,k:'moto',p:'Vira num piscar de olhos'},
 {id:'motoboy',n:'Motoboy',r:0,k:'moto',p:'Moedas valem 10% mais',moeda:1.1},
 {id:'golfe',n:'Carrinho de Golfe',r:0,k:'mano',p:'Não perde velocidade na grama',terra:1},
 {id:'kart',n:'Kart de Bairro',r:0,k:'velo',p:'Baixinho e ligeiro'},
 {id:'padaria',n:'Pão Quente',r:0,k:'tanque',p:'Bate 15% mais forte',forca:1.15},
 {id:'taxi',n:'Táxi 24 Horas',r:1,k:'equi',p:'Moedas valem 20% mais',moeda:1.2},
 {id:'buggy',n:'Buggy Maluco',r:1,k:'mano',p:'Pula mais alto nas rampas',pulo:1.4},
 {id:'picape',n:'Picape do Zé',r:1,k:'tanque',p:'Bate 30% mais forte',forca:1.3},
 {id:'trilha',n:'Moto de Trilha',r:1,k:'moto',p:'Pula mais alto e não liga para a grama',pulo:1.3,terra:1},
 {id:'tuktuk',n:'Tuk-tuk',r:1,k:'mano',p:'Três rodas, zero juízo'},
 {id:'executivo',n:'Executivo',r:1,k:'velo',p:'Turbo dura 20% mais',turbo:1.2},
 {id:'jipao',n:'Jipão',r:1,k:'equi',p:'Não perde velocidade fora da rua',terra:1},
 {id:'escolar',n:'Ônibus Escolar',r:1,k:'tanque',p:'Grande, amarelo e teimoso'},
 {id:'trator',n:'Trator Turbinado',r:1,k:'tanque',p:'Anda bem em qualquer chão',terra:1},
 {id:'esporte',n:'Navalha',r:2,k:'velo',p:'Turbo dura 50% mais',turbo:1.5},
 {id:'v8',n:'Trovão V8',r:2,k:'mano',p:'Derrapar vale pontos em dobro',derrapa:2},
 {id:'sorvete',n:'Carro do Sorvete',r:2,k:'tanque',p:'Solta sorvete e a polícia escorrega',oleo:7},
 {id:'estradeira',n:'Estradeira',r:2,k:'moto',p:'Turbo dura 40% mais',turbo:1.4},
 {id:'quadri',n:'Quadriciclo',r:2,k:'mano',p:'Pulos altos em qualquer terreno',pulo:1.4,terra:1},
 {id:'conversivel',n:'Brisa Conversível',r:2,k:'equi',p:'Moedas valem 25% mais',moeda:1.25},
 {id:'guincho',n:'Guincho',r:2,k:'tanque',p:'Bate 40% mais forte',forca:1.4},
 {id:'lixeiro',n:'Caminhão do Lixo',r:2,k:'tanque',p:'Deixa sujeira escorregadia para trás',oleo:8},
 {id:'rali',n:'Rali Barro Bravo',r:3,k:'mano',p:'Não perde velocidade fora da rua',terra:1},
 {id:'formula',n:'Fórmula Fuga',r:3,k:'velo',p:'Turbo dura 80% mais',turbo:1.8},
 {id:'ambulancia',n:'Ambulância',r:3,k:'tanque',p:'Se conserta sozinha, devagar',regen:1.5},
 {id:'ninja',n:'Moto Ninja',r:3,k:'moto',p:'A polícia demora mais para cercar',some:1},
 {id:'hotrod',n:'Chama Quente',r:3,k:'velo',p:'Deixa fogo no chão quando usa turbo',fogo:1},
 {id:'bombeiro',n:'Bombeiro',r:3,k:'tanque',p:'Joga água e a polícia escorrega',oleo:5},
 {id:'limusine',n:'Limusine',r:3,k:'equi',p:'Moedas valem 40% mais',moeda:1.4},
 {id:'burger',n:'Hamburgão',r:3,k:'mano',p:'Puxa moedas de perto',ima:4},
 {id:'cronos',n:'Cronos',r:4,k:'velo',p:'Volta no tempo quando explode, 1 vez',vidas:1},
 {id:'relampago',n:'Curto-circuito',r:4,k:'equi',p:'Dá choque na viatura mais perto',choque:7},
 {id:'monstro',n:'Pé Grande',r:4,k:'tanque',p:'Passa por cima das viaturas',forca:2},
 {id:'neon',n:'Moto Neon',r:4,k:'moto',p:'Turbo dura o dobro',turbo:2},
 {id:'titan',n:'Caminhão Titã',r:4,k:'tanque',p:'Bate com o dobro da força',forca:2},
 {id:'touro',n:'Touro Bravo',r:4,k:'mano',p:'Bate 60% mais forte',forca:1.6},
 {id:'fantasma',n:'Fantasma',r:5,k:'mano',p:'A polícia demora mais para cercar você',some:1},
 {id:'dragao',n:'Dragão',r:5,k:'velo',p:'Deixa um rastro de fogo no turbo',fogo:1,turbo:1.6},
 {id:'blindado',n:'Carro-forte',r:5,k:'tanque',p:'Moedas valem 60% mais',moeda:1.6}, 
 {id:'fenix',n:'Moto Fênix',r:5,k:'moto',p:'Renasce 1 vez e deixa fogo no turbo',vidas:1,fogo:1},
 {id:'douradao',n:'Tanque Dourado',r:5,k:'tanque',p:'Solta foguetes sozinho',missil:9,forca:1.6},
 {id:'tubarao',n:'Tubarão',r:6,k:'tanque',p:'Anda na água, mais rápido que na rua',agua:1},
 {id:'falcao',n:'Falcão',r:6,k:'velo',p:'Voa por 5 segundos, por cima dos prédios',voa:5},
 {id:'disco',n:'Disco Voador',r:6,k:'mano',p:'Anda na água, voa 7 segundos e puxa moedas',agua:1,voa:7,ima:6},
 {id:'tufao',n:'Tufão Anfíbio',r:6,k:'equi',p:'Desliza na água e na rua, puxa moedas',agua:1,ima:5},
 {id:'libelula',n:'Moto Libélula',r:6,k:'moto',p:'Moto que voa por 6 segundos',voa:6}];
export const CARROS=L.map(c=>{const t=c.r,k=CLASSES[c.k];return{vm:(24.5+t*1.75)*k.vm,ac:(17+t*2.2)*k.ac,cv:(2.75+t*.13)*k.cv,ad:(4+t*.28)*k.ad,ma:(1+t*.14)*k.ma,vi:Math.round((95+t*27)*k.vi),...c}});
export const MAPAS=[
 {id:'neve',n:'Serra Gelada',coroas:0,mult:1,d:'Vila com neve, luzes e muitas casas'},
 {id:'cidade',n:'Baía do Sol',coroas:0,mult:1.1,d:'Prédios, praia, rio e muitos atalhos'},
 {id:'deserto',n:'Poeira Vermelha',coroas:4,mult:1.3,d:'Pedras, rampas e pista escorregadia'},
 {id:'noite',n:'Porto Neon',coroas:10,mult:1.7,d:'De noite, cheio de contêineres'},
 {id:'lua',n:'Base Lunar',coroas:18,mult:2.2,d:'Pouca gravidade, pulos enormes'},
];
// Sorteio da garagem: preço em moedas do jogo e chance de cada raridade (soma 100)
export const PRECO=1000,CHANCES=[40,26,16,10,5,2.2,.8],GARANTE=15;
// Peças compradas para cada carro, até o nível 10
export const MELHORIAS=[
 {id:'motor',n:'Motor',d:'+3% de velocidade',i:'raio'},{id:'direcao',n:'Direção',d:'+4% de curva: vira mais rápido',i:'pneu'},
 {id:'lata',n:'Lataria',d:'+8% de vida do carro',i:'escudo'},{id:'turbo',n:'Turbo',d:'+10% de duração do turbo',i:'fogo'}];
export const NIVEL_MAX=10,ESTRELAS_MAX=5;
export const custoMel=(n,r)=>Math.round(150*(1+r*.55)*1.42**n/10)*10;
// Cartas da oficina. r: 1 comum, 2 rara, 3 épica. max: quantas vezes pode pegar.
export const CARTAS=[
 {id:'motor',n:'Motor envenenado',d:'+10% de velocidade',i:'raio',r:1,max:4},
 {id:'pneu',n:'Pneu macio',d:'+14% de curva',i:'pneu',r:1,max:3},
 {id:'lata',n:'Chapa grossa',d:'+35 de vida, já cheia',i:'escudo',r:1,max:5},
 {id:'aco',n:'Para-choque de aço',d:'Suas batidas machucam 50% mais',i:'soco',r:1,max:4},
 {id:'ima',n:'Ímã',d:'Puxa moedas de longe',i:'ima',r:1,max:3},
 {id:'dobro',n:'Mala cheia',d:'+40% de moedas',i:'moeda',r:1,max:4},
 {id:'caixas',n:'Faro bom',d:'Caixas de poder aparecem mais',i:'caixa',r:1,max:3},
 {id:'oleo',n:'Rastro de óleo',d:'Solta óleo sozinho, a polícia roda',i:'gota',r:2,max:3},
 {id:'choque',n:'Choque',d:'Um raio acerta a viatura mais perto',i:'raio',r:2,max:4},
 {id:'regen',n:'Mecânico a bordo',d:'Conserta o carro aos poucos',i:'chave',r:2,max:3},
 {id:'nitro',n:'Derrapada turbo',d:'Derrapar enche um turbo de graça',i:'fogo',r:2,max:2},
 {id:'butim',n:'Butim',d:'Viatura destruída solta 6 moedas',i:'moeda',r:2,max:3},
 {id:'bomba',n:'Reação em cadeia',d:'Viatura que explode fere as outras',i:'bomba',r:2,max:3},
 {id:'seguro',n:'Seguro',d:'Se pegarem você, guarda 90% das moedas',i:'escudo',r:2,max:1},
 {id:'missil',n:'Lança-foguete',d:'Um foguete teleguiado a cada 9 s',i:'bomba',r:3,max:3},
 {id:'vida',n:'Segunda chance',d:'Volta com meia vida quando explodir',i:'mais',r:3,max:2},
 {id:'fantasma',n:'Bico de aríete',d:'Bater de frente não machuca você',i:'soco',r:3,max:1},
];
export const PODERES={
 pneu:{n:'Pneu novo e conserto!',nome:'pneu novo',i:'pneu'},ima:{n:'Super ímã!',nome:'ímã',i:'ima'},soco:{n:'Força total!',nome:'soco',i:'soco'},mola:{n:'Pulo!',nome:'mola',i:'mola'},
 turbo:{n:'Turbo!',i:'fogo'},escudo:{n:'Escudo!',i:'escudo'},pulso:{n:'Pulso elétrico!',i:'raio'},foguetes:{n:'Foguetes!',i:'bomba'},chuva:{n:'Chuva de moedas!',i:'moeda'}};
// Missões: {q} vira a quantidade. uma: precisa ser numa fuga só.
export const MISSOES=[
 {k:'tempo',t:'Fuja por {q} segundos numa fuga só',b:45,p:15,uma:1},{k:'destr',t:'Destrua {q} viaturas',b:5,p:4},
 {k:'moedas',t:'Pegue {q} moedas',b:60,p:45},{k:'quebra',t:'Quebre {q} coisas na rua',b:25,p:18},
 {k:'ar',t:'Dê {q} pulos com o carro',b:3,p:2},{k:'triz',t:'Passe raspando em {q} carros',b:6,p:5},
 {k:'ofic',t:'Chegue a {q} oficinas',b:2,p:1},{k:'derr',t:'Derrape por {q} segundos',b:15,p:10},
 {k:'caixa',t:'Pegue {q} caixas de poder',b:4,p:3},{k:'pontos',t:'Faça {q} pontos numa fuga só',b:120,p:40,uma:1},{k:'assalto',t:'Complete {q} assaltos',b:1,p:.5},
 {k:'estr',t:'Chegue a {q} estrelas de procurado',b:3,p:.34,uma:1,teto:6}];
export function novaMissao(n,usadas){const l=MISSOES.filter(m=>!usadas.includes(m.k)&&!(m.k=='estr'&&n>9)),m=n<3?MISSOES[[0,3,1][n]]:l[Math.floor(Math.random()*l.length)];
  let q=Math.round(m.b+m.p*Math.min(n,40)*.6);if(m.teto)q=Math.min(m.teto,q);if(q>200)q=Math.round(q/50)*50;return{k:m.k,q,f:0,uma:m.uma||0,premio:60+Math.min(n,60)*22}}
export const textoMissao=m=>MISSOES.find(x=>x.k==m.k).t.replace('{q}',m.q.toLocaleString('pt-BR'));
