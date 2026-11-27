import json,pathlib,random,re,collections
p=pathlib.Path('/mnt/data/v30-work/questions.js')
s=p.read_text(); d=json.loads(s[s.index('['):s.rindex(']')+1]); by={q['id']:q for q in d}
upgraded={
'v24_ast_044','v24_ast_045','v24_ast_046','v24_ast_049','v24_ast_050','v24_ast_060','v24_ast_063','v24_ast_064',
'v24_cin_066','v24_cin_068','v24_cin_071','v24_cin_073','v24_cin_074','v24_cin_077','v24_cin_079','v24_cin_080',
'v24_mit_041','v24_mit_042','v24_mit_043','v24_mit_044','v24_mit_045','v24_mit_046','v24_mit_048','v24_mit_053',
'v24_fil_051','v24_fil_052','v24_fil_053','v24_fil_054','v24_fil_056','v24_fil_057','v24_fil_063','v24_fil_064',
'v24_med_041','v24_med_043','v24_med_048','v24_med_049','v24_med_050','v24_med_051','v24_med_053','v24_med_055','v24_med_057','v24_med_058',
'v24_ast_001','v24_ast_002','v24_ast_003','v24_ast_004','v24_ast_006',
'v24_cin_006','v24_cin_007','v24_cin_009','v24_cin_015','v24_cin_019',
'v24_mit_001','v24_mit_002','v24_mit_003','v24_mit_004','v24_mit_005',
'v24_fil_001','v24_fil_002','v24_fil_003','v24_fil_004','v24_fil_005',
'v24_med_001','v24_med_002','v24_med_003','v24_med_004','v24_med_005'}

