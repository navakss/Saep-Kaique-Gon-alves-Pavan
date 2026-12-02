# Sistema de Gestão da Clínica Veterinária

**Documentação técnica do sistema**  
**Estudante:** Kaique Pavan  
**Projeto:** Cadastro e gerenciamento de tutores, pets e agendamentos  
**Tecnologias:** Node.js, Express, Prisma ORM, MySQL/MariaDB, HTML, CSS e JavaScript  
**Banco de dados:** `clinica_veterinaria`

Documento elaborado a partir das orientações e regras de negócio apresentadas na prova prática SAEP.

---

## 1. Apresentação do sistema

O sistema foi desenvolvido para organizar a rotina de uma clínica veterinária, centralizando o cadastro de tutores, pets e agendamentos. A proposta substitui controles manuais que podem causar perda de consultas, repetição de informações e dificuldades para localizar os dados cadastrados.

A aplicação possui uma interface web simples, uma API em Node.js com Express e persistência em banco de dados MySQL/MariaDB por meio do Prisma ORM. O projeto foi organizado com separação entre as páginas, rotas, controllers e acesso ao banco, seguindo a estrutura do projeto de referência.

### 1.1 Funcionalidades disponíveis

- Autenticação de funcionários por e-mail e senha.
- Exibição do nome do usuário conectado, navegação entre recursos e saída do sistema.
- Cadastro, listagem, pesquisa e edição de tutores.
- CPF guardado com criptografia AES-256-GCM no banco de dados.
- Cadastro de pets vinculados a um tutor.
- Cadastro e listagem de agendamentos, mostrando os dados relacionados do pet e do tutor.
- Atualização da data e do horário de um agendamento.

## 2. Requisitos do sistema

### 2.1 Requisitos funcionais

| Código | Descrição |
|---|---|
| RF01 | O sistema deve permitir que um funcionário entre com e-mail e senha. |
| RF02 | O sistema deve validar as credenciais e informar quando a autenticação falhar. |
| RF03 | O sistema deve encerrar a validade da sessão após 2 horas. |
| RF04 | A página principal deve apresentar o nome do usuário conectado. |
| RF05 | A página principal deve permitir acessar tutores, pets e agendamentos e sair do sistema. |
| RF06 | O sistema deve cadastrar e listar tutores. |
| RF07 | O sistema deve pesquisar tutores por termo e atualizar a listagem com os resultados. |
| RF08 | O sistema deve permitir editar um tutor e salvar os dados no banco. |
| RF09 | O sistema deve cadastrar pets vinculados a um tutor existente. |
| RF10 | O sistema deve listar agendamentos em ordem de data, exibindo dados do pet e do tutor. |
| RF11 | O sistema deve permitir alterar a data e o horário de um agendamento e salvar a alteração. |

### 2.2 Regras de negócio

- O script SQL cria o banco, as quatro tabelas e um usuário administrador para o primeiro acesso. As tabelas de tutores, pets e agendamentos começam vazias.
- A senha de cada usuário é armazenada em hash bcrypt, nunca em texto aberto.
- O CPF do tutor é criptografado antes de ser gravado no banco de dados.
- Um pet deve estar associado a um tutor cadastrado.
- Um agendamento pertence a um pet e apresenta também o tutor responsável por esse pet.
- A listagem de agendamentos é ordenada cronologicamente pela data e pelo horário.

## 3. Segurança e proteção dos dados

### 3.1 Senhas e autenticação

As senhas dos usuários são verificadas com `bcryptjs`. No banco de dados fica armazenado somente o hash da senha, permitindo comparar a senha digitada com o valor salvo sem recuperar a senha original.

Depois de um login válido, a API gera um token JWT com validade de 2 horas. As rotas de tutores, pets e agendamentos exigem esse token no cabeçalho `Authorization`.

### 3.2 Criptografia do CPF

O CPF é um dado pessoal e, por isso, não é salvo diretamente no banco. O sistema utiliza AES-256-GCM, com uma chave de 256 bits configurada no arquivo de ambiente. A cada criptografia é gerado um vetor de inicialização aleatório (IV), e o valor salvo contém o IV, o código de autenticação e o conteúdo cifrado.

O servidor descriptografa o CPF apenas quando precisa exibi-lo ou realizar a pesquisa.

### 3.3 Configuração das chaves

As variáveis `CHAVE_TOKEN` e `CHAVE_CPF` ficam no arquivo `.env` da API. O arquivo `.env` não deve ser enviado ao repositório. O projeto inclui um `.env` com chaves para executar os registros de demonstração.

Em um ambiente real, essas chaves devem ser substituídas por valores próprios e armazenadas em local protegido.

> **Observação:** a proteção implementada atende ao escopo didático da avaliação. Para implantação real, recomenda-se utilizar HTTPS, controle de permissões por perfil, registro de auditoria, política de backup e armazenamento seguro das chaves.

## 4. Modelo de dados

O banco de dados utiliza quatro tabelas: `Usuario`, `Tutor`, `Pet` e `Agendamento`.

- `Usuario` mantém os dados de acesso.
- `Tutor` armazena os dados do responsável pelo animal.
- `Pet` guarda os dados do animal e sua chave estrangeira para `Tutor`.
- `Agendamento` guarda a data, o horário, o motivo, o status e o pet atendido.

