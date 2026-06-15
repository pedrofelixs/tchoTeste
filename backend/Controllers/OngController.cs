using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Controllers;

[ApiController]
[Route("api/ongs")]
[Authorize]
public class OngController(IOngService service, IOngRepository ongRepository) : ControllerBase
{
    [HttpGet]
    public async Task<IActionResult> GetAll() =>
        Ok(await service.GetAllAsync());

    /// <summary>
    /// Retorna a ONG vinculada ao e-mail do usuário autenticado.
    /// Retorna 404 se ainda não houver ONG cadastrada para este usuário.
    /// </summary>
    [HttpGet("minha")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> GetMinha()
    {
        var email = User.FindFirstValue(JwtRegisteredClaimNames.Email)
                    ?? User.FindFirstValue(ClaimTypes.Email);

        if (string.IsNullOrEmpty(email))
            return StatusCode(401, new ErrorResponse { Message = "Não autorizado." });

        var ong = await ongRepository.GetByEmailAsync(email);
        if (ong is null) return NotFound(new ErrorResponse { Message = "Sua ONG ainda não foi cadastrada no perfil." });

        return Ok(ong);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id) =>
        Ok(await service.GetByIdAsync(id));

    [HttpPost]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> Create([FromBody] OngRequest request)
    {
        var email = User.FindFirstValue(JwtRegisteredClaimNames.Email)
                    ?? User.FindFirstValue(ClaimTypes.Email);
        if (!string.IsNullOrEmpty(email))
            request.Email = email;

        var ong = await service.CreateAsync(request);
        return CreatedAtAction(nameof(GetById), new { id = ong.Id }, ong);
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "AdminOrOng")]
    public async Task<IActionResult> Update(int id, [FromBody] OngRequest request) =>
        Ok(await service.UpdateAsync(id, request));

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        await service.DeleteAsync(id);
        return NoContent();
    }
}