# Explicit distractor families; these are same-kind alternatives, not unrelated terms.
extra={
'Astronomia':{
 'planeta':['Mercúrio','Vênus','Terra','Marte','Júpiter','Saturno','Urano','Netuno'],
 'estrela':['Sírius','Polaris','Betelgeuse','Proxima Centauri','Vega','Rigel','Altair'],
 'lua':['Ganimedes','Titã','Europa','Fobos','Deimos','Calisto','Io'],
 'galaxia':['Via Láctea','Andrômeda','Galáxia do Triângulo','Grande Nuvem de Magalhães'],
 'unidade':['Parsec','Unidade astronômica','Ano-luz','Quilômetro','Unidade de parsec'],
 'telescopio':['Hubble','James Webb','Chandra','Spitzer','Kepler'],
 'conceito':['Efeito Doppler','Lente gravitacional','Desvio para o vermelho','Radiação cósmica de fundo','Matéria escura','Energia escura'],
 'objeto':['Anã branca','Estrela de nêutrons','Pulsar','Supernova','Quasar','Buraco negro'],
 'eclipse':['Eclipse lunar','Eclipse solar','Eclipse anular','Eclipse parcial'],
 'processo':['Fusão nuclear','Fissão nuclear','Acreção','Convecção','Radiação térmica'],
 'regiao':['Cinturão de Kuiper','Nuvem de Oort','Cinturão principal de asteroides','Heliosfera'],
 'pessoa':['Yuri Gagarin','Valentina Tereshkova','Neil Armstrong','Buzz Aldrin','Alexei Leonov'],
 'fenomeno':['Equinócio','Solstício','Trânsito','Ocultação','Precessão']},
'Cinema, Séries e Cultura Pop':{
 'filme':['Cidadão Kane','Parasita','Pulp Fiction','O Poderoso Chefão','A Origem','Blade Runner','Os Sete Samurais','Whiplash','O Mágico de Oz'],
 'serie':['Breaking Bad','The Wire','Succession','Mad Men','Westworld','The Sopranos','Stranger Things','Fleabag','Lost'],
 'ator':['Tom Hanks','Jodie Foster','Marlon Brando','Natalie Portman','Keanu Reeves','Emma Stone','Cillian Murphy','Rutger Hauer'],
 'pessoa_criativa':['Orson Welles','Peter Jackson','Quentin Tarantino','Stanley Kubrick','Greta Gerwig','Hayao Miyazaki','Akira Kurosawa','Ridley Scott'],
 'personagem':['Neo','Grogu','Aragorn','Hermione Granger','Jack Sparrow','Shrek','Batman','Master Chief','Mario'],
 'estudio':['Pixar','DreamWorks Animation','Studio Ghibli','Walt Disney Animation Studios','Sony Pictures'],
 'franquia':['Star Wars','Harry Potter','Matrix','Duna','The Legend of Zelda','Halo','One Piece','Dragon Ball']},
'Mitologia e Civilizações Antigas':{
 'divindade':['Zeus','Poseidon','Atena','Hades','Ares','Afrodite','Odin','Thor','Anúbis','Ísis','Rá','Hórus'],
 'figura':['Perseu','Teseu','Héracles','Aquiles','Gilgamesh','Aníbal','Mansa Musa','Qin Shi Huang'],
 'povo':['Sumérios','Assírios','Egípcios','Incas','Maias','Astecas','Minoicos','Micênicos','Fenícios','Persas','Elamitas'],
 'cidade':['Babilônia','Nínive','Uruk','Tenochtitlán','Cnossos','Micenas','Constantinopla','Cartago','Tiro','Mohenjo-Daro'],
 'governante':['Hamurábi','Quéops','Akhenaton','Nabucodonosor II','Ciro, o Grande','Xerxes I','Justiniano','Constantino'],
 'obra':['Ilíada','Odisseia','Epopeia de Gilgamesh','Tao Te Ching','Mahabharata','Bhagavad Gita'],
 'criatura':['Minotauro','Medusa','Fenrir','Hidra de Lerna','Quimera','Cérbero'],
 'batalha':['Salamina','Maratona','Termópilas','Plateia','Gaugamela','Hidaspes'],
 'artefato':['Pedra de Roseta','Código de Hamurábi',' sarissa','Disco de Festo','Tabuletas cuneiformes']},
'Filosofia e Pensamento':{
 'filosofo':['Platão','Aristóteles','Sócrates','Epicuro','Sêneca','Epicteto','Immanuel Kant','Friedrich Nietzsche','Jean-Paul Sartre','Michel Foucault','John Rawls','Jürgen Habermas'],
 'ramo':['Metafísica','Epistemologia','Lógica','Ética','Estética','Ontologia'],
 'escola':['Estoicismo','Epicurismo','Ceticismo','Platonismo','Aristotelismo','Advaita Vedanta','Madhyamaka'],
 'falacia':['Ad hominem','Falsa causa','Espantalho','Falso dilema','Apelo à autoridade','Generalização apressada'],
 'paradoxo':['Paradoxo do mentiroso','Navio de Teseu','Paradoxo de Zenão','Paradoxo de Russell'],
 'conceito':['Consequencialismo','Deontologia','Ética das virtudes','Utilitarismo','Imperativo categórico','Princípio da diferença'],
 'obra':['A República','Leviatã','O Príncipe','Crítica da Razão Pura','Ser e Tempo','O Capital','Uma Teoria da Justiça']},
'Medicina e Corpo Humano':{
 'orgao':['Coração','Fígado','Pâncreas','Rim','Baço','Estômago','Pulmão','Pele','Vesícula biliar'],
 'brain':['Cerebelo','Corpo caloso','Tálamo','Hipocampo','Tronco encefálico','Córtex cerebral'],
 'anatomia':['Tendão','Ligamento','Cartilagem','Fêmur','Crânio','Diafragma','Epiglote','Cristalino','Íris'],
 'celula':['Hemácia','Plaqueta','Neutrófilo','Linfócito B','Linfócito T','Plasmócito','Neurônio','Eosinófilo'],
 'hormonio':['Insulina','Glucagon','Melatonina','Adrenalina','Cortisol','Eritropoietina','Tiroxina'],
 'exame':['Eletrocardiograma','Eletroencefalograma','Ressonância magnética','Tomografia computadorizada','Ultrassonografia','Eletromiografia'],
 'patogeno':['HIV','Plasmodium','Mycobacterium tuberculosis','Streptococcus pyogenes','Escherichia coli','Influenza A'],
 'molecula':['DNA','RNA','Albumina','Mioglobina','Miosina','Actina','Histamina','Dopamina','Beta-amiloide'],
 'estrutura':['Alvéolos','Vilosidades','Glomérulo','Néfron','Cóclea','Tímpano','Canais semicirculares','Ureter','Bexiga'],
 'sistema':['Sistema nervoso','Sistema endócrino','Sistema circulatório','Sistema linfático','Sistema respiratório','Sistema digestório'],
 'processo':['Mitose','Meiose','Fagocitose','Coagulação','Difusão','Osmose'],
 'vitamina':['Vitamina A','Vitamina B12','Vitamina C','Vitamina D','Vitamina K'],
 'tecido':['Músculo liso','Músculo cardíaco','Músculo esquelético','Tecido epitelial','Tecido conjuntivo']}}

