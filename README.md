# Sistema de Gestão da Clínica Veterinária

Projeto de gestão de tutores, pets e agendamentos, desenvolvido com HTML, CSS, JavaScript, Node.js, Express, Prisma ORM e MySQL/MariaDB do XAMPP.

## Acesso de demonstração

- **E-mail:** `admin@clinica.com`
- **Senha:** `123456`

O login gera um token JWT com validade de 2 horas. O navegador guarda esse token e envia `Authorization: Bearer TOKEN` nas chamadas protegidas da API.

## 1. Criar o banco no XAMPP

1. Abra o XAMPP e clique em **Start** no serviço **MySQL**.
2. Abra `http://localhost/phpmyadmin`.
3. Entre na guia **Importar**.
4. Selecione o arquivo `saep_db.sql`, que fica na pasta principal deste projeto.
5. Clique em **Importar** e aguarde a confirmação.

Como alternativa, com o XAMPP instalado em `C:\xampp` e o usuário `root` sem senha, execute `IMPORTAR_BANCO.bat` na pasta principal.

O SQL cria o banco `clinica_veterinaria`, as tabelas `Usuario`, `Tutor`, `Pet` e `Agendamento`, as chaves estrangeiras e o usuário administrador. Ele pode ser importado novamente sem duplicar o administrador.

> O Prisma cria/atualiza tabelas dentro de um banco existente; para garantir a criação do próprio banco no XAMPP, importe primeiro o arquivo `saep_db.sql` pelo phpMyAdmin.

## 2. Configurar e iniciar a API

Abra um terminal na pasta principal do projeto e execute: 

```powershell
cd api
npm install
npm run gerar
npm run dev
```

Também é possível iniciar pelo arquivo `INICIAR_API.bat`, na pasta principal. A API ficará em `http://localhost:3000`. O arquivo `api/.env` já está configurado para o XAMPP padrão (MySQL na porta `3306`, usuário `root` e senha vazia).

Se o seu MySQL tiver senha, edite `DATABASE_URL` em `api/.env`. Exemplo:

```env
DATABASE_URL="mysql://root:SUA_SENHA@localhost:3306/clinica_veterinaria"
```

Se não existir `api/.env`, copie `api/.env.example` para `api/.env`. As chaves do exemplo são destinadas somente ao uso local.

### Verificar se o banco conectou

Com a API ligada, abra `http://localhost:3000/status`. Quando estiver tudo certo, a resposta mostrará:

```json
{
  "api": "online",
  "banco": "conectado",
  "database": "clinica_veterinaria"
}
```

Se aparecer `banco: desconectado`, confira se o MySQL está iniciado no XAMPP, se o banco foi importado e se a `DATABASE_URL` está correta.

### Recriar o administrador pelo terminal

Caso o banco já exista, mas o usuário administrador não esteja cadastrado, pare este processo e, dentro da pasta `api`, execute:

```powershell
npm run admin:criar
```

O comando cria ou atualiza `admin@clinica.com`, armazenando a senha em hash bcrypt. Por padrão, a senha será `123456`. É possível personalizar `ADMIN_NOME`, `ADMIN_EMAIL` e `ADMIN_SENHA` no arquivo `.env`.

## 3. Abrir o site

Com a API rodando, abra `web/index.html` usando a extensão **Live Server** do VS Code. Faça login com as credenciais de demonstração acima.

## Funcionalidades

- Login de funcionários com JWT e expiração de 2 horas.
- Consulta do usuário autenticado.
- Cadastro, listagem, busca e edição de tutores.
- CPF criptografado com AES-256-GCM antes de ser armazenado.
- Cadastro e listagem de pets vinculados a tutores.
- Cadastro e listagem de agendamentos.
- Atualização da data e do horário de agendamentos.

## Rotas da API

| Método | Rota | Acesso |
|---|---|---|
| GET | `/` | Público — informações da API |
| GET | `/status` | Público — verifica conexão com o banco |
| POST | `/usuario/login` | Público — autentica e gera o token |
| GET | `/usuario/atual` | Token obrigatório |
| POST | `/tutor/cadastrar` | Token obrigatório |
| GET | `/tutor/listar?busca=termo` | Token obrigatório |
| GET | `/tutor/buscar/:id` | Token obrigatório |
| PUT | `/tutor/atualizar/:id` | Token obrigatório |
| POST | `/pet/cadastrar` | Token obrigatório |
| GET | `/pet/listar` | Token obrigatório |
| GET | `/pet/buscar/:id` | Token obrigatório |
| PUT | `/pet/atualizar/:id` | Token obrigatório |
| POST | `/agendamento/cadastrar` | Token obrigatório |
| GET | `/agendamento/listar` | Token obrigatório |
| GET | `/agendamento/buscar/:id` | Token obrigatório |
| PUT | `/agendamento/atualizar/:id` | Token obrigatório |

## Estrutura principal

```text
Kaique Gonçalves Pavan/
├── api/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── scripts/
│   │   └── criar-admin.js
│   ├── src/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   └── routes/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── prisma.config.ts
│   └── server.js
├── docs/
├── web/
└── saep_db.sql
```

## Observações

- Não abra páginas internas diretamente sem fazer login.
- Não publique o arquivo `api/.env`, pois ele contém chaves de autenticação e criptografia.
- O arquivo `api/.env` está incluído para facilitar a execução local no XAMPP padrão.
- Para atualizar as tabelas de acordo com o `schema.prisma`, use `npm run db:sincronizar` dentro de `api`, depois de importar/criar o banco.


## Usuário Padrão:

- admin@clinica.com
- 123456