Camada
Recomendação


Frontend
React + Next.js + Shadcn/UI + Recharts


Backend
NestJS (se time JS)


Banco
PostgreSQL + Prisma ou SQLAlchemy


Auth
NextAuth ou módulo próprio com JWT + 2FA


Storage
S3-compatible (documentos, contratos)


PDF
React-PDF (front) ou WeasyPrint (back)







Portal Netzer, escopo funcional e estrutural

Objetivo do projeto

Construir um portal web para a Netzer com duas visões principais integradas em um único ecossistema

A primeira visão é a visão administrativa, voltada para diretoria, sócios e time interno, com foco em gestão da operação, carteira, contratos, clientes, captação, projetos, risco, documentos, indicadores e governança

A segunda visão é a visão do investidor, voltada para clientes que aplicam recursos, com foco em transparência, acompanhamento do investimento, contratos, rentabilidade, projetos vinculados, documentos, extratos, segurança e credibilidade institucional

O portal deve transmitir três coisas ao mesmo tempo

Clareza operacional

Confiança institucional

Percepção de solidez financeira

⸻

Conceito do produto

O portal não deve ser apenas um local para login e consulta. Ele deve funcionar como o centro digital da empresa, reunindo operação, relacionamento, confiança, prestação de contas e inteligência gerencial

A experiência precisa parecer a combinação de

Área do investidor

Backoffice financeiro

CRM de operações

Data room de documentos

Painel executivo com indicadores

Lâmina digital de performance e carteira

⸻

Perfis de acesso

1. Administrador master

Perfil da diretoria ou tecnologia

Permissões

Acesso total ao sistema

Cadastro e edição de usuários

Controle de permissões

Acesso a todos os contratos, operações, clientes e relatórios

Parametrização do portal

Gestão de integrações

Visualização de logs e auditoria

2. Diretoria e sócios

Perfil estratégico e executivo

Permissões

Dashboard executivo completo

Carteira consolidada

Captações e operações

Projetos financiados

Indicadores financeiros

Análise de inadimplência, concentração, rating e rentabilidade

Consulta de documentos e contratos

Relatórios gerenciais

3. Operacional interno

Perfil da equipe administrativa, financeira, comercial e jurídica

Permissões

Cadastrar investidores

Cadastrar operações

Subir contratos e documentos

Atualizar status de projetos

Gerar comunicados

Gerir repasses, vencimentos e evidências documentais

4. Investidor

Perfil do cliente que aplica recursos

Permissões

Ver sua carteira individual

Acompanhar aportes e contratos

Ver rentabilidade contratada e realizada

Baixar documentos

Acompanhar status dos investimentos

Ver histórico de pagamentos, recebimentos e extratos

Acessar conteúdos institucionais e de transparência

5. Tomador ou originador, opcional para fase 2

Caso a Netzer queira no futuro dar acesso para a ponta tomadora ou parceiros

Permissões

Enviar documentos

Acompanhar status da operação

Consultar contratos e cronograma

⸻

Estrutura macro do sistema

Módulo 1, Login e segurança

Função

Autenticação segura por e-mail e senha

Recuperação de senha

Duplo fator de autenticação, recomendado

Aceite de termos e políticas no primeiro acesso

Controle de sessão

Registro de logs de acesso

Diferenciação automática do tipo de perfil após login

Itens importantes

Painel de permissões por perfil

Histórico de acessos

Alerta de acesso suspeito

⸻

Módulo 2, Dashboard executivo da empresa

Esse é o painel da diretoria e dos sócios. Precisa ser visual, estratégico e fácil de ler

Indicadores principais sugeridos

Volume total captado

Volume total emprestado ou alocado

Carteira ativa

Carteira liquidada

Número total de investidores

Número total de operações

Ticket médio por investidor

Ticket médio por operação

Taxa média contratada ao mês

Rentabilidade média entregue

Inadimplência atual

Inadimplência histórica

Índice de adimplência

Prazo médio das operações

Concentração por cliente

Concentração por setor

Concentração por projeto

Captação do mês

Liquidez projetada

Vencimentos dos próximos 30, 60 e 90 dias

Gráficos sugeridos

Evolução da carteira ao longo do tempo

Evolução da captação

Operações por status

Investidores por faixa de investimento

Distribuição da carteira por rating

Distribuição da carteira por segmento

Rentabilidade comparativa, Netzer x CDI x Poupança x benchmark interno

Mapa regional dos projetos financiados

Alertas executivos

Operações vencendo

Documentos pendentes

Contratos não assinados

Projetos com risco elevado

Investidores sem atualização cadastral

⸻

Módulo 3, Gestão da carteira