def fam(q):
 t=q['q'].lower(); c=q['category']
 if c=='Astronomia':
  if 'planeta' in t: return 'planeta'
  if 'estrela' in t: return 'estrela'
  if 'telescópio' in t: return 'telescopio'
  if 'lua' in t or 'satélite natural' in t: return 'lua'
  if 'galáxia' in t: return 'galaxia'
  if 'ano-luz' in t or 'parsec' in t or 'unidade astronômica' in t: return 'unidade'
  if 'eclipse' in t: return 'eclipse'
  if 'astronauta' in t or 'ser humano a viajar' in t or 'quem foi' in t: return 'pessoa'
  if 'fusão' in t or 'energia do sol' in t: return 'processo'
  if 'cinturão' in t or 'nuvem de oort' in t: return 'regiao'
  if 'buraco negro' in t or 'supernova' in t or 'pulsar' in t or 'quasar' in t or 'anã branca' in t or 'estrela de nêutrons' in t: return 'objeto'
  if 'equinócio' in t or 'solstício' in t or 'dia e noite' in t: return 'fenomeno'
  if 'efeito doppler' in t or 'lente gravitacional' in t or 'matéria escura' in t or 'energia escura' in t or 'radiação cósmica' in t: return 'conceito'
 elif c=='Cinema, Séries e Cultura Pop':
  if any(x in t for x in ['ator','atriz','interpretou','interpreta','protagoniza']): return 'ator'
  if any(x in t for x in ['dirigiu','cineasta','diretor','compôs','quem criou','quem escreveu']): return 'pessoa_criativa'
  if 'série' in t or 'anime' in t: return 'serie'
  if 'filme' in t or 'longa' in t or 'musical' in t: return 'filme'
  if 'estúdio' in t or 'empresa' in t: return 'estudio'
  if 'personagem' in t or 'ogro' in t or 'herói' in t or 'mascote' in t or 'franquia' in t or 'jogo' in t: return 'personagem'
 elif c=='Mitologia e Civilizações Antigas':
  if 'deus' in t or 'deusa' in t: return 'divindade'
  if 'herói' in t or 'quem matou' in t or 'mãe de aquiles' in t or 'rei lendário' in t: return 'figura'
  if 'cidade' in t or 'capital' in t: return 'cidade'
  if 'faraó' in t or 'imperador' in t or 'rei persa' in t or 'rei ' in t: return 'governante'
  if 'civilização' in t or 'povo' in t or 'império' in t or 'dinastia' in t or 'reino' in t: return 'povo'
  if 'batalha' in t or 'guerra' in t: return 'batalha'
  if 'obra' in t or 'texto' in t or 'epopeia' in t or 'escrita' in t or 'escreveu' in t: return 'obra'
  if 'criatura' in t or 'minotauro' in t or 'lobo monstruoso' in t: return 'criatura'
  if 'pedra' in t or 'código' in t or 'artefato' in t: return 'artefato'
 elif c=='Filosofia e Pensamento':
  if 'ramo' in t: return 'ramo'
  if 'falácia' in t: return 'falacia'
  if 'paradoxo' in t: return 'paradoxo'
  if 'escola' in t or 'tradição' in t: return 'escola'
  if 'quem escreveu' in t or 'qual filósofo' in t or 'qual pensador' in t or 'quem formulou' in t or 'quem desenvolveu' in t or 'quem fundou' in t or 'quem cunhou' in t: return 'filosofo'
  if 'teoria' in t or 'princípio' in t or 'ética' in t or 'argumento' in t or 'inferência' in t or 'dilema' in t: return 'conceito'
  if 'obra' in t or 'livro' in t: return 'obra'
 elif c=='Medicina e Corpo Humano':
  if 'hormônio' in t or 'glândula' in t: return 'hormonio'
  if 'célula' in t or 'linfócito' in t or 'glóbulo branco' in t or 'hemácia' in t: return 'celula'
  if 'exame' in t or 'eletro' in t or 'método de imagem' in t: return 'exame'
  if 'bactéria' in t or 'vírus' in t or 'protozoário' in t: return 'patogeno'
  if 'proteína' in t or 'molécula' in t or 'vitamina' in t or 'mineral' in t: return 'molecula'
  if 'osso' in t or 'articulação' in t or 'músculo' in t or 'tecido' in t: return 'anatomia'
  if 'unidade funcional' in t or 'estrutura' in t or 'nervo' in t or 'membrana' in t or 'parte do olho' in t or 'parte do intestino' in t: return 'estrutura'
  if 'encéfalo' in t or 'hemisférios cerebrais' in t or ('cérebro' in t and 'osso' not in t): return 'brain'
  if 'sistema corporal' in t or 'qual sistema' in t: return 'sistema'
  if 'processo celular' in t or 'divisão celular' in t: return 'processo'
  if 'órgão' in t or 'rim' in t or 'fígado' in t or 'coração' in t: return 'orgao'
 return None

