# PROVA DE AUTORIA — Guia Passo-a-Passo

**Objetivo:** Demonstrar domínio full-stack alterando uma entidade (adicionar/remover campo) em toda a stack: Banco → Backend → Frontend.

**Exemplo prático:** Adicionar campo `CargaHoraria` (int) na entidade `AcaoSocial`.

---

## 1️⃣ BACKEND — Alterar Modelo

### 1.1 Atualizar Entity (C#)
**Arquivo:** `TCHO/Models/AcaoSocial.cs`

```csharp
public class AcaoSocial
{
    public int Id { get; set; }
    public int? OngId { get; set; }
    public Ong? Ong { get; set; }
    public string Titulo { get; set; } = string.Empty;
    public string Descricao { get; set; } = string.Empty;
    public string Local { get; set; } = string.Empty;
    public int Vagas { get; set; }
    public int CargaHoraria { get; set; }  // ← NOVO CAMPO
    public DateTime DataInicio { get; set; }
    public DateTime DataFim { get; set; }
    public string Status { get; set; } = "em-breve";
    public DateTime CriadoEm { get; set; } = DateTime.UtcNow;
}
```

### 1.2 Atualizar DTO de Request
**Arquivo:** `TCHO/Models/AcaoSocialRequest.cs`

```csharp
using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class AcaoSocialRequest
{
    [Required] public string Titulo { get; set; } = string.Empty;
    [Required] public string Descricao { get; set; } = string.Empty;
    [Required] public string Local { get; set; } = string.Empty;
    [Range(0, int.MaxValue)] public int Vagas { get; set; }
    [Range(1, int.MaxValue)] public int CargaHoraria { get; set; }  // ← NOVO CAMPO
    [Required] public DateTime DataInicio { get; set; }
    [Required] public DateTime DataFim { get; set; }
    [Required] public string Status { get; set; } = "em-breve";
    public int? OngId { get; set; }
}
```

---

## 2️⃣ BANCO DE DADOS — ALTER Direto (Sem Migrations)

**Abordagem:** Executar SQL direto no banco PostgreSQL (Supabase). Não usar EF Core migrations.

Execute no SQL Editor (Supabase Console ou pgAdmin):

```sql
ALTER TABLE "AcoesSociais" ADD COLUMN "CargaHoraria" INT NOT NULL DEFAULT 0;
```

**Verificar resultado:**
```sql
SELECT * FROM "AcoesSociais" LIMIT 1;
-- Deve aparecer coluna "CargaHoraria" com valor 0
```

**No script CREATE TABLE (linha ~82):**

```sql
CREATE TABLE IF NOT EXISTS "AcoesSociais" (
    "Id"            SERIAL PRIMARY KEY,
    "OngId"         INT REFERENCES "Ongs"("Id") ON DELETE SET NULL,
    "Titulo"        TEXT NOT NULL,
    "Descricao"     TEXT NOT NULL,
    "Local"         TEXT NOT NULL,
    "Vagas"         INT NOT NULL DEFAULT 0,
    "CargaHoraria"  INT NOT NULL DEFAULT 0,  -- ← NOVO CAMPO
    "DataInicio"    TIMESTAMPTZ NOT NULL,
    "DataFim"       TIMESTAMPTZ NOT NULL,
    "Status"        TEXT NOT NULL DEFAULT 'em-breve'
        CHECK ("Status" IN ('em-breve','em-andamento','concluido')),
    "CriadoEm"      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

---

## 3️⃣ BACKEND — Atualizar Controller e Repository

### 3.1 Controller (AcaoSocialController.cs)

Garanta que POST/PUT usam `AcaoSocialRequest`:

```csharp
[HttpPost]
public async Task<ActionResult<AcaoSocial>> Create([FromBody] AcaoSocialRequest request)
{
    var acaoSocial = new AcaoSocial
    {
        Titulo = request.Titulo,
        Descricao = request.Descricao,
        Local = request.Local,
        Vagas = request.Vagas,
        CargaHoraria = request.CargaHoraria,  // ← NOVO CAMPO
        DataInicio = request.DataInicio,
        DataFim = request.DataFim,
        Status = request.Status,
        OngId = request.OngId
    };

    await _repository.AddAsync(acaoSocial);
    await _repository.SaveAsync();
    
    return CreatedAtAction(nameof(GetById), new { id = acaoSocial.Id }, acaoSocial);
}

