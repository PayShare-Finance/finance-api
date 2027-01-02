# PayShare Backend

## Sobre o projeto

O **PayShare Backend** é a aplicação responsável pela lógica de negócio e pelo gerenciamento das operações da plataforma PayShare.

O projeto tem como objetivo simplificar a organização de trabalhos em grupo, permitindo o planejamento e a distribuição de demandas, além da organização de compras e pagamentos entre os integrantes.

A aplicação disponibiliza os serviços necessários para o funcionamento da plataforma, incluindo comunicação com bancos de dados, processamento de tarefas assíncronas e envio de e-mails.

## Tecnologias utilizadas

| Tecnologia | Responsabilidade |
|---|---|
| NestJS | Framework para desenvolvimento da API e organização dos módulos da aplicação. |
| TypeScript | Linguagem utilizada no desenvolvimento. |
| PostgreSQL | Banco de dados relacional. |
| MongoDB | Banco de dados não relacional para funcionalidades específicas. |
| Redis | Armazenamento em memória e suporte ao processamento assíncrono. |
| BullMQ | Gerenciamento e processamento de filas de tarefas. |
| Brevo | Serviço de envio de e-mails. |
| Swagger | Documentação e exploração dos endpoints da API. |
| Docker | Containerização dos serviços necessários para execução local. |

## Pré-requisitos

Antes de iniciar a aplicação, certifique-se de possuir as seguintes ferramentas instaladas:

- **Node.js:** 24.15.x
- **npm:** 11.12.x
- **Docker:** versão compatível com o Docker Compose utilizado pelo projeto.
- **Docker Compose:** disponível por meio do Docker Compose Plugin.

Para verificar as versões instaladas:

```bash
node --version
npm --version
docker --version
docker compose version
```

## Configuração do ambiente

Antes de executar a aplicação, é necessário configurar as variáveis de ambiente.

1. Localize o arquivo `.env.example` na raiz do projeto.
2. Crie uma cópia do arquivo.
3. Renomeie a cópia para `.env`.
4. Preencha as variáveis com os valores correspondentes ao seu ambiente.

Não compartilhe o arquivo `.env` nem adicione credenciais ou informações sensíveis ao controle de versão.

## Instalação das dependências

Na raiz do projeto, execute:

```bash
npm i
```

Esse comando instala as dependências necessárias para execução da aplicação.

## Inicialização dos serviços externos

O projeto utiliza serviços que precisam estar disponíveis durante sua execução.

Para inicializar os containers definidos no Docker Compose, execute:

```bash
docker compose up -d
```

Para verificar o estado dos containers:

```bash
docker compose ps
```

## Execução da aplicação

Após configurar o ambiente, instalar as dependências e inicializar os serviços externos, execute:

```bash
npm run start:dev:all
```

Esse comando inicia os serviços da aplicação em modo de desenvolvimento.

## Documentação da API

A documentação dos endpoints está disponível por meio do Swagger.

Com a aplicação em execução, acesse:

**http://localhost:3000/api/docs**

A interface permite consultar os endpoints disponíveis, visualizar parâmetros, compreender os contratos das requisições e executar chamadas à API.

## Encerramento dos serviços

Para interromper e remover os containers iniciados pelo Docker Compose:

```bash
docker compose down
```

Esse comando não remove os volumes persistentes por padrão, use a flag `-d` ao final.

## Estrutura do projeto

```
finance-api/
├── apps/
│   ├── administrative-api/
│   ├── auth-api/
│   ├── docs-api/
│   └── finance-api/
│
├── libs/
│   └── shared/
│       └── src/
│           ├── decorators/
│           ├── enums/
│           ├── helpers/
│           ├── interfaces/
│           ├── modules/
│           │   ├── auth/
│           │   ├── cache/
│           │   ├── database/
│           │   └── mail/
│           ├── swagger/
│           ├── constants.ts
│           └── index.ts
│
├── init-db/
├── .env.example
└── package.json
```

## Solução de problemas

Caso encontre problemas durante a execução, verifique:

- Se as versões do Node.js e npm são compatíveis com as especificadas.
- Se os containers foram inicializados corretamente.
- Se as variáveis de ambiente estão configuradas.
- Se as portas necessárias estão disponíveis.
- Se os serviços externos estão acessíveis pela aplicação.