Função
Centralizar tudo que a empresa tem originado, captado, investido e a vencer

Campos e funcionalidades

Cadastro de operações

Código da operação

Nome do projeto

Cliente tomador

Categoria do projeto

Valor captado

Valor alocado

Taxa contratada

Prazo

Data de início

Data de vencimento

Cronograma de pagamento

Garantias vinculadas

Rating interno

Status da operação, em análise, ativa, liquidada, inadimplente, renegociada

Documentos vinculados

Responsável interno

Observações internas

Filtros essenciais

Por período

Por rating

Por status

Por região

Por tipo de projeto

Por originador

Por investidor vinculado

Visualizações importantes

Lista de operações

Cards resumidos

Visão consolidada por carteira

Tela individual da operação

⸻

Módulo 4, Gestão de investidores

Função
Ter uma base organizada dos investidores e da relação deles com a empresa

Dados principais

Nome

CPF ou CNPJ

Perfil

Data de entrada

Volume investido

Rentabilidade contratada

Rentabilidade acumulada

Contratos ativos

Documentos cadastrais

Status KYC e compliance

Dados bancários

Histórico de aportes

Histórico de resgates ou liquidações

Comunicações enviadas

Itens relevantes

Classificação por perfil

Investidor recorrente ou novo

Faixa de patrimônio investido

Faixa de prazo preferido

Origem do lead

Canal de relacionamento

⸻

Módulo 5, Área do investidor

Essa é a parte mais sensível comercialmente, porque é ela que aumenta percepção de valor, transparência e confiança

Objetivo
Permitir que o investidor entre no portal e enxergue sua posição de forma clara, elegante e profissional

O investidor precisa conseguir responder rapidamente a estas perguntas

Quanto eu tenho investido hoje

Quanto estou rendendo

Em quais operações estou exposto

Qual minha taxa contratada

Quando recebo

Quais contratos e documentos eu tenho

A empresa está saudável

Principais blocos da área do investidor

Visão geral
Saldo investido atual

Rentabilidade do mês

Rentabilidade acumulada

Recebimentos futuros previstos

Número de contratos ativos

Resumo da carteira

Minha carteira
Lista de aplicações ativas e encerradas

Valor aplicado por operação

Taxa de cada contrato

Prazo

Status

Rentabilidade acumulada por contrato

Detalhe do investimento
Linha do tempo do contrato

Valor aplicado

Juros contratados

Pagamentos realizados

Saldo projetado

Documentos vinculados

Projeto financiado vinculado, quando aplicável

Documentos
Contrato assinado

Comprovantes

Termos

Extratos

Informes e relatórios

Possibilidade de download em PDF

Extrato e movimentações
Aportes realizados

Juros recebidos

Amortizações

Liquidações

Saldo total por período

Exportação em PDF ou Excel

Transparência institucional
Indicadores gerais da Netzer liberados para o investidor

Carteira total originada

Índice de adimplência

Número de operações

Número de clientes

Distribuição por setores

Distribuição por ratings

Histórico de performance institucional

Central de comunicação
Avisos importantes

Comunicados da empresa

Atualizações de projeto

Mensagens automáticas de vencimento ou pagamento

Suporte ou atendimento

⸻

Módulo 6, Projetos e operações financiadas

Esse módulo ajuda a materializar o destino do dinheiro e dá inteligência comercial para a plataforma

Objetivo
Mostrar para a diretoria e para o investidor, conforme regra de permissão, a que tipo de projeto o capital está vinculado

Estrutura sugerida do projeto

Nome do projeto

Categoria, igreja, escola, infraestrutura, expansão, retrofit, aquisição, capital de giro, outro

Descrição executiva

Objetivo da operação

Valor total do projeto

Valor financiado pela Netzer

Prazo

Status da execução

Marcos do projeto

Fotos, documentos ou evidências

Localização

Responsável

Indicador de risco

Rentabilidade vinculada

Possibilidade de anexar atualizações periódicas

Visão interessante para o investidor

Projetos apoiados pela carteira

Andamento físico ou financeiro

Risco do projeto

Documentação comprobatória

⸻

Módulo 7, Contratos e data room

Função
Transformar o portal em um repositório seguro e organizado de documentos

Tipos de documentos

Contrato de investimento

Cédulas e instrumentos financeiros

Aditivos

Garantias

Comprovantes de pagamento

Documentos societários

Documentos cadastrais do investidor

Documentos do projeto

Relatórios periódicos

Lâminas institucionais

Funcionalidades

Upload por categoria

Versionamento de arquivo

Controle de acesso por perfil

Busca por palavra-chave

Filtro por cliente, operação e período

Download protegido

Assinatura eletrônica, opcional

