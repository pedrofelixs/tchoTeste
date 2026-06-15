using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/regras-cupom")]
[Authorize(Policy = "AdminOrEmpresa")]
public class RegrasCupomController(
    IRegrasCupomService service,
    IEmpresaRepository empresaRepository) : ControllerBase
{
    private string? UserEmail =>
        User.FindFirstValue(JwtRegisteredClaimNames.Email)
        ?? User.FindFirstValue(ClaimTypes.Email);

    private bool IsAdmin => User.IsInRole("Admin");

    private async Task<Empresa?> GetUserEmpresaAsync() =>
        UserEmail is null ? null : await empresaRepository.GetByEmailAsync(UserEmail);

    /// <summary>Catálogo público (qualquer usuário autenticado) — todas as regras de todas as empresas.</summary>
    [HttpGet("catalogo")]
    [Authorize]
    public async Task<IActionResult> GetCatalogo() =>
        Ok(await service.GetAllAsync());

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        if (IsAdmin)
            return BadRequest(new ErrorResponse { Message = "Admin deve filtrar por empresa." });

        var empresa = await GetUserEmpresaAsync();
        if (empresa is null)
            return BadRequest(new ErrorResponse { Message = "Cadastre o perfil da empresa antes de gerenciar cupons." });

        return Ok(await service.GetByEmpresaAsync(empresa.Id));
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id)
    {
        var regra = await service.GetByIdAsync(id);

        if (!IsAdmin)
        {
            var empresa = await GetUserEmpresaAsync();
            if (empresa is null || regra.EmpresaId != empresa.Id)
                return StatusCode(403, new ErrorResponse { Message = "Sem permissão para acessar esta regra." });
        }

        return Ok(regra);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] RegrasCupomRequest request)
    {
        var empresa = await GetUserEmpresaAsync();
        if (empresa is null)
            return BadRequest(new ErrorResponse { Message = "Cadastre o perfil da empresa antes de criar regras de cupom." });

        try
        {
            var regra = await service.CreateAsync(empresa.Id, request);
            return CreatedAtAction(nameof(GetById), new { id = regra.Id }, regra);
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new ErrorResponse { Message = ex.Message });
        }
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] RegrasCupomRequest request)
    {
        var empresa = await GetUserEmpresaAsync();
        if (empresa is null)
            return BadRequest(new ErrorResponse { Message = "Empresa não encontrada." });

        try
        {
            var regra = await service.UpdateAsync(id, empresa.Id, request);
            return Ok(regra);
        }
        catch (KeyNotFoundException)   { return NotFound(); }
        catch (UnauthorizedAccessException ex) { return StatusCode(403, new ErrorResponse { Message = ex.Message }); }
        catch (InvalidOperationException ex)   { return Conflict(new ErrorResponse { Message = ex.Message }); }
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var empresa = await GetUserEmpresaAsync();
        if (empresa is null)
            return BadRequest(new ErrorResponse { Message = "Empresa não encontrada." });

        try
        {
            await service.DeleteAsync(id, empresa.Id);
            return NoContent();
        }
        catch (KeyNotFoundException)           { return NotFound(); }
        catch (UnauthorizedAccessException ex) { return StatusCode(403, new ErrorResponse { Message = ex.Message }); }
    }
}