[HttpPut("{id}")]
public async Task<IActionResult> Update(int id, [FromBody] AcaoSocialRequest request)
{
    var acaoSocial = await _repository.GetByIdAsync(id);
    if (acaoSocial == null) return NotFound();

    acaoSocial.Titulo = request.Titulo;
    acaoSocial.Descricao = request.Descricao;
    acaoSocial.Local = request.Local;
    acaoSocial.Vagas = request.Vagas;
    acaoSocial.CargaHoraria = request.CargaHoraria;  // ← NOVO CAMPO
    acaoSocial.DataInicio = request.DataInicio;
    acaoSocial.DataFim = request.DataFim;
    acaoSocial.Status = request.Status;
    acaoSocial.OngId = request.OngId;

    _repository.Update(acaoSocial);
    await _repository.SaveAsync();
    
    return NoContent();
}
```

### 3.2 Repository (se houver lógica custom)

Se houver repository pattern, garanta que o mapper inclui o novo campo:

```csharp
public async Task<AcaoSocial> CreateFromRequestAsync(AcaoSocialRequest request)
{
    var acaoSocial = new AcaoSocial
    {
        Titulo = request.Titulo,
        Descricao = request.Descricao,
        Local = request.Local,
        Vagas = request.Vagas,
        CargaHoraria = request.CargaHoraria,  // ← NOVO CAMPO
        DataInicio = request.DataInicio,
        DataFim = request.DataFim,
        Status = request.Status,
        OngId = request.OngId,
        CriadoEm = DateTime.UtcNow
    };
    
    await AddAsync(acaoSocial);
    return acaoSocial;
}
```

### 3.3 Testar Backend

```bash
# Executar backend
dotnet run

# Testar POST com novo campo via Swagger (http://localhost:5200/swagger)
# ou Postman:
POST http://localhost:5200/api/acoessociais
Content-Type: application/json

{
  "titulo": "Limpeza de Praia",
  "descricao": "Ação de limpeza ambiental",
  "local": "Praia Central",
  "vagas": 20,
  "cargaHoraria": 4,
  "dataInicio": "2026-05-10T09:00:00Z",
  "dataFim": "2026-05-10T13:00:00Z",
  "status": "em-breve",
  "ongId": 1
}
```

---

## 4️⃣ FRONTEND — Atualizar Types e API

### 📍 LOCALIZAÇÃO NO FRONTEND
**Página principal:** `src/pages/dashboard/ong/AcoesSociais.tsx`
- Exibe lista de ações sociais criadas pela ONG
- Contém formulário de criação/edição
- Melhor local para testar campo novo

**Fluxo de acesso:** Dashboard → Menu ONG → Ações Sociais

### 4.1 Atualizar TypeScript Types
**Arquivo:** `tcho_frontend/src/services/api.ts` (ou arquivo de types)

```typescript
export interface AcaoSocial {
    id: number;
    ongId?: number | null;
    titulo: string;
    descricao: string;
    local: string;
    vagas: number;
    cargaHoraria: number;  // ← NOVO CAMPO
    dataInicio: string;
    dataFim: string;
    status: 'em-breve' | 'em-andamento' | 'concluido';
    criadoEm?: string;
}

