using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/cupons")]
public class CupomController(
    ICupomService cupomService,
    IVoluntarioRepository voluntarioRepository) : ControllerBase
{
    private string? UserEmail =>
        User.FindFirstValue(JwtRegisteredClaimNames.Email)
        ?? User.FindFirstValue(ClaimTypes.Email);

    /// <summary>Voluntário logado lista seus próprios cupons.</summary>
    [HttpGet("meus")]
    [Authorize(Policy = "AdminOrVoluntario")]
    public async Task<IActionResult> GetMeus()
    {
        var voluntario = UserEmail is null ? null : await voluntarioRepository.GetByEmailAsync(UserEmail);
        if (voluntario is null)
            return BadRequest(new ErrorResponse { Message = "Cadastre seu perfil de voluntário para ver cupons." });

        return Ok(await cupomService.GetByVoluntarioAsync(voluntario.Id));
    }

    /// <summary>Empresa resgata cupom pelo token (valida no estabelecimento).</summary>
    [HttpPost("resgatar/{token}")]
    [Authorize(Policy = "AdminOrEmpresa")]
    public async Task<IActionResult> Resgatar(string token)
    {
        try
        {
            var cupom = await cupomService.ResgatarAsync(token);
            return Ok(cupom);
        }
        catch (KeyNotFoundException ex)        { return NotFound(new ErrorResponse { Message = ex.Message }); }
        catch (InvalidOperationException ex)   { return Conflict(new ErrorResponse { Message = ex.Message }); }
    }
}