Confirmação de leitura de documento, opcional

⸻

Módulo 8, Rating e análise de risco

Esse módulo é muito importante para gerar percepção de profissionalismo e maturidade institucional

Objetivo
Criar um sistema de classificação interna das operações e projetos, parecido com lógica de mercado, sem prometer aquilo que juridicamente não pode ser prometido

Estrutura sugerida de rating interno

AAA, operação com alta robustez documental, boa garantia, bom histórico e baixo risco relativo

AA, operação forte, com baixo risco e boa cobertura

A, operação saudável, com risco controlado

BBB, operação aceitável, com atenção moderada

BB, operação com risco elevado, exige monitoramento

B, operação crítica ou mais especulativa

Componentes do rating

Capacidade de pagamento do tomador

Garantias

Histórico de relacionamento

Estrutura documental

Prazo da operação

Concentração de risco

Setor

Governança

Liquidez

No portal pode existir

Nota do rating

Descrição resumida do critério

Semáforo de risco

Histórico de revisão do rating

Motivo da nota

Importante
Esse módulo deve ser apresentado como metodologia interna da empresa, não como classificação oficial de agência externa, salvo se houver auditoria ou certificação apropriada

⸻

Módulo 9, Relatórios e lâminas digitais

Aqui está uma das grandes oportunidades do portal

A Netzer pode ter uma experiência parecida com a de fundos, assets e securitizadoras mais maduras, com relatórios periódicos digitais dentro do portal, usando como inspiração relatórios mensais de fundos com rentabilidade, composição de carteira, exposições e métricas de consistência, como no relatório do Bradesco Zupo enviado pelo usuário fileciteturn0file0

Tipos de relatórios sugeridos

Relatório mensal institucional

Relatório trimestral de performance

Lâmina da carteira

Lâmina por projeto

Relatório de transparência

Relatório de governança

Relatório do investidor individual

Conteúdo de uma lâmina institucional sugerida

Patrimônio originado

Carteira ativa

Taxa média da carteira

Rentabilidade histórica

Comparativo com CDI e poupança

Nível de adimplência

Quantidade de operações

Distribuição por setor

Distribuição por rating

Maiores exposições

Prazo médio

Observações legais e disclaimer

No sistema

Relatórios devem ser exportáveis em PDF

Ideal ter filtros por período

Ideal ter biblioteca histórica de relatórios

⸻

Módulo 10, Financeiro e fluxo de pagamentos

Função
Dar controle financeiro real sobre a operação

Itens principais

Agenda de pagamentos

Agenda de recebimentos

Cronograma por contrato

Juros a pagar

Amortizações

Parcelas em atraso

Baixa manual ou automática

Conciliação simples, fase 2 pode integrar com banco

Projeção de caixa

Painel de liquidez futura

Alertas de vencimento

Exportação de relatórios financeiros

Se quiser elevar nível na fase 2

Integração com ERP

Integração bancária

Geração de extratos automáticos

Conciliação automática

⸻

Módulo 11, CRM e relacionamento

Função
Ajudar a Netzer a crescer comercialmente e manter histórico do relacionamento

Aplicações

Controle de leads

Pipeline de captação

Pipeline de novos investidores

Registro de reuniões

Histórico de contatos

Tarefas comerciais

Lembretes de follow up

Registro da origem do investidor

Campanhas ou comunicados segmentados

Esse módulo pode ficar simples na primeira versão, mas é valioso

⸻

Módulo 12, Comunicação e confiança institucional

Esse módulo ajuda o investidor a sentir segurança

Itens sugeridos

Painel de notícias e comunicados

Página de governança

Página sobre a empresa

Indicadores institucionais públicos ou semi públicos

Políticas e documentos institucionais

Perguntas frequentes

Explicação do modelo de negócio

Como funciona a aplicação

Como funciona a rentabilidade

Como funciona o risco

Como a empresa protege os recursos e a documentação

Isso é importante porque o investidor não quer só ver números. Ele quer entender onde está entrando

⸻

Estrutura sugerida de menus

Menu da diretoria

Dashboard

Carteira

Operações

Investidores

Projetos

Contratos

Relatórios

Financeiro

Risco e rating

CRM

Comunicação

Configurações

Menu do investidor

Visão geral

Minha carteira

Meus contratos

Extratos

Projetos vinculados

Relatórios

Documentos

Comunicados

Perfil e segurança

⸻

Funcionalidades de alto valor que impressionam o cliente

Painel com comparação de rentabilidade versus CDI e poupança

Lâmina mensal automática da empresa

Extrato individual do investidor com download

Linha do tempo de cada investimento

Indicador visual de saúde da carteira

Mapa de projetos financiados