export interface AcaoSocialInput {
    titulo: string;
    descricao: string;
    local: string;
    vagas: number;
    cargaHoraria: number;  // ← NOVO CAMPO
    dataInicio: string;
    dataFim: string;
    status: 'em-breve' | 'em-andamento' | 'concluido';
    ongId?: number | null;
}
```

### 4.2 Atualizar Chamadas de API
**Arquivo:** `tcho_frontend/src/services/api.ts`

```typescript
// GET todas as ações
export async function getAcoesSociais(): Promise<AcaoSocial[]> {
    const response = await fetch(`${BASE_URL}/api/acoessociais`, {
        headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.json();
}

// POST criar nova ação
export async function createAcaoSocial(data: AcaoSocialRequest): Promise<AcaoSocial> {
    const response = await fetch(`${BASE_URL}/api/acoessociais`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    });
    return response.json();
}

// PUT atualizar ação
export async function updateAcaoSocial(id: number, data: AcaoSocialRequest): Promise<void> {
    const response = await fetch(`${BASE_URL}/api/acoessociais/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(data)
    });
    
    if (!response.ok) throw new Error('Falha ao atualizar ação social');
}
```

### 4.3 Atualizar Componente de Página
**Arquivo principal:** `tcho_frontend/src/pages/dashboard/ong/AcoesSociais.tsx`

**Passo 1:** Atualizar `EMPTY_FORM` para incluir novo campo
```typescript
const EMPTY_FORM: AcaoSocialInput = {
  titulo: '',
  descricao: '',
  local: '',
  dataInicio: '',
  dataFim: '',
  vagas: 0,
  cargaHoraria: 0,  // ← NOVO CAMPO
  status: 'em-breve',
};
```

**Passo 2:** Adicionar input no formulário (dentro do JSX de modal/form)
```typescript
<input 
  type="number" 
  name="cargaHoraria" 
  placeholder="Carga Horária (horas)" 
  value={formData.cargaHoraria}
  onChange={(e) => setFormData(prev => ({ ...prev, cargaHoraria: parseInt(e.target.value) || 0 }))}
  required
/>
```

**Passo 3:** Exibir em linha da tabela/card
```typescript
<td>{acao.cargaHoraria} horas</td>  {/* ← NOVO CAMPO */}
```

---

## 5️⃣ TESTES

### 5.1 Teste Backend
- ✅ Swagger GET /api/acoessociais (verifica se campo aparece)
- ✅ POST com novo campo `cargaHoraria`
- ✅ PUT atualizando campo
- ✅ Validação (Range em `CargaHoraria`)

### 5.2 Teste Frontend
```bash
cd tcho_frontend
npm run dev
# Abrir http://localhost:5173
# Fazer login como ONG
# Navegar para Dashboard → Ações Sociais
# Testar criação/edição com novo campo
# Verificar se campo aparece na listagem
```

### 5.3 Teste E2E Full-Stack
1. ✅ Banco: ALTER TABLE executado
2. ✅ Backend: Model, DTO, Controller com `CargaHoraria`
3. ✅ Frontend: types + formulário + exibição
4. ✅ Fluxo: Criar ação → verificar em Swagger → editar no frontend → atualizar

---

## 6️⃣ CHECKLIST DE CONCLUSÃO

- [ ] **Banco:** ALTER TABLE executado no PostgreSQL/Supabase
- [ ] **Backend:**
  - [ ] Model C# atualizado (`AcaoSocial.cs`)
  - [ ] DTO atualizado (`AcaoSocialRequest.cs`)
  - [ ] Controller POST/PUT atualizados com novo campo
  - [ ] Testes em Swagger/Postman
- [ ] **Frontend:**
  - [ ] TypeScript types atualizados (`src/services/api.ts`)
  - [ ] `EMPTY_FORM` atualizado em `AcoesSociais.tsx`
  - [ ] Input no formulário
  - [ ] Campo exibido em lista/tabela
  - [ ] Testes em navegador (create/edit/view)
- [ ] **Commit com mensagem clara:**
  ```
  feat: adicionar campo CargaHoraria em AcaoSocial (sem migrations)
  
  - ALTER TABLE direto no banco
  - Model/DTO/Controller atualizados
  - Frontend types + formulário + listagem
  ```

---

## 📌 VARIAÇÕES

### Remover Campo
Inverta o processo (SEM migrations):
1. **Banco:** `ALTER TABLE "AcoesSociais" DROP COLUMN "CargaHoraria";`
2. Remover do Model e DTO C#
3. Remover do Controller POST/PUT
4. Remover do `EMPTY_FORM` e input do formulário
5. Remover das types TypeScript
6. Remover da exibição em lista

### Alterar Tipo de Campo
Ex: `int` → `string`
1. **Banco:** `ALTER TABLE "AcoesSociais" ALTER COLUMN "CargaHoraria" TYPE varchar(50);`
2. Atualizar type em C# (string) e DTO
3. Remover/ajustar validação (Range não vale mais)
4. TypeScript types (number → string)
5. UI (INPUT number → INPUT text ou SELECT)

---

## 🔗 Referências
- **Backend:** `TCHO/Models/` e `TCHO/Controllers/AcaoSocialController.cs`
- **Frontend:** `tcho_frontend/src/services/api.ts` e `tcho_frontend/src/pages/dashboard/`
- **Database:** `TCHO/Data/supabase_schema.sql`
- **EF Migrations:** `TCHO/Migrations/`

---

**Data de Criação:** 2026-05-03  
**Autor:** Pedro Felix Silva  
**Proposito:** Prova de Autoria Full-Stack TCHO
