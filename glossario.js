// Palavras de oficina: português | inglês | espanhol. Serve para procurar em manuais
// noutra língua sem gastar tokens. Junta linhas à vontade.
// "*" no início = palavra de ação (pesa menos do que o nome da peça).
// "=" no início = sigla, tem de ser escrita igual.
// 4.º campo (opcional) = o que NÃO é a peça. 5.º campo (opcional) = nome vago, conta menos.
export const GLOSSARIO = `
pastilha de trav,pastilha|brake pad,friction pad,friction plate|pastilla
disco de trav|brake disc,brake rotor|disco de freno
pinca de trav,pinca|brake caliper,caliper|pinza
liquido de trav,liquido dos trav,oleo de trav,oleo dos trav|brake fluid|liquido de freno
travao de mao,travao de estacionamento|parking brake,epb|freno de estacionamiento
travao,travoes,travagem|brake,braking|freno
oleo do motor,oleo de motor|engine oil|aceite de motor,aceite del motor
oleo da caixa,oleo de caixa,oleo da transmiss|transmission oil,transmission fluid,gear oil|aceite de transmision
oleo|oil|aceite
filtro de oleo,filtro do oleo|oil filter|filtro de aceite
filtro de ar|air filter,air cleaner|filtro de aire
filtro do habitaculo,filtro de habitaculo,filtro de polen|cabin filter,air conditioning filter,pollen filter|filtro de habitaculo
filtro|filter|filtro
carter|oil pan,oil sump|carter
bujao|drain plug|tapon de drenaje
liquido de refriger,anticongelante,liquido de arrefec,agua do radiador|coolant,antifreeze|refrigerante
radiador|radiator|radiador
termostato|thermostat|termostato
bomba de agua,bomba da agua|water pump,coolant pump|bomba de agua
ventoinha,ventilador|cooling fan,fan|ventilador
bateria de alta tensao,bateria de alta,bateria de tracao,bateria hibrida,bateria hv|high voltage battery,power battery,traction battery|bateria de alta tension
alta tensao|high voltage|alta tension
bateria 12,bateria de 12,bateria auxiliar,bateria de baixa|12v battery,12 v battery,low voltage battery,auxiliary battery,storage battery,lead acid battery|bateria de 12|power battery,high voltage battery,traction battery,hv battery,hybrid battery,battery pack,battery management,battery cell,battery module,battery cooling,battery coolant,battery thermal,battery heater,key battery|battery
bateria|battery|bateria
desligar a alta,cortar a alta|high voltage disconnect,power off,high voltage power down|desconexion de alta
carregador|charger,obc,charging|cargador
carregamento|charging|carga
inversor|inverter|inversor
motor eletrico,motor de tracao|drive motor,traction motor,electric motor|motor electrico
motor de arranque|starter motor,starter|motor de arranque
alternador|alternator,generator|alternador
nao liga,nao pega,nao arranca|does not start,cannot start,no start,fails to start,not crank|no arranca
arranque com cabos,cabos de bateria,dar bateria|jump start,booster cable,jumper cable|arranque de emergencia
vela de ignic,velas|spark plug|bujia
bobine,bobina|ignition coil|bobina de encendido
motor|engine|motor
injetor,injector|injector|inyector
bomba de combust|fuel pump|bomba de combustible
combustivel,gasolina|fuel|combustible
deposito|fuel tank,tank|deposito
turbo|turbocharger|turbocompresor
escape|exhaust|escape
catalisador|catalytic converter,catalyst|catalizador
correia de distrib,corrente de distrib,distribuicao|timing belt,timing chain,timing|distribucion
correia|belt|correa
tensor|tensioner|tensor
cabeca do motor,culassa|cylinder head|culata
junta|gasket|junta
embraiagem|clutch|embrague
caixa de velocidade,transmissao,caixa automatica|transmission,gearbox,dht|transmision,caja de cambios
semieixo,transmissao de roda|drive shaft,half shaft|palier,semieje
amortecedor|shock absorber,strut|amortiguador
mola|spring|muelle
braco de suspens,triangulo|control arm,swing arm,lower arm|brazo de suspension
suspensao|suspension|suspension
rotula|ball joint|rotula
barra estabilizadora|stabilizer bar|barra estabilizadora
rolamento|bearing|rodamiento
cubo de roda,cubo da roda|wheel hub,hub|buje
direcao|steering|direccion
volante|steering wheel|volante
alinhamento|wheel alignment,toe,camber|alineacion
pneu|tyre,tire|neumatico
pressao|pressure|presion
parafusos de roda,parafusos das rodas,porca de roda|wheel bolt,wheel nut|tuerca de rueda
roda|wheel|rueda
farol,farois|headlamp,headlight|faro
farolim|tail lamp,rear lamp,combination lamp|luz trasera
lampada,luz|lamp,bulb,light|luz
para-choque,para choque,parachoque|bumper|parachoques
guarda-lama,guarda lama|fender|guardabarros,aleta
capo|hood,bonnet|capo
porta bagage,mala,bagageira|tailgate,luggage,trunk,back door|porton,maletero
forra da porta,forro da porta,painel da porta,painel porta,quartela|door inner protector,door protector,door trim,door inner panel,door lining,door guard,door panel|panel de la puerta,guarnecido de puerta
porta|door|puerta
fechadura|lock|cerradura
vidro,janela|window,glass|cristal,ventanilla
para-brisas,para brisas|windshield,windscreen|parabrisas
escova limpa,limpa para,limpa-para,limpa vidro,limpa brisas|wiper|limpiaparabrisas
teto de abrir,teto panoram|sliding roof,sunroof,panoramic|techo
espelho,retrovisor|mirror|espejo,retrovisor
banco|seat|asiento
cinto|seat belt|cinturon
airbag|airbag,srs|airbag
tablier,painel de instr|instrument panel,dashboard|tablero
forra da mala,forro da mala,forra do porta bagage,forra da bageira|back door inner protector,back door lower protector,back door protector,tailgate trim,back door trim|panel del porton
forra,forro,revestimento|inner protector,protector,trim panel,interior trim,trim,lining,guard plate|guarnecido,revestimiento
forra do teto,forro do teto,teto interior|headliner,roof lining,ceiling|techo interior
consola central,consola|center console,console,auxiliary fascia|consola
amortecedor da mala,amortecedores da mala,braco da mala|support rod,back door gas spring,balance bar|amortiguador del porton
amortecedor do capo,mola do capo|hood gas spring,gas spring|amortiguador del capo
altifalante,coluna de som,colunas,subwoofer|woofer,speaker,tweeter|altavoz
borracha da porta,vedante da porta|door weatherstrip,door frame weatherstrip,door weather bar|burlete de puerta
vedante,borracha|weatherstrip,seal|burlete,junta
plastico da porta,tela da porta|sealing board,waterproof film|lamina de puerta
dobradica|hinge|bisagra
limitador da porta|door check|limitador de puerta
fechadura da porta,trinco|door lock,latch|cerradura de puerta
botao da mala,interruptor da mala|back door switch,back door opener switch|interruptor del porton
elevador do vidro,elevador de vidro|window regulator,glass regulator,window lifter|elevalunas
puxador,macaneta|door handle,handle|manija,tirador
cava da roda,guarda lamas interior|fender liner,wheel house|guardabarros interior
resguardo do motor,protecao do motor|engine guard,lower guard,underbody|protector inferior
ar condicionado|air conditioning,air conditioner,a c|aire acondicionado
gas do ar|refrigerant,r134a,r1234yf|refrigerante
compressor|compressor|compresor
camara|camera|camara
radar|radar|radar
sensor de estacion|parking sensor,ultrasonic|sensor de aparcamiento
sensor|sensor|sensor
fusivel,fusiveis|fuse|fusible
rele|relay|rele
centralina,unidade de control|control unit,control module,ecu,domain control|unidad de control
ficha,conector|connector|conector
massa|ground,grounding|masa
esquema eletrico,esquema|wiring diagram,circuit diagram,schematic|esquema electrico
cablagem|wiring harness,harness|mazo de cables
chave|key|llave
codigo de erro,codigo de avaria,codigos|dtc,trouble code,fault code|codigo de averia
parafuso|bolt,screw|tornillo,perno
porca|nut|tuerca
nao carrega,carregamento,carregar|charging,charge,charger|carga
barulho,ruido,chia,range|abnormal noise,noise,abnormal sound|ruido
vibra,vibracao,treme,trepida|vibration,shake,jitter|vibracion
sobreaquece,aquece demais,temperatura alta|overheat,over temperature,high temperature|sobrecalentamiento
perde potencia,sem potencia,falta de forca,potencia limitada,modo de emergencia|insufficient power,power limit,limp,reduced power|falta de potencia
luz do motor,luz motor|malfunction indicator,engine fault,mil|testigo motor
descarrega,consumo parasita,bateria em baixo|battery drain,quiescent current,dark current,static current|descarga de bateria
ecra,display|display,screen,head unit|pantalla
quadro,painel de instrumento|instrument cluster,combination instrument|cuadro
comunicacao,rede can,can bus|communication,can bus,can network,lost communication|comunicacion
isolamento,fuga de corrente|insulation,electric leakage|aislamiento
buzina|horn|claxon
pisca,piscas|turn signal,hazard|intermitente
acelerador,pedal|accelerator pedal,pedal|acelerador
travagem regenerativa,regeneracao|regenerative braking,energy recovery|frenado regenerativo
bomba abs,abs,esp,controlo de estabilidade|abs,esp,esc|abs,esp
aquecimento,aquecedor|heater,ptc,heating|calefaccion
porta de carga,tomada de carga|charging port,charging socket,charging inlet|toma de carga
=bcm|bcm,body control module,body controller,body domain controller|bcm
=pcm|pcm,powertrain control module|pcm
=bms|bms,battery management system,battery management unit|bms
=vcu|vcu,vehicle control unit,vehicle controller|vcu
=hcu|hcu,hybrid control unit,hybrid controller|hcu
=pdcu|pdcu,power system domain control unit,power domain control unit|pdcu
=ecu|ecu,ecm,ems,engine control unit,engine control module|ecu
=ecm,ems|ecm,ems,ecu,engine control module,engine control unit|ecm
centralina do motor,unidade do motor,modulo do motor|engine control unit,engine control module,ecm,ems|centralita del motor
=tcu|tcu,transmission control unit,transmission control module|tcu
=mcu|mcu,motor control unit,motor controller|mcu
=obc|obc,on board charger,onboard charger|obc
=dcdc,dc dc|dcdc,dc dc|dcdc
=pdu|pdu,power distribution unit|pdu
=eps|eps,electric power steering|eps
=epb|epb,electronic parking brake,electric parking brake,electrical parking brake|epb
=acu|acu,airbag control unit,airbag control module,airbag controller|acu
=cgw,gateway|cgw,gateway|gateway
=tbox,t box|tbox,t box|tbox
=dcm|dcm,door control module|dcm
=plg,ptg|plg,ptg,power liftgate,power tailgate,electric tailgate|plg
=tpms|tpms,tire pressure monitoring,tyre pressure monitoring|tpms
=peps|peps,passive entry|peps
*binario,aperto,torque,apertar|tightening torque,torque,n m|par de apriete,par
*capacidade,quantos litros,quantidade,litros|capacity,filling|capacidad
*intervalo,revisao,manutencao|maintenance,service interval,interval|mantenimiento
*trocar,substituir,mudar,substituicao,troca|replacement,replace,removal|sustitucion,sustituir,desmontaje
*desmontar,tirar,remover,desmontagem,retirar|removal,remove,disassembl|desmontaje,desmontar
*montar,instalar,montagem,colocar|installation,install,assembl|montaje,instalacion
*sangrar,purgar,purga|bleeding,bleed,exhaust air|purga,purgar
*calibrar,calibracao|calibration,calibrat|calibracion
*diagnost,avaria,problema,falha|troubleshoot,diagnos,fault,malfunction|diagnostico,averia
*verificar,inspecionar,inspecao,medir|inspection,inspect,check,measure|inspeccion,comprobar
*frente,dianteir,frontal|front|delanter
*tras,traseir|rear|traser
*esquerd|left|izquierd
*direit|right|derech
`;
export const VAZIAS = new Set("interna interno interior externa externo exterior procura procurar encontra encontrar explica explicar instrucoes procedimento completo completa peca a o as os um uma uns umas de do da dos das no na nos nas em ao aos e ou que qual quais como onde quando quanto quantos quanta se para por com sem é e esta este isto isso ser fazer faz preciso quero saber tenho tem ha carro viatura me meu minha the of to in on for and how what is el la los las del en con cual donde omoda jaecoo passo passos ver mostra mostrar modulo modulos componente".split(" "));