### 4.1 Entidades e principais atributos

#### Usuario

| Atributo | Tipo | Chave / regra |
|---|---|---|
| `id` | INT | Chave primária, incremento automático |
| `nome` | VARCHAR(191) | Obrigatório |
| `email` | VARCHAR(191) | Obrigatório e único |
| `senha` | VARCHAR(255) | Hash bcrypt |
| `ativo` | BOOLEAN | Padrão `true` |

#### Tutor

| Atributo | Tipo | Chave / regra |
|---|---|---|
| `id` | INT | Chave primária, incremento automático |
| `nome` | VARCHAR(191) | Obrigatório |
| `cpfCriptografado` | VARCHAR(255) | CPF protegido por criptografia |
| `telefone` | VARCHAR(30) | Obrigatório |
| `email` | VARCHAR(191) | Obrigatório |
| `endereco` | VARCHAR(191) | Opcional |

#### Pet

| Atributo | Tipo | Chave / regra |
|---|---|---|
| `id` | INT | Chave primária, incremento automático |
| `nome` | VARCHAR(191) | Obrigatório |
| `especie` | VARCHAR(100) | Obrigatório |
| `raca` | VARCHAR(100) | Obrigatório |
| `idade` | INT | Opcional |
| `tutorId` | INT | Chave estrangeira para `Tutor` |

#### Agendamento

| Atributo | Tipo | Chave / regra |
|---|---|---|
| `id` | INT | Chave primária, incremento automático |
| `data` | DATETIME(3) | Obrigatório |
| `horario` | VARCHAR(5) | Obrigatório |
| `motivo` | VARCHAR(191) | Obrigatório |
| `status` | VARCHAR(50) | Padrão `Agendado` |
| `petId` | INT | Chave estrangeira para `Pet` |

### 4.2 Relacionamentos

- **Tutor 1:N Pet** — um tutor pode ter vários pets; cada pet pertence a um tutor.
- **Pet 1:N Agendamento** — um pet pode possuir vários agendamentos; cada agendamento pertence a um pet.
- **Usuario** não possui relacionamento direto com as demais tabelas neste escopo.

O arquivo `der.drawio` apresenta o diagrama entidade-relacionamento editável no diagrams.net/draw.io. O script `saep_db.sql` cria as tabelas, chaves primárias e estrangeiras e insere o usuário administrador. Os demais cadastros são feitos pela interface.

## 5. Organização e execução

### 5.1 Estrutura do projeto

```text
Kaique Gonçalves Pavan/
├── api/
│   ├── prisma/
│   ├── src/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   └── routes/
│   ├── .env
│   ├── package.json
│   ├── prisma.config.ts
│   └── server.js
├── web/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── login.js
│   │   └── app.js
│   ├── index.html
│   ├── principal.html
│   └── sistema/
│       ├── tutores.html
│       ├── pets.html
│       └── agendamentos.html
├── docs/
│   ├── der.drawio
│   ├── der.png
│   └── documentacao.md
└── saep_db.sql
```

### 5.2 Passos para executar

1. Abrir o XAMPP e iniciar o serviço **MySQL**. O Apache é necessário apenas para abrir o phpMyAdmin pelo painel.
2. Acessar `http://localhost/phpmyadmin`.
3. Na guia **Importar**, selecionar o arquivo `saep_db.sql`, que está na raiz do projeto. O SQL cria o administrador `admin@clinica.com`, com senha `123456`.
4. Abrir a pasta `api` no terminal e executar:

   ```powershell
   npm install
   ```

5. Conferir o arquivo `api/.env` e ajustar `DATABASE_URL` caso o MySQL tenha senha ou use outra porta.
6. Dentro da pasta `api`, gerar o Prisma Client e iniciar a API:

   ```powershell
   npm run gerar
   npm run dev
   ```

7. Abrir `web/index.html` com o Live Server.

A API ficará disponível em `http://localhost:3000`. Acesse `http://localhost:3000/status` para verificar se o MySQL foi conectado. Se o banco estiver criado, mas o usuário não existir, execute `npm run admin:criar` dentro da pasta `api`.

### 5.3 Usuário de demonstração

- **E-mail:** `admin@clinica.com`
- **Senha:** `123456`

O script SQL cria somente esse usuário inicial. Os demais funcionários podem ser cadastrados posteriormente por meio do banco de dados ou de uma rotina administrativa.

## 6. Rotas da API

| Método | Rota | Finalidade |
|---|---|---|
| POST | `/usuario/login` | Autenticar usuário. |
| GET | `/usuario/atual` | Consultar usuário da sessão. |
| GET | `/tutor/listar?busca=` | Listar e pesquisar tutores. |
| POST | `/tutor/cadastrar` | Cadastrar tutor. |
| PUT | `/tutor/atualizar/:id` | Editar tutor. |
| GET / POST / PUT | `/pet/...` | Consultar, cadastrar e atualizar pets. |
| GET / POST / PUT | `/agendamento/...` | Consultar, cadastrar e atualizar agendamentos. |

As rotas de dados de tutores, pets e agendamentos são protegidas por autenticação. As rotas de login e consulta da sessão estão separadas para permitir a autenticação inicial e a identificação do usuário conectado.

---

**SAEP — Sistema de Gestão da Clínica Veterinária**  