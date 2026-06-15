using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TCHO.Interfaces.Repository;
using TCHO.Models;

namespace TCHO.Controllers;

public record UpdateMeRequest(string Nome, string? Sobrenome, string? Telefone);
public record UpdateUsuarioAdminRequest(UserRole Role, UserStatus Status);

[ApiController]
[Route("api/usuarios")]
[Authorize]
public class UsuarioController(IUserRepository userRepository, IVoluntarioRepository voluntarioRepository) : ControllerBase
{
    private string? UserEmail =>
        User.FindFirstValue(JwtRegisteredClaimNames.Email)
        ?? User.FindFirstValue(ClaimTypes.Email);

    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        var sub = User.FindFirstValue(JwtRegisteredClaimNames.Sub)
                  ?? User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(sub, out var userId))
            return StatusCode(401, new ErrorResponse { Message = "Não autorizado." });

        var user = await userRepository.GetByIdAsync(userId);
        if (user is null) return NotFound(new ErrorResponse { Message = "Usuário não encontrado." });

        int saldoPontos = 0;
        if (user.Role == UserRole.Voluntario && UserEmail is not null)
        {
            var voluntario = await voluntarioRepository.GetByEmailAsync(UserEmail);
            saldoPontos = voluntario?.SaldoPontos ?? 0;
        }

        return Ok(new
        {
            id = user.Id,
            nome = user.Nome,
            sobrenome = user.Sobrenome,
            email = user.Email,
            telefone = user.Telefone,
            cpf = user.CPF,
            tipo = user.Role.ToString().ToLower(),
            status = user.Status.ToString().ToLower(),
            saldoPontos
        });
    }

    [HttpGet]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> GetAll()
    {
        var users = await userRepository.GetAllAsync();
        return Ok(users.Select(u => new
        {
            id = u.Id,
            nome = $"{u.Nome} {u.Sobrenome}".Trim(),
            email = u.Email,
            telefone = u.Telefone,
            tipo = u.Role.ToString().ToLower(),
            status = u.Status.ToString().ToLower()
        }));
    }

    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe([FromBody] UpdateMeRequest request)
    {
        var sub = User.FindFirstValue(System.IdentityModel.Tokens.Jwt.JwtRegisteredClaimNames.Sub)
                  ?? User.FindFirstValue(ClaimTypes.NameIdentifier);

        if (!int.TryParse(sub, out var userId))
            return StatusCode(401, new ErrorResponse { Message = "Não autorizado." });

        var user = await userRepository.GetByIdAsync(userId);
        if (user is null) return NotFound(new ErrorResponse { Message = "Usuário não encontrado." });

        user.Nome = request.Nome.Trim();
        user.Sobrenome = request.Sobrenome?.Trim() ?? user.Sobrenome;
        user.Telefone = request.Telefone?.Trim() ?? user.Telefone;

        await userRepository.UpdateAsync(user);

        return Ok(new
        {
            id = user.Id,
            nome = user.Nome,
            sobrenome = user.Sobrenome,
            email = user.Email,
            telefone = user.Telefone,
            cpf = user.CPF,
            tipo = user.Role.ToString().ToLower(),
            status = user.Status.ToString().ToLower()
        });
    }

    [HttpPut("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateById(int id, [FromBody] UpdateUsuarioAdminRequest request)
    {
        var user = await userRepository.GetByIdAsync(id);
        if (user is null) return NotFound(new ErrorResponse { Message = "Usuário não encontrado." });

        user.Role = request.Role;
        user.Status = request.Status;

        await userRepository.UpdateAsync(user);

        return Ok(new
        {
            id = user.Id,
            nome = $"{user.Nome} {user.Sobrenome}".Trim(),
            email = user.Email,
            telefone = user.Telefone,
            tipo = user.Role.ToString().ToLower(),
            status = user.Status.ToString().ToLower()
        });
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = await userRepository.GetByIdAsync(id);
        if (user is null) return NotFound(new ErrorResponse { Message = "Usuário não encontrado." });
        await userRepository.DeleteAsync(user);
        return NoContent();
    }
}