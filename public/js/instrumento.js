/* Liderómetro VIDA · Instrumento v1.0 (piloto) · CUVICO
   Cada afirmación tiene dos versiones: f = con cargo formal, n = sin cargo formal.
   inv: true = puntúa invertido (describe una situación de tensión que resta). */
(function () {
  const CUADRANTES = {
    V: { nombre: "Visualizar para Conectar", corto: "Visualizar", color: "#08509F", claro: "#E6EEF8" },
    I: { nombre: "Inspirar e Integrar", corto: "Inspirar", color: "#1A8C8C", claro: "#E3F3F3" },
    D: { nombre: "Desarrollar Hábitos", corto: "Desarrollar", color: "#F2A007", claro: "#FDF3DC" },
    A: { nombre: "Actuar para Crecer", corto: "Actuar", color: "#FE6106", claro: "#FFEDE1" },
  };

  const SUBEJES = [
    { id: "V1", q: "V", corto: "Propósito", oficial: "Conectar con el propósito", desc: "Dar sentido al trabajo y conectarlo con para qué lo hacemos." },
    { id: "V2", q: "V", corto: "Fortalezas", oficial: "Reconocer fortalezas", desc: "Ver, nombrar y hacer crecer lo que cada persona hace mejor." },
    { id: "V3", q: "V", corto: "Conexión", oficial: "Conectar con el otro", desc: "Crear interacciones que abran en lugar de poner a la defensiva." },
    { id: "I1", q: "I", corto: "Nosotros", oficial: "Consolidar el nosotros", desc: "Cuidar las relaciones dentro del equipo y con otras áreas." },
    { id: "I2", q: "I", corto: "Complementar", oficial: "Complementar fortalezas", desc: "Sumar talentos distintos: en qué cuento contigo y en qué te necesito." },
    { id: "I3", q: "I", corto: "Energía", oficial: "Impulsar la motivación y el compromiso", desc: "Cuidar la energía y el compromiso del equipo." },
    { id: "D1", q: "D", corto: "Coordinación", oficial: "Construir una coordinación impecable", desc: "Pedir y prometer con claridad: qué, para cuándo y cómo seguimos." },
    { id: "D2", q: "D", corto: "Diálogo", oficial: "Generar conversaciones inspiradoras", desc: "Escuchar para comprender y hablar para construir." },
    { id: "D3", q: "D", corto: "Cultura", oficial: "Cultivar cultura", desc: "Vivir y hacer vivir los valores y acuerdos del equipo." },
    { id: "A1", q: "A", corto: "Feedback", oficial: "Crecer aprendiendo del otro", desc: "Pedir y dar feedback para crecer con el otro." },
    { id: "A2", q: "A", corto: "Aprendizaje", oficial: "Crecer aprendiendo juntos", desc: "Aprender juntos de lo que funciona y de los errores." },
    { id: "A3", q: "A", corto: "Desempeño", oficial: "Crecer en nuestro desempeño conjunto", desc: "Revisar cómo trabajamos juntos, no solo qué logramos." },
  ];

  const ITEMS_VIDA = [
    // V1 Propósito
    { id: "V1a", s: "V1", f: "Aun en semanas de mucha presión, le recuerdo a mi equipo para qué hacemos lo que hacemos.", n: "Aun en semanas de mucha presión, les recuerdo a mis compañeros para qué hacemos lo que hacemos." },
    { id: "V1b", s: "V1", inv: true, f: "Cuando la semana se pone pesada, mis conversaciones con el equipo se reducen a tareas y plazos.", n: "Cuando la semana se pone pesada, mis conversaciones con mis compañeros se reducen a tareas y plazos." },
    { id: "V1c", s: "V1", f: "Cuando pido algo que a nadie le gusta hacer, explico para qué sirve y a quién beneficia.", n: "Cuando me toca algo que no me gusta hacer, busco para qué sirve en lugar de solo quejarme." },
    // V2 Fortalezas
    { id: "V2a", s: "V2", f: "Le digo a cada persona de mi equipo qué hace bien, con un ejemplo concreto.", n: "Les digo a mis compañeros qué hacen bien, con un ejemplo concreto." },
    { id: "V2b", s: "V2", inv: true, f: "Cuando alguien de mi equipo hace bien su trabajo, no se lo digo porque \"es su obligación\".", n: "Cuando un compañero hace bien su trabajo, no se lo digo porque \"es su obligación\"." },
    { id: "V2c", s: "V2", f: "Les doy a las personas de mi equipo la oportunidad de hacer lo que mejor saben hacer, aunque yo lo haría más rápido.", n: "Ofrezco lo que mejor sé hacer para ayudar al equipo, aunque no sea parte de mis tareas." },
    // V3 Conexión
    { id: "V3a", s: "V3", inv: true, f: "Cuando estoy con prisa, la gente de mi equipo nota que no la estoy escuchando.", n: "Cuando estoy con prisa, mis compañeros notan que no los estoy escuchando." },
    { id: "V3b", s: "V3", f: "Me doy cuenta cuando algo que digo o hago pone a la defensiva a alguien de mi equipo.", n: "Me doy cuenta cuando algo que digo o hago pone a la defensiva a un compañero." },
    { id: "V3c", s: "V3", inv: true, f: "Ante un desacuerdo con alguien de mi equipo, mi primer impulso es defender mi postura más que entender la suya.", n: "Ante un desacuerdo con un compañero, mi primer impulso es defender mi postura más que entender la suya." },
    // I1 Nosotros
    { id: "I1a", s: "I1", inv: true, f: "Cuando noto tensiones entre personas de mi equipo, espero que se resuelvan solas.", n: "Cuando noto tensiones con un compañero o entre compañeros, espero que se resuelvan solas." },
    { id: "I1b", s: "I1", f: "Cuando alguien de mi equipo hace algo que perjudica al grupo, se lo digo a tiempo, aunque sea incómodo.", n: "Cuando un compañero hace algo que perjudica al grupo, se lo digo a tiempo, aunque sea incómodo." },
    { id: "I1c", s: "I1", f: "Cuido la relación de mi equipo con otras áreas, aunque me quite tiempo para mis propios resultados.", n: "Cuido mi relación con otras áreas, aunque me quite tiempo para mis propios resultados." },
    // I2 Complementar
    { id: "I2a", s: "I2", inv: true, f: "Reparto las tareas según quién está libre, más que según quién hace mejor cada cosa.", n: "Cuando trabajamos en equipo, me limito a lo que me toca, aunque podría aportar más en otra cosa." },
    { id: "I2b", s: "I2", f: "Le digo a mi equipo en qué necesito su ayuda, aunque eso muestre lo que no sé hacer.", n: "Les digo a mis compañeros en qué necesito su ayuda, aunque eso muestre lo que no sé hacer." },
    { id: "I2c", s: "I2", f: "Adapto mi forma de trabajar con cada persona de mi equipo según lo que saca lo mejor de ella.", n: "Adapto mi forma de trabajar con cada compañero según lo que saca lo mejor de él o ella." },
    // I3 Energía
    { id: "I3a", s: "I3", inv: true, f: "Me doy cuenta tarde de que alguien de mi equipo perdió la energía o el compromiso.", n: "Me doy cuenta tarde de que un compañero perdió la energía o el compromiso." },
    { id: "I3b", s: "I3", f: "Cuando hago algo con buena intención y a la otra persona le cae mal, se lo reconozco, aunque me cueste.", n: "Cuando hago algo con buena intención y a la otra persona le cae mal, se lo reconozco, aunque me cueste." },
    { id: "I3c", s: "I3", f: "Antes de anunciar un cambio importante, pienso cómo lo va a vivir mi equipo y qué necesita saber.", n: "Ante un cambio importante, comparto lo que sé para bajar la incertidumbre, en lugar de alimentar rumores." },
    // D1 Coordinación
    { id: "D1a", s: "D1", f: "Cuando pido algo, dejo claro qué espero, para cuándo y cómo lo vamos a revisar, aunque me tome más tiempo.", n: "Antes de comprometerme con algo, pregunto qué esperan exactamente y para cuándo." },
    { id: "D1b", s: "D1", inv: true, f: "Doy por hecho que me entendieron un pedido y después descubro que esperábamos cosas distintas.", n: "Doy por hecho que entendí un pedido y después descubro que esperaban otra cosa." },
    { id: "D1c", s: "D1", inv: true, f: "Cuando alguien de mi equipo no cumple lo que acordamos, lo dejo pasar en lugar de conversarlo.", n: "Cuando no puedo cumplir algo que prometí, aviso tarde o no aviso." },
    // D2 Conversaciones
    { id: "D2a", s: "D2", f: "En una conversación difícil, primero pregunto y repito lo que entendí antes de dar mi opinión.", n: "En una conversación difícil, primero pregunto y repito lo que entendí antes de dar mi opinión." },
    { id: "D2b", s: "D2", inv: true, f: "Cuando no estoy de acuerdo con algo, lo comento por fuera en lugar de decirlo en la reunión donde se decide.", n: "Cuando no estoy de acuerdo con algo, lo comento por fuera en lugar de decirlo en la reunión donde se decide." },
    { id: "D2c", s: "D2", f: "Cuando planteo un tema difícil, digo lo que pienso, por qué lo pienso y qué propongo.", n: "Cuando planteo un tema difícil, digo lo que pienso, por qué lo pienso y qué propongo." },
    // D3 Cultura
    { id: "D3a", s: "D3", inv: true, f: "Cuando alguien rompe un acuerdo del equipo pero da buenos resultados, lo dejo pasar.", n: "Cuando un compañero rompe un acuerdo del equipo pero da buenos resultados, lo dejo pasar." },
    { id: "D3b", s: "D3", f: "Dejo claro, con ejemplos, qué comportamientos no se negocian en mi equipo.", n: "Recuerdo los acuerdos del equipo cuando veo que alguien los está olvidando." },
    { id: "D3c", s: "D3", inv: true, f: "Bajo presión, actúo distinto de lo que le pido a mi equipo.", n: "Bajo presión, actúo distinto de lo que digo que valoro." },
    // A1 Feedback
    { id: "A1a", s: "A1", f: "Les pregunto a las personas de mi equipo en qué momentos es difícil trabajar conmigo.", n: "Les pregunto a mis compañeros en qué momentos es difícil trabajar conmigo." },
    { id: "A1b", s: "A1", inv: true, f: "Cuando me critican, me justifico antes de entender lo que me dicen.", n: "Cuando me critican, me justifico antes de entender lo que me dicen." },
    { id: "A1c", s: "A1", f: "Le doy feedback a cada persona de mi equipo para que crezca, no solo a quienes tienen problemas.", n: "Les doy feedback a mis compañeros cuando algo podría salir mejor, aunque no me lo pidan." },
    // A2 Aprendizaje
    { id: "A2a", s: "A2", f: "Después de un error del equipo, conversamos qué aprendimos antes de buscar culpables.", n: "Después de un error, propongo conversar qué aprendimos antes de buscar culpables." },
    { id: "A2b", s: "A2", inv: true, f: "Las mismas fallas se repiten en mi equipo porque no nos detenemos a revisarlas.", n: "Las mismas fallas se repiten en mi equipo y no propongo detenernos a revisarlas." },
    { id: "A2c", s: "A2", f: "En mi equipo nos decimos con frecuencia qué hacemos bien y qué podríamos hacer mejor.", n: "Les digo a mis compañeros qué hacen bien y qué podrían hacer mejor, y les pido lo mismo." },
    // A3 Desempeño
    { id: "A3a", s: "A3", inv: true, f: "Las reuniones de mi equipo terminan sin que quede claro quién hace qué y para cuándo.", n: "Cuando una reunión termina sin que quede claro quién hace qué y para cuándo, me quedo callado." },
    { id: "A3b", s: "A3", f: "Revisamos con el equipo cómo estamos trabajando juntos, no solo qué resultados obtuvimos.", n: "Propongo revisar cómo estamos trabajando juntos, no solo qué resultados obtuvimos." },
    { id: "A3c", s: "A3", inv: true, f: "En las reuniones de mi equipo hablan siempre las mismas personas.", n: "En las reuniones me quedo callado aunque tenga algo que aportar." },
  ];

  // Las culturas que nos habitan (sombras). Mayor puntaje = más presente.
  const SOMBRAS = [
    { id: "bombero", nombre: "Cultura del bombero", frase: "El que apaga el incendio es el héroe.", podria: "Podría llevar a que el equipo espere a que resuelvas tú, en lugar de prevenir.",
      f: "Cuando aparece un problema urgente, termino resolviéndolo yo aunque otra persona del equipo podría hacerlo.", n: "Cuando aparece un problema urgente, termino resolviéndolo yo aunque le correspondía a otra persona." },
    { id: "atajo", nombre: "Cultura del atajo", frase: "Si quieres que algo pase, escríbele al director.", podria: "Podría debilitar los acuerdos y enseñar que los canales no sirven.",
      f: "Para que algo se mueva rápido, salto los canales acordados y voy directo a quien decide.", n: "Para que algo se mueva rápido, salto los canales acordados y voy directo a quien decide." },
    { id: "todos", nombre: "Cultura del \"todos hacemos de todo\"", frase: "Todos ayudamos… y nadie es dueño.", podria: "Podría diluir la responsabilidad: mucho apoyo, pocos dueños de los resultados.",
      f: "En mi equipo todos ayudamos en todo, y a veces no queda claro quién es responsable de cada resultado.", n: "En mi equipo todos ayudamos en todo, y a veces no queda claro quién es responsable de cada resultado." },
    { id: "noarea", nombre: "Cultura del \"no fue mi área\"", frase: "Si algo falla, fue la otra área.", podria: "Podría proteger al equipo hacia adentro a costa de la confianza con otras áreas.",
      f: "Cuando algo falla, mi primera explicación apunta a otra área o a otra persona.", n: "Cuando algo falla, mi primera explicación apunta a otra área o a otra persona." },
    { id: "siatodo", nombre: "Cultura del \"sí a todo\"", frase: "Al cliente nunca se le dice que no, aunque lo pague el equipo.", podria: "Podría desgastar al equipo y volver normal el sobreesfuerzo.",
      f: "Acepto compromisos con clientes o jefes aunque sé que a mi equipo le va a costar mucho cumplirlos.", n: "Acepto compromisos aunque sé que voy a cumplirlos a costa de mi descanso o del de otros." },
    { id: "invisible", nombre: "Cultura del esfuerzo invisible", frase: "Aquí se nota el error, no el esfuerzo.", podria: "Podría apagar la iniciativa: la gente arriesga menos si solo se mira el error.",
      f: "Noto más rápido un error de mi equipo que el esfuerzo detrás de un buen trabajo.", n: "Noto más rápido el error de un compañero que el esfuerzo detrás de su trabajo." },
  ];

  // Cultura que se está creando: dos ejes que se suman (VIDA). Corte en 70%.
  const CORTE_CULTURA = 70;
  const CULTURAS_VIDA = {
    vida: { nombre: "Cultura VIDA", lema: "Personas que hacen que las cosas pasen", color: "#08509F", claro: "#E6EEF8", oscuro: "#063B73",
      texto: "Tu liderazgo cuida a las personas y, desde ahí, genera acuerdos, conversaciones y aprendizajes que producen resultados. El resultado es la consecuencia.",
      paso: "El desafío: que estas prácticas no dependan solo de ti y el equipo las haga propias." },
    presion: { nombre: "Cultura de la presión", lema: "Se cumple, pero desgasta", color: "#D4471F", claro: "#FCE3DD", oscuro: "#A3321B",
      texto: "Tu liderazgo empuja a que las cosas pasen, con menos espacio para conectar y cuidar a las personas. Podría lograr resultados hoy a costa del compromiso de mañana.",
      paso: "Para acercarte a la Cultura VIDA: invierte en conectar, reconocer y cuidar la energía del equipo." },
    comodidad: { nombre: "Cultura de la comodidad", lema: "Buen clima, poca exigencia", color: "#D99000", claro: "#FDF0D4", oscuro: "#8A5A00",
      texto: "Tu liderazgo cuida el clima y las relaciones, con menos acuerdos claros y seguimiento. Podría pasar que los resultados queden a la buena voluntad.",
      paso: "Para acercarte a la Cultura VIDA: convierte la confianza en acuerdos claros, feedback y seguimiento." },
    diaadia: { nombre: "Cultura del día a día", lema: "Se sobrevive a la urgencia", color: "#6B7480", claro: "#EFEFEF", oscuro: "#444444",
      texto: "Hoy tanto el cuidado de las personas como los hábitos que hacen que las cosas pasen tienen espacio para crecer. Podría pasar que la urgencia marque el ritmo.",
      paso: "Para acercarte a la Cultura VIDA: empieza por una práctica de cada lado. Tu Dieta te propone por dónde." },
  };

  const PERFILES = {
    V: { nombre: "Líder Conector", luz: "Las personas sienten que las ves: conectas el trabajo con un para qué, reconoces fortalezas y cuidas cada interacción.",
         volumen: "Con volumen alto, la cercanía podría llevarte a postergar conversaciones exigentes para cuidar la relación." },
    I: { nombre: "Líder Integrador", luz: "Haces del grupo un \"nosotros\": sumas talentos distintos y cuidas la energía y el compromiso del equipo.",
         volumen: "Con volumen alto, podrías absorber las tensiones de todos y cargar con la energía del equipo." },
    D: { nombre: "Líder Arquitecto de Hábitos", luz: "Conviertes intenciones en acuerdos: coordinas con claridad, conversas para construir y haces que la cultura se practique.",
         volumen: "Con volumen alto, el foco en el cómo podría restar espacio a la conexión y la espontaneidad." },
    A: { nombre: "Líder Impulsor del Aprendizaje", luz: "Haces crecer a otros: abres conversaciones de feedback y conviertes los errores en aprendizaje colectivo.",
         volumen: "Con volumen alto, la búsqueda de mejora continua podría hacer sentir que nada es suficiente." },
    E: { nombre: "Líder VIDA en equilibrio", luz: "Tus cuatro dimensiones están parejas: tienes una base sólida desde donde crecer en cualquier dirección.",
         volumen: "El desafío podría ser elegir dónde poner foco: el equilibrio a veces esconde una fortaleza que aún no despliegas." },
  };

  // Dieta de Liderazgo: una práctica por subeje, en dos versiones, tomada de las herramientas del modelo.
  const PRACTICAS = {
    V1: { nombre: "El para qué de la semana", icono: "ti-compass", frecuencia: "Semanal",
      f: "Abre la reunión semanal con un minuto sobre para qué hacemos lo que hacemos: un cliente, un impacto o una historia real.",
      n: "Una vez por semana, comparte con un compañero un impacto real de lo que hacen: un cliente, una historia, un resultado.",
      senal: "Alguien retoma el para qué sin que tú lo nombres." },
    V2: { nombre: "Fortaleza en acción", icono: "ti-star", frecuencia: "Semanal",
      f: "Dile a una persona de tu equipo qué fortaleza le viste en acción, en qué situación y para qué sirvió.",
      n: "Dile a un compañero qué fortaleza le viste en acción, en qué situación y para qué sirvió.",
      senal: "Nombraste una situación concreta, no solo un \"buen trabajo\"." },
    V3: { nombre: "Lo que dispone y lo que indispone a colaborar", icono: "ti-heart-handshake", frecuencia: "3 veces por semana",
      f: "Detecta algo que haces que indispone a tu equipo a colaborar, por ejemplo dar una orden sin explicar, y cámbialo por algo que lo disponga, como hacer una pregunta o pedir su opinión.",
      n: "Detecta algo que haces que indispone a tus compañeros a colaborar, por ejemplo un reclamo, y cámbialo por algo que los disponga, como hacer una pregunta o pedir su opinión.",
      senal: "Notas a las personas más dispuestas a sumarse y menos a la defensiva." },
    I1: { nombre: "Señalar a tiempo", icono: "ti-clock-exclamation", frecuencia: "Cada vez que ocurra",
      f: "Cuando notes un comportamiento que perjudica al equipo, conversa con la persona en las siguientes 48 horas, en privado y con un ejemplo concreto.",
      n: "Cuando notes un comportamiento que perjudica al equipo, conversa con tu compañero en las siguientes 48 horas, en privado y con un ejemplo concreto.",
      senal: "Las tensiones no llegan como sorpresa a la reunión." },
    I2: { nombre: "Cuento contigo, te necesito", icono: "ti-puzzle", frecuencia: "Quincenal",
      f: "Comparte con tu equipo en qué pueden contar contigo y en qué los necesitas, y pide a cada persona lo mismo. Ajusta una asignación según lo que surja.",
      n: "Dile a un compañero en qué puede contar contigo y en qué lo necesitas, y pregúntale lo mismo.",
      senal: "Pediste ayuda en algo que no dominas." },
    I3: { nombre: "Lo que da y lo que quita energía", icono: "ti-battery-charging", frecuencia: "Semanal",
      f: "Pregunta a una persona por semana qué le da energía y qué se la quita en su trabajo, y elimina un obstáculo que dependa de ti.",
      n: "Pregunta a un compañero qué le da energía y qué se la quita, y propón quitar un obstáculo que dependa de ustedes.",
      senal: "Eliminaste al menos un obstáculo en el mes." },
    D1: { nombre: "Pedidos claros", icono: "ti-checklist", frecuencia: "Diario",
      f: "En cada pedido importante, acuerda resultado esperado, plazo, recursos y seguimiento. Pregunta: \"¿Cómo sabremos que se logró?\"",
      n: "Antes de comprometerte, pregunta \"¿cómo sabremos que se logró?\", acuerda el plazo y, si no llegas, avisa antes del vencimiento.",
      senal: "Menos retrabajos por malentendidos." },
    D2: { nombre: "Preguntar, resumir, validar", icono: "ti-messages", frecuencia: "2 veces por semana",
      f: "En tu próxima conversación difícil, haz preguntas para comprender, resume con tus palabras lo que oíste y valida si entendiste bien antes de responder.",
      n: "En tu próxima conversación difícil, haz preguntas para comprender, resume con tus palabras lo que oíste y valida si entendiste bien antes de responder.",
      senal: "La otra persona te dice \"sí, eso es lo que quise decir\"." },
    D3: { nombre: "Un acuerdo que se vive", icono: "ti-flag", frecuencia: "Semanal",
      f: "Elige con tu equipo un acuerdo que guíe cómo actúan, por ejemplo \"avisamos antes de que venza un plazo\", y revisen en cada reunión un momento en que lo vivieron y uno en que no.",
      n: "Elige un acuerdo de tu equipo, por ejemplo \"avisamos antes de que venza un plazo\", y observa cada semana un momento en que lo viviste y uno en que no.",
      senal: "El acuerdo aparece en las conversaciones sin que tengas que imponerlo." },
    A1: { nombre: "La pregunta valiente", icono: "ti-help-circle", frecuencia: "Quincenal",
      f: "Pregunta a una persona de tu equipo: \"¿En qué situaciones es más difícil trabajar conmigo?\" Escucha sin justificarte y agradece.",
      n: "Pregunta a un compañero: \"¿En qué situaciones es más difícil trabajar conmigo?\" Escucha sin justificarte y agradece.",
      senal: "Recibiste un dato sobre ti que no conocías." },
    A2: { nombre: "Lo que funciona y lo que funcionaría mejor", icono: "ti-plus-minus", frecuencia: "Semanal",
      f: "Cierra la semana con tu equipo: qué funcionó y queremos sostener, y qué funcionaría mejor en lugar de lo que hicimos.",
      n: "Dile a un compañero qué te funciona de lo que hace y qué te funcionaría mejor, y pídele lo mismo sobre ti.",
      senal: "Una de esas conversaciones se convirtió en un cambio concreto." },
    A3: { nombre: "Reuniones que valen la pena", icono: "ti-users-group", frecuencia: "Cada reunión",
      f: "Define el propósito antes de cada reunión, cierra con quién hace qué y para cuándo, y dedica dos minutos a revisar cómo trabajamos.",
      n: "En las reuniones donde participas, propón cerrar con quién hace qué y para cuándo, y comparte tu aporte aunque cueste.",
      senal: "Cada reunión termina con compromisos claros." },
  };

  // Preguntas para pedir feedback según los subejes con más brecha.
  const PREGUNTAS_FEEDBACK = {
    V1: "¿Qué tan claro tienes para qué hacemos lo que hacemos?",
    V2: "¿Qué fortaleza tuya crees que no estoy aprovechando?",
    V3: "¿Qué hago que te pone a la defensiva y qué hago que te abre?",
    I1: "¿Qué tensión del equipo crees que estoy dejando pasar?",
    I2: "¿En qué podrías aportar más si te diera espacio?",
    I3: "¿Qué te quita energía en el trabajo que yo podría ayudar a resolver?",
    D1: "Cuando te pido algo o me comprometo contigo, ¿qué te falta saber?",
    D2: "¿Sientes que te escucho antes de responder?",
    D3: "¿En qué momentos ves que no hago lo que digo?",
    A1: "¿Qué pregunta crees que nadie se anima a hacerme?",
    A2: "¿Qué funcionaría mejor para ti, en lugar de lo que hago hoy?",
    A3: "¿Qué cambiarías de nuestras reuniones para que valgan más la pena?",
  };

  const ESCALA = ["Casi nunca", "", "", "A veces", "", "", "Casi siempre"];

  const DATOS = {
    nivel: ["Alta dirección", "Gerencia", "Jefatura o coordinación", "Supervisión"],
    equipo: ["1 a 3", "4 a 8", "9 a 15", "16 a 30", "Más de 30"],
    anios: ["Ninguno", "Menos de 1", "1 a 3", "4 a 7", "8 a 15", "Más de 15"],
    pais: ["Argentina", "Chile", "Colombia", "Ecuador", "México", "Perú", "República Dominicana", "Uruguay", "Otro"],
  };

  // Orden de presentación: intercalado para no agrupar por cuadrante.
  function ordenItems() {
    const porSub = {};
    ITEMS_VIDA.forEach((it) => (porSub[it.s] = porSub[it.s] || []).push(it));
    const subs = SUBEJES.map((s) => s.id);
    const rondas = [];
    for (let r = 0; r < 3; r++) {
      const orden = r === 1 ? [...subs].reverse() : r === 2 ? subs.filter((_, i) => i % 2 === 0).concat(subs.filter((_, i) => i % 2 === 1)) : subs;
      orden.forEach((s) => rondas.push({ tipo: "vida", ...porSub[s][r] }));
    }
    const out = [];
    let si = 0;
    rondas.forEach((it, k) => {
      out.push(it);
      if (k % 6 === 2 && si < SOMBRAS.length) out.push({ tipo: "sombra", ...SOMBRAS[si++] });
    });
    while (si < SOMBRAS.length) out.push({ tipo: "sombra", ...SOMBRAS[si++] });
    return out;
  }

  window.VIDA = { VERSION: "1.1-piloto", CUADRANTES, SUBEJES, ITEMS_VIDA, SOMBRAS, CULTURAS_VIDA, CORTE_CULTURA, PERFILES, PRACTICAS, PREGUNTAS_FEEDBACK, ESCALA, DATOS, ordenItems };
})();