random.seed(25027)
for c in extra:
 rows=[q for q in d if q['category']==c and q['id'] not in upgraded]
 pools=collections.defaultdict(list)
 for q in rows:
  f=fam(q)
  if f: pools[f].append(q['a'][q['correct']])
 for q in rows:
  f=fam(q)
  if not f: continue
  candidates=list(dict.fromkeys(pools.get(f,[])+extra[c].get(f,[])))
  correct=q['a'][q['correct']]
  candidates=[x for x in candidates if x!=correct]
  if len(candidates)<3: continue
  # Prefer length-similar candidates; for short answer words use broad but not extreme limits.
  eligible=[x for x in candidates if abs(len(x)-len(correct))<=max(14,int(len(correct)*0.7))]
  if len(eligible)<3: eligible=candidates
  eligible.sort(key=lambda x:abs(len(x)-len(correct)))
  chosen=[]
  for x in eligible:
   if x not in chosen: chosen.append(x)
   if len(chosen)==3: break
  if len(chosen)==3:
   opts=[correct]+chosen
   random.shuffle(opts); q['a']=opts; q['correct']=opts.index(correct)

# Manually balance the length and plausibility of options on upgraded, longer stems.
manual={
'v24_ast_045':['A zona habitável depende apenas da distância orbital, sem considerar o efeito estufa atmosférico.','A zona depende apenas da distância; atmosfera, pressão e composição também controlam a temperatura','A existência de água líquida exige um campo magnético com intensidade semelhante à terrestre.','A composição do núcleo, sozinha, define se a superfície permanece acima do ponto de congelamento.'],
'v24_ast_049':['Velocidades orbitais e lentes gravitacionais incompatíveis com a matéria visível','A emissão térmica e o brilho das estrelas mostram menos massa do que a observada em laboratório.','A ausência de linhas espectrais de hidrogênio indica que toda a matéria do aglomerado é escura.','A rotação dos planetas do aglomerado apresenta desvios causados por campos magnéticos intensos.'],
'v24_ast_050':['A relação distância–desvio para o vermelho de supernovas do tipo Ia','A medição da radiação cósmica de fundo em regiões com baixa densidade estelar.','A contagem de crateras lunares comparada à idade estimada do Sistema Solar.','A variação anual da luminosidade solar medida por satélites meteorológicos.'],
'v24_cin_007':['Foi o primeiro longa animado a utilizar animação tridimensional gerada integralmente por computador.','Consolidou comercialmente o longa-metragem de animação narrativa em escala industrial','Foi o primeiro longa animado a utilizar captura digital de movimento dos atores.','Foi o primeiro filme de animação produzido por um estúdio independente japonês.'],
'v24_cin_074':['Conceder habilidades extraordinárias, geralmente acompanhadas da incapacidade de nadar','Permitir que qualquer usuário controle automaticamente os três tipos de Haki.','Garantir imortalidade permanente a quem encontra uma fruta lendária.','Escolher por votação o capitão de cada tripulação que navega pela Grand Line.'],
'v24_cin_015':['Estabeleceu a continuidade compartilhada e a cena pós-créditos que prepara Os Vingadores','Foi o primeiro filme da Marvel produzido em qualquer formato audiovisual.','Foi lançado depois de Os Vingadores e funcionou como prelúdio da equipe.','Apresentou pela primeira vez o personagem Capitão América no cinema.'],
'v24_cin_073':['Patrick costuma agir por impulsos simples, enquanto Lula Molusco se mostra cínico e irritadiço','Patrick é o gerente do Siri Cascudo, enquanto Lula Molusco trabalha como seu cozinheiro.','Patrick é apresentado como inventor metódico, enquanto Lula Molusco é atleta profissional.','Patrick narra os episódios como documentário, enquanto Lula Molusco conduz as aventuras.'],
'v24_fil_063':['A maximização do saldo geral de bem-estar pode justificar sacrificar interesses de uma minoria','A teoria proíbe comparar consequências e resultados de ações distintas.','A teoria afirma que todas as ações produzem exatamente a mesma quantidade de prazer.','A teoria considera apenas intenções individuais e ignora os efeitos das escolhas.'],
'v24_fil_054':['A ética normativa avalia o que devemos fazer; a metaética examina o significado e o estatuto dos juízos morais','A ética normativa descreve costumes sociais; a metaética mede emoções individuais em situações cotidianas.','A ética normativa trata da estética; a metaética estuda exclusivamente a lógica matemática.','A ética normativa estuda leis civis; a metaética investiga somente instituições religiosas.'],
'v24_fil_053':['Não existir situação em que as premissas sejam verdadeiras e a conclusão falsa','A validade exige que a conclusão seja mais provável do que cada uma das premissas.','A validade depende de as premissas serem aceitas pela maioria dos especialistas.','A validade exige que ao menos uma premissa tenha sido confirmada por experimento científico.'],
'v24_med_058':['Diferenças de potencial elétrico associadas à atividade neuronal sincronizada','O exame mede diretamente a pressão intracraniana em tempo real durante o sono.','O procedimento quantifica a concentração de neurotransmissores presentes no líquor.','O exame registra o fluxo sanguíneo das artérias cerebrais por meio de ondas sonoras.'],
'v24_med_005':['Conjugação da bilirrubina com ácido glicurônico para facilitar sua excreção na bile','O fígado converte a bilirrubina novamente em hemoglobina dentro dos hepatócitos.','O fígado filtra a bilirrubina nos alvéolos antes de enviá-la aos rins.','O fígado armazena permanentemente a bilirrubina na vesícula biliar para uso posterior.'],
'v24_med_055':['Filtrar o sangue e favorecer respostas de anticorpos contra antígenos circulantes','O baço filtra a linfa que retorna dos membros inferiores para a circulação venosa.','O baço produz bile para neutralizar bactérias presentes no intestino delgado.','O baço realiza a maturação de linfócitos T no córtex do timo.'],
'v24_med_050':['Placas extracelulares de beta-amiloide e emaranhados intracelulares de tau','Depósitos de hemoglobina e placas de mielina nos neurônios motores periféricos.','Acúmulo de insulina e destruição de cartilagem nas articulações do crânio.','Formação de cálculos biliares e degeneração de tendões em regiões cerebrais.'],
'v24_med_004':['Adesão plaquetária ao local lesado, mediada pelo fator de von Willebrand','Degradação imediata do coágulo pela plasmina, antes da ativação das plaquetas circulantes.','Conversão direta de fibrinogênio em fibrina por hemácias que atravessam o endotélio.','Produção de anticorpos pelas plaquetas ativadas para neutralizar agentes infecciosos.'],
'v24_med_002':['Epitélio alveolar e endotélio capilar muito delgados, com grande área de contato','Uma camada de cartilagem rígida que mantém os alvéolos permanentemente abertos.','Uma camada muscular espessa que bombeia oxigênio diretamente para o sangue.','Uma produção abundante de muco que dissolve o dióxido de carbono antes da difusão.']}
for qid,opts in manual.items():
 q=by[qid]; correct=q['a'][q['correct']]; assert correct in opts, qid
 random.shuffle(opts); q['a']=opts; q['correct']=opts.index(correct)

assert len(d)==1440
for q in d:
 assert len(q['a'])==4 and len(set(q['a']))==4 and 0<=q['correct']<4,q['id']
p.write_text('// Show do Jorjão V25 — banco revisado: 18 categorias, 1.440 perguntas.\nwindow.QUIZ_QUESTIONS = '+json.dumps(d,ensure_ascii=False,indent=2)+';\n')
print('balanced categories',len(extra),'manual option sets',len(manual))