Biblioteca de contratos com acesso seguro

Sistema de rating interno dos projetos

Alertas automáticos por e-mail ou WhatsApp

Área de governança e transparência

Resumo do fluxo futuro, quanto a empresa tem para receber e pagar

Painel de concentração, para mostrar que a carteira não está toda em um único risco

⸻

O que o cliente provavelmente ainda não percebeu, mas deveria ter

1. Data room institucional

Um lugar seguro para centralizar todos os documentos que reforçam credibilidade

2. Histórico completo do investidor

Para relacionamento, retenção e governança

3. Trilha de auditoria

Quem acessou, quem subiu documento, quem alterou dado, quando alterou

4. Motor de notificações

Avisos de vencimento, documento pendente, pagamento realizado, contrato disponível

5. Base de conhecimento

Explicar termos, risco, garantia, prazos, rentabilidade e modelo da empresa

6. Estrutura de compliance e onboarding

Envio de documentos, aceite de termos, atualização cadastral, validações

7. Painel de riscos

Muito importante para parecer empresa madura diante de investidores maiores no futuro

⸻

Recomendação de construção por fases

Fase 1, MVP forte e vendável

Login e perfis

Dashboard executivo

Área do investidor

Cadastro de investidores

Cadastro de operações

Contratos e documentos

Relatórios básicos

Rentabilidade comparativa

Rating interno básico

Agenda de pagamentos e recebimentos

Fase 2, maturidade operacional

CRM

Conciliação financeira

Alertas automáticos

Atualização de projetos

Data room mais robusto

Fluxos de aprovação

Logs e auditoria completos

Fase 3, nível institucional alto

Assinatura eletrônica

Integrações bancárias

Integração com BI

Portal público de transparência parcial

Aplicativo mobile

Simulador de investimento

Onboarding digital completo

⸻

Requisitos não funcionais

Layout premium, moderno, sóbrio e institucional

Experiência simples, muito clara e confiável

Responsivo para desktop e mobile

Segurança de dados

Backups

Controle de permissões

Logs de auditoria

Boa velocidade

Arquitetura preparada para crescimento

Exportação de PDF

Upload seguro de arquivos

⸻

Linguagem visual sugerida

Visual de fintech premium, asset, securitizadora ou wealth management

Mistura de credibilidade bancária com clareza de tecnologia

Poucos excessos visuais

Gráficos elegantes

Cards bem definidos

Uso forte de indicadores e status

Sensação de transparência, sofisticação e controle

⸻

Telas essenciais para o programador mapear

Tela de login

Esqueci minha senha

Dashboard da diretoria

Dashboard do investidor

Listagem de operações

Detalhe da operação

Listagem de investidores

Detalhe do investidor

Listagem de contratos

Tela de upload de documentos

Tela de relatórios

Tela de extrato

Tela de rating e risco

Tela de agenda financeira

Tela de comunicados

Tela de configurações e permissões

⸻

Estrutura de banco de dados, visão conceitual

Usuários

Perfis

Investidores

Tomadores

Operações

Projetos

Contratos

Documentos

Movimentações financeiras

Rentabilidades

Ratings

Comunicados

Logs

Notificações

⸻

Pergunta que o portal precisa responder para cada público

Para a diretoria

Onde estamos hoje

Quanto temos em carteira

Quanto estamos rendendo

Onde estão os riscos

O que vence em breve

Qual investidor está mais exposto

Quais operações exigem atenção

Para o investidor

Quanto eu tenho aplicado

Quanto isso está rendendo

Quais contratos eu tenho

Quando eu recebo

Qual é a saúde da empresa e da carteira

Onde meu dinheiro está alocado

⸻

Posicionamento estratégico do produto

O portal não deve ser vendido como um simples sistema interno

Ele deve ser apresentado como

A central digital da Netzer

A área do investidor da empresa

O painel executivo da operação

A vitrine de transparência institucional

A base para escalar a empresa e se preparar para um nível mais alto de governança, captação e relacionamento com mercado

⸻

Resumo executivo final para alinhar com o sócio programador

O projeto é um portal web com duas áreas principais integradas

Uma área administrativa e executiva para gestão completa da operação da Netzer

Uma área do investidor para acompanhamento transparente da carteira, contratos, rentabilidade, documentos e confiança institucional

O sistema deve unir gestão operacional, documentos, indicadores, carteira, risco, relatórios e comunicação em uma experiência premium, clara e segura

A primeira versão precisa ser suficientemente forte para encantar o diretor e demonstrar visão de produto, não apenas execução técnica

O objetivo não é só organizar a empresa por dentro. É aumentar valor percebido, confiança do investidor, capacidade de escala e maturidade institucional

