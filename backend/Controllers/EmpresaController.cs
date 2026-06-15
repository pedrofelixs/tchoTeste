using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/empresas")]
[Authorize]
public class EmpresaController(IEmpresaService service, IEmpresaRepository empresaRepository) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await service.GetAllAsync());

    /// <summary>
    /// Retorna a Empresa vinculada ao e-mail do usuário autenticado, ou 404.
    /// </summary>
    [HttpGet("minha")]
    [Authorize(Policy = "AdminOrEmpresa")]
    public async Task<IActionResult> GetMinha()
    {
        var email = User.FindFirstValue(JwtRegisteredClaimNames.Email)
                    ?? User.FindFirstValue(ClaimTypes.Email);

        if (string.IsNullOrEmpty(email))
            return StatusCode(401, new ErrorResponse { Message = "Não autorizado." });

        var empresa = await empresaRepository.GetByEmailAsync(email);
        if (empresa is null) return NotFound(new ErrorResponse { Message = "Sua empresa ainda não foi cadastrada no perfil." });

        return Ok(empresa);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Policy = "AdminOrEmpresa")]
    public async Task<IActionResult> Create([FromBody] EmpresaRequest request)
    {
        var email = User.FindFirstValue(JwtRegisteredClaimNames.Email)
                    ?? User.FindFirstValue(ClaimTypes.Email);
        if (!string.IsNullOrEmpty(email))
            request.Email = email;

        var empresa = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = empresa.Id }, empresa);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "AdminOrEmpresa")]
    public async Task<IActionResult> Update(int id, [FromBody] EmpresaRequest request) =>
        Ok(await service.UpdateAsync(id, request));

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id);
        return NoContent();
    }
}