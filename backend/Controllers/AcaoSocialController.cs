using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/acoes-sociais")]
public class AcaoSocialController(
    IAcaoSocialService service,
    IOngRepository ongRepository,
    IVoluntarioRepository voluntarioRepository,
    IUserRepository userRepository,
    IRegrasCupomRepository regrasCupomRepository) : ControllerBase
{
    // ── Helpers ───────────────────────────────────────────────────────────────

    private string? UserEmail =>
        User.FindFirstValue(JwtRegisteredClaimNames.Email)
        ?? User.FindFirstValue(ClaimTypes.Email);

    private bool IsAdmin =>
        User.IsInRole("Admin");

    /// <summary>
    /// Retorna a ONG do usuário autenticado, ou null se não houver.
    /// Admins não precisam ter ONG vinculada.
    /// </summary>
    private async Task<Ong?> GetUserOngAsync() =>
        UserEmail is null ? null : await ongRepository.GetByEmailAsync(UserEmail);

    private async Task<Voluntario?> GetUserVoluntarioAsync() =>
        UserEmail is null ? null : await voluntarioRepository.GetByEmailAsync(UserEmail);

    // ── Endpoints públicos (RF2) ──────────────────────────────────────────────

    /// <summary>RF2 — Qualquer visitante pode listar ações sociais.</summary>
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> GetAll() =>
        Ok(await service.GetAllAsync());

    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetById(int id)
    {
        var acao = await service.GetByIdAsync(id);
        acao.IsPatrocinada = await regrasCupomRepository.ExistsForAcaoSocialAsync(id);
        return Ok(acao);
    }

    // ── Ações da ONG autenticada (RF4) ────────────────────────────────────────

    /// <summary>
    /// RF4 — Retorna somente as ações sociais da ONG do usuário autenticado.
    /// Admin vê todas.
    /// </summary>
    [HttpGet("minhas")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> GetMinhas()
    {
        if (IsAdmin)
            return Ok(await service.GetAllAsync());

        var ong = await GetUserOngAsync();
        if (ong is null)
            return Ok(Enumerable.Empty<AcaoSocial>()); // ONG ainda não cadastrada

        var todas = await service.GetAllAsync();
        return Ok(todas.Where(a => a.OngId == ong.Id));
    }

    // ── Escrita (RF4) — somente Admin ou ONG dona da ação ────────────────────

    /// <summary>RF4 — Cria ação social. ONG rep tem OngId preenchido automaticamente.</summary>
    [HttpPost]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> Create([FromBody] AcaoSocialRequest request)
    {
        if (!IsAdmin)
        {
            var ong = await GetUserOngAsync();
            if (ong is null)
                return BadRequest(new ErrorResponse { Message = "Cadastre sua ONG no perfil antes de criar ações sociais." });

            // Força o OngId para a ONG do representante logado
            request.OngId = ong.Id;
        }

        var acao = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = acao.Id }, acao);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> Update(int id, [FromBody] AcaoSocialRequest request)
    {
        if (!IsAdmin)
        {
            var existing = await service.GetByIdAsync(id);
            var ong = await GetUserOngAsync();

            if (ong is null || existing.OngId != ong.Id)
                return StatusCode(403, new ErrorResponse { Message = "Você não tem permissão para editar esta ação social." }); // não é dono desta ação
        }

        return Ok(await service.UpdateAsync(id, request));
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> Delete(int id)
    {
        if (!IsAdmin)
        {
            var existing = await service.GetByIdAsync(id);
            var ong = await GetUserOngAsync();

            if (ong is null || existing.OngId != ong.Id)
                return StatusCode(403, new ErrorResponse { Message = "Você não tem permissão para excluir esta ação social." });
        }

        await service.DeleteAsync(id);
        return NoContent();
    }

    // ── Inscrições do próprio voluntário ─────────────────────────────────────

    [HttpGet("minhas-inscricoes")]
    [Authorize(Policy = "AdminOrVoluntario")]
    public async Task<IActionResult> GetMinhasInscricoes()
    {
        var voluntario = await GetUserVoluntarioAsync();
        if (voluntario is null) return Ok(Array.Empty<object>());

        var inscricoes = await service.GetMinhasInscricoesAsync(voluntario.Id);
        return Ok(inscricoes.Select(i => new { acaoSocialId = i.AcaoSocialId, inscricaoId = i.InscricaoId, status = i.Status }));
    }

    [HttpDelete("{id}/desincrever")]
    [Authorize(Policy = "AdminOrVoluntario")]
    public async Task<IActionResult> Desincrever(int id)
    {
        var voluntario = await GetUserVoluntarioAsync();
        if (voluntario is null)
            return BadRequest(new ErrorResponse { Message = "Perfil de voluntário não encontrado." });

        await service.DesincreverVoluntarioAsync(id, voluntario.Id);
        return NoContent();
    }

    // ── Inscrição de Voluntário ───────────────────────────────────────────────

    [HttpPost("{id}/inscrever")]
    [Authorize(Policy = "AdminOrVoluntario")]
    public async Task<IActionResult> Inscrever(int id)
    {
        var voluntario = await GetUserVoluntarioAsync();

        if (voluntario is null)
        {
            // Usuário registrado antes da criação automática de perfil — cria agora
            var user = UserEmail is not null ? await userRepository.GetByEmailAsync(UserEmail) : null;
            if (user is null)
                return BadRequest(new ErrorResponse { Message = "Usuário não encontrado." });

            var novoVoluntario = new Voluntario
            {
                Nome = $"{user.Nome} {user.Sobrenome}".Trim(),
                CPF = user.CPF,
                Email = user.Email,
                Telefone = user.Telefone,
                DataNascimento = DateOnly.MinValue,
            };
            await voluntarioRepository.AddAsync(novoVoluntario);
            voluntario = novoVoluntario;
        }

        var inscricao = await service.InscreverVoluntarioAsync(id, voluntario.Id);

        return Ok(new { Message = "Inscrição realizada com sucesso!", InscricaoId = inscricao.Id });
    }

    // ── Listagem de inscrições ────────────────────────────────────────────────

    [HttpGet("{id}/inscricoes")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> GetInscricoes(int id) =>
        Ok(await service.GetInscricoesAsync(id));

    [HttpGet("{id}/inscritos")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> GetInscritos(int id)
    {
        var inscricoes = await service.GetInscricoesAsync(id);
        var result = inscricoes.Select(i => new
        {
            i.Id,
            i.VoluntarioId,
            Nome = i.NomeVoluntario,
            Email = i.EmailVoluntario,
            Presente = i.Status == "presente",
        });
        return Ok(result);
    }

    [HttpDelete("{acaoId}/inscricoes/{inscricaoId}")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> RemoverInscricao(int acaoId, int inscricaoId, [FromQuery] string tipo)
    {
        if (!IsAdmin)
        {
            var acao = await service.GetByIdAsync(acaoId);
            var ong  = await GetUserOngAsync();
            if (ong is null || acao.OngId != ong.Id)
                return StatusCode(403, new ErrorResponse { Message = "Sem permissão para remover inscrições desta ação." });
        }

        await service.RemoverInscricaoAsync(inscricaoId, tipo);
        return NoContent();
    }

    [HttpPut("{acaoId}/inscricoes/{inscricaoId}/status")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> AtualizarStatus(int acaoId, int inscricaoId, [FromBody] AtualizarStatusRequest request)
    {
        if (!IsAdmin)
        {
            var acao = await service.GetByIdAsync(acaoId);
            var ong = await GetUserOngAsync();
            if (ong is null || acao.OngId != ong.Id)
                return StatusCode(403, new ErrorResponse { Message = "Você não tem permissão para alterar inscrições desta ação." });
        }

        var resultado = await service.AtualizarStatusInscricaoAsync(inscricaoId, request.Status, request.Tipo);
        return Ok(resultado);
    }

    // ── RF7 — Inscrição anônima de voluntário (sem login) ─────────────────────

    [HttpPost("{id}/inscrever-voluntario")]
    [AllowAnonymous]
    public async Task<IActionResult> InscreverVoluntario(int id, [FromBody] InscricaoVoluntarioRequest request)
    {
        var inscricao = await service.InscreverAnonimoAsync(id, request.Nome, request.Sobrenome, request.Email);
        return Ok(new { Message = "Inscrição realizada com sucesso! Você receberá um e-mail de confirmação.", InscricaoId = inscricao.Id });
    }

    [HttpPost("{acaoId}/confirmar-presenca/{inscricaoId}")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> ConfirmarPresenca(int acaoId, int inscricaoId)
    {
        if (!IsAdmin)
        {
            var acao = await service.GetByIdAsync(acaoId);
            var ong = await GetUserOngAsync();

            if (ong is null || acao.OngId != ong.Id)
                return StatusCode(403, new ErrorResponse { Message = "Você não tem permissão para confirmar presença nesta ação social." });
        }

        try
        {
            await service.ConfirmarPresencaAsync(acaoId, inscricaoId);
            return Ok(new { Message = "Presença confirmada e pontos atribuídos ao voluntário com sucesso!" });
        }
        catch (Exception ex)
        {
            return BadRequest(new ErrorResponse { Message = ex.Message });
        }
    }
}