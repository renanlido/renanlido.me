import type { Post } from '../lib/article';

export const plcwarePost: Post = {
  slug: 'ia-clp-tia-portal',
  title: {
    pt: 'Como programar um CLP com IA no Siemens TIA Portal',
    en: 'How to program a PLC with AI in Siemens TIA Portal',
  },
  description: {
    pt: 'Como usar agentes de IA e o PLCWare para criar um contador no TIA Portal. Simule as leituras do sensor e confira se a lógica conta cada caixa uma única vez.',
    en: 'Use AI agents and PLCWare to build a counter in TIA Portal. Simulate the sensor readings and check whether the logic counts each box only once.',
  },
  date: '2026-12-13',
  readingMinutes: 3,
  tags: ['PLCWare', 'Siemens TIA Portal', 'MCP'],
  image: '/ia-clp.png',
  product: 'PLCWare',
  body: [
    {
      type: 'p',
      text: {
        pt: 'Uma caixa passa devagar pela esteira. O sensor detecta a mesma caixa em três ciclos seguidos. No relatório de produção, quantas caixas devem aparecer?',
        en: 'A box moves slowly along a conveyor. The sensor sees the same box for three scans in a row. How many boxes should appear in the production report?',
      },
    },
    {
      type: 'p',
      text: {
        pt: 'Uma. Parece óbvio até você pedir a um agente de IA que “incremente o contador quando o sensor estiver ativo”. O controlador lógico programável (CLP) executa a lógica a cada ciclo. Se o agente seguir o pedido ao pé da letra, o relatório vai mostrar três caixas.',
        en: 'One. That sounds obvious until you ask an AI agent to “increment the counter when the sensor is active.” A programmable logic controller (PLC) runs the logic on each scan. If the agent takes the request literally, the report will show three boxes.',
      },
    },
    {
      type: 'h2',
      text: {
        pt: 'O que pedir ao agente de IA',
        en: 'What to ask the AI agent',
      },
    },
    {
      type: 'p',
      text: {
        pt: 'Criei o PLCWare para conectar agentes de IA ao Siemens TIA Portal. O aplicativo roda no computador do engenheiro. O agente usa o Model Context Protocol (MCP) para chamar as ferramentas do PLCWare, que acessam o projeto pela API TIA Portal Openness da Siemens.',
        en: 'I built PLCWare to connect AI agents to Siemens TIA Portal. The app runs on the engineer’s computer. The agent uses the Model Context Protocol (MCP) to call PLCWare tools, which access the project through Siemens’ TIA Portal Openness API.',
      },
    },
    {
      type: 'p',
      text: {
        pt: 'Para esse exemplo, eu abriria um projeto de teste e faria um pedido com um critério de aceitação que dá para verificar à mão.',
        en: 'For this example, I would open a test project and give the agent an acceptance criterion I can check by hand.',
      },
    },
    {
      type: 'quote',
      text: {
        pt: 'Crie um bloco para o relatório de produção. A entrada booleana CaixaPresente começa em 0. Some uma unidade ao total a cada transição de 0 para 1. Para as leituras 0 0 1 1 1 0 1 0, mostre o total após cada ciclo. Compile o projeto e apresente os diagnósticos. Mantenha tudo no ambiente de teste.',
        en: 'Create a block for the production report. The Boolean input BoxPresent starts at 0. Add one to the total each time the input goes from 0 to 1. For the readings 0 0 1 1 1 0 1 0, show the total after each scan. Compile the project and report the diagnostics. Keep everything in the test environment.',
      },
    },
    {
      type: 'h2',
      text: {
        pt: 'Quatro leituras, duas caixas',
        en: 'Four positive readings, two boxes',
      },
    },
    {
      type: 'p',
      text: {
        pt: 'Nos ciclos 3 e 7, o sinal muda de 0 para 1. Em automação industrial, chamamos essa mudança de borda de subida. No TIA Portal, a instrução R_TRIG compara o sinal atual com o anterior e ativa a saída Q por um ciclo quando detecta essa mudança. O total esperado, ciclo a ciclo, é 0 0 1 1 1 1 2 2.',
        en: 'The signal goes from 0 to 1 on scans 3 and 7. Each transition is a rising edge. In TIA Portal, the R_TRIG instruction compares the current input with its previous state and sets output Q for one scan when it detects a rising edge. The running total should read 0 0 1 1 1 1 2 2.',
      },
    },
    { type: 'signal' },
    {
      type: 'p',
      text: {
        pt: 'No exemplo original, troque o sexto valor de 0 para 1. Agora há cinco leituras positivas e uma única borda de subida. Duas caixas encostadas podem produzir exatamente esse sinal. Com esses dados, como distinguir duas caixas pequenas de uma caixa comprida?',
        en: 'In the original example, change the sixth value from 0 to 1. Now you have five high readings and a single rising edge. Two boxes touching each other could produce exactly that signal. How would you distinguish two small boxes from one long box using only these readings?',
      },
    },
    {
      type: 'h2',
      text: {
        pt: 'A pergunta que fica para a equipe da linha',
        en: 'A question for the production team',
      },
    },
    {
      type: 'p',
      text: {
        pt: 'É aqui que eu perguntaria à equipe se existe um intervalo entre as caixas e se o CLP consegue registrar pelo menos uma leitura em 0 nesse intervalo. Sem essa informação, o que o relatório mede com certeza é quantas vezes o sensor passou de livre a ocupado.',
        en: 'This is where I would ask the team whether there is a gap between boxes and whether the PLC can capture at least one low reading during that gap. Until we know that, the only thing the report can tell us for sure is how often the sensor went from clear to blocked.',
      },
    },
    {
      type: 'p',
      text: {
        pt: 'A simulação acima serve para conferir a regra de contagem. Ainda cabe ao engenheiro revisar o bloco gerado, comparar o resultado em ambiente de teste com as leituras esperadas e validar as premissas com a equipe. No PLCWare, o envio do programa para o CLP exige aprovação humana.',
        en: 'The simulation above checks the counting rule. The engineer still needs to review the generated block, compare its behavior in a test environment with the expected readings and check the assumptions with the team. PLCWare requires human approval before downloading the program to the PLC.',
      },
    },
  ],
  references: [
    {
      label: 'Siemens · R_TRIG',
      href: 'https://docs.tia.siemens.cloud/r/en-us/v21/fbd-s7-1200-s7-1500-s7-1200-g2/bit-logic-operations-s7-1200-s7-1500-s7-1200-g2/r_trig-detect-positive-signal-edge-s7-1200-s7-1500-s7-1200-g2',
    },
    {
      label: 'Siemens · TIA Portal Openness',
      href: 'https://docs.tia.siemens.cloud/r/en-us/v20/tia-portal-openness-api-for-automation-of-engineering-workflows/basics/openness-tasks/introduction',
    },
  ],
};
