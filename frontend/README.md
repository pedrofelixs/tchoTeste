# TCHO Frontend

Este projeto é o frontend em React da plataforma TCHO, focado em código limpo, moderno e pronto para ser integrado com um back-end C# .NET.

## Arquitetura do Projeto

A estrutura de pastas foi pensada para ser modular e fácil de manter:

```
src/
├── assets/                   # Imagens estáticas (logos, hero, banners)
├── components/               # Componentes reutilizáveis
│   ├── About                 # Seção "Quem somos"
│   ├── Banner                # Imagem full-width com frase de impacto
│   ├── Footer                # Rodapé com contatos
│   ├── Hero                  # Seção principal de boas-vindas
│   ├── Navbar                # Menu de navegação superior (oculto no dashboard)
│   └── Partners              # Parceiros e botão de doação
├── pages/
│   ├── Home                  # Página principal (landing page)
│   ├── Login                 # Autenticação de usuários
│   ├── Cadastro              # Registro de novos usuários (wizard 3 etapas)
│   ├── EsqueciSenha          # Recuperação de senha
│   ├── Eventos               # Listagem de ações sociais com filtros
│   └── dashboard/            # CRM — Painel de Gestão
│       ├── Dashboard.tsx     # Layout principal (sidebar + conteúdo)
│       ├── Dashboard.css     # Estilos completos do CRM
│       ├── shared/
│       │   └── Perfil.tsx    # Tela de perfil (compartilhada entre todos os perfis)
│       ├── ong/
│       │   └── AcoesSociais.tsx  # CRUD de ações sociais (Rep. da ONG)
│       └── admin/
│           └── Usuarios.tsx      # CRUD de usuários (Administrador TCHO)
├── services/
│   └── api.ts                # Interfaces e stubs de requisição (prontos para C# .NET)
├── App.tsx                   # Roteamento central (React Router)
└── main.tsx                  # Ponto de entrada do React
```

## Páginas e Rotas

| Rota | Componente | Descrição |
|---|---|---|
| `/` | `Home` | Landing page da TCHO |
| `/login` | `Login` | Autenticação |
| `/cadastro` | `Cadastro` | Registro de voluntário (3 etapas) |
| `/esqueci-senha` | `EsqueciSenha` | Recuperação de senha |
| `/eventos` | `Eventos` | Listagem de ações sociais com filtros |
| `/dashboard` | `Dashboard` | Painel de gestão CRM |

## CRM Dashboard (`/dashboard`)

Painel de gestão com sidebar de navegação lateral e telas específicas por perfil. O perfil ativo é definido pelo query param `?tipo=`:

| Tipo (`?tipo=`) | Label | Cor | Telas disponíveis |
|---|---|---|---|
| `voluntario` | Voluntário | Azul | Perfil |
| `empresa` | Rep. da Empresa | Laranja | Perfil |
| `ong` | Rep. da ONG | Verde | Perfil · Ações Sociais |
| `admin` | Administrador | Vermelho | Perfil · Usuários |

### Funcionalidades por perfil

**Perfil** (todos os perfis):
- Exibe: nome, email, telefone, CPF mascarado, status e tipo de conta
- Rep. da Empresa vê o campo **empresa vinculada**
- Rep. da ONG vê o campo **ONG vinculada**

**Ações Sociais** (Rep. da ONG):
- Formulário para criação de novas ações sociais (título, local, datas, vagas, status, descrição)
- Modal de confirmação antes de criar
- Listagem em tabela com botões **Editar** (modal) e **Excluir** (modal de confirmação)

**Usuários** (Administrador):
- Formulário para criação de usuários com dropdown de tipo (`voluntario`, `empresa`, `ong`, `admin`)
- Modal de confirmação antes de criar
- Listagem em tabela com badges coloridos por tipo, botões **Editar** e **Excluir** com confirmações

> **Simulação de perfil**: no rodapé da sidebar há um seletor "Simulando como" que permite navegar entre os 4 perfis sem alterar a URL manualmente. No ambiente real, o perfil será detectado pelo token JWT da sessão.

## Modelo Relacional

As principais entidades mapeadas pelo frontend:

| Tabela | Campos |
|---|---|
| `usuario` | id, nome, email, senha_hash, tipo, cpf_img, telefone, status, data_cadastro |
| `acao_social` | id, ong_id, titulo, descricao, local, data_inicio, data_fim, vagas, status |
| `inscricao` | id, voluntario_id, acao_id, qr_token, check_in, check_out, horas_validadas, data_inscricao |
| `cupom` | id, empresa_id, voluntario_id, acao_id, codigo, beneficio, validade, status, data_emissao |
| `resgate_cupom` | id, cupom_id, data_resgate, local_resgate |
| `avaliacoes` | id, acao_id, autor_id, nota, comentario, data |

## Design System

- **Primária**: `#0d6efd` (azul)
- **Tipografia**: Inter (Google Fonts)
- **CSS**: Vanilla CSS com variáveis em `index.css`
- **Sidebar do dashboard**: fundo dark `#0f1117` com gradiente
- **Badges por perfil**: azul (voluntário) · laranja (empresa) · verde (ONG) · vermelho (admin)

## Como Executar

Certifique-se de ter o [Node.js](https://nodejs.org/) instalado.

```bash
# Instalar dependências
npm install

# Executar em modo desenvolvimento
npm run dev

# Gerar build de produção
npm run build
```

## Integração com Backend C# .NET

O arquivo `src/services/api.ts` contém as interfaces TypeScript e stubs de função comentados com `fetch()`. Para conectar ao backend:

1. Descomente a chamada `fetch()` em cada função
2. Substitua a URL pelo endpoint real: `https://your-dotnet-api.com/api/...`
3. Remova os retornos de array vazio (`return []`)