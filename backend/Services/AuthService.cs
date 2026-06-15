using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.IdentityModel.Tokens;
using TCHO.Interfaces.Repository;
using TCHO.Interfaces.Services;
using TCHO.Models;

namespace TCHO.Services;

public class AuthService(
    IUserRepository userRepository,
    IVoluntarioRepository voluntarioRepository,
    IEmailService emailService,
    IConfiguration configuration) : IAuthService
{
    public async Task<string> RegisterAsync(RegisterRequest request)
    {
        if (await userRepository.EmailExistsAsync(request.Email))
            throw new InvalidOperationException("E-mail já cadastrado.");

        var user = new User
        {
            Nome = request.Nome,
            Sobrenome = request.Sobrenome,
            Email = request.Email,
            Telefone = request.Telefone,
            CPF = request.CPF,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password),
            PasswordPlain = request.Password, // ⚠️ apenas para fins acadêmicos
            Role = request.Role
        };

        await userRepository.AddAsync(user);

        if (request.Role == UserRole.Voluntario)
        {
            var voluntario = new Voluntario
            {
                Nome = $"{request.Nome} {request.Sobrenome}".Trim(),
                CPF = request.CPF,
                Email = request.Email,
                Telefone = request.Telefone,
                DataNascimento = DateOnly.MinValue,
            };
            await voluntarioRepository.AddAsync(voluntario);
        }

        return GenerateJwtToken(user);
    }

    public async Task<string> LoginAsync(LoginRequest request)
    {
        var user = await userRepository.GetByEmailAsync(request.Email)
            ?? throw new UnauthorizedAccessException("Credenciais inválidas.");

        if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Credenciais inválidas.");

        return GenerateJwtToken(user);
    }

    public async Task ForgotPasswordAsync(ForgotPasswordRequest request)
    {
        var user = await userRepository.GetByEmailAsync(request.Email);

        // Retorno genérico para não revelar se o e-mail existe
        if (user is null) return;

        user.PasswordResetToken = GenerateResetCode();
        user.PasswordResetTokenExpiry = DateTime.UtcNow.AddHours(1);

        await userRepository.UpdateAsync(user);

        await emailService.SendPasswordResetAsync(user.Email, user.Nome, user.PasswordResetToken);
    }

    public async Task ResetPasswordAsync(ResetPasswordRequest request)
    {
        var user = await userRepository.GetByResetTokenAsync(request.Token)
            ?? throw new InvalidOperationException("Token inválido ou expirado.");

        if (user.PasswordResetTokenExpiry < DateTime.UtcNow)
            throw new InvalidOperationException("Token inválido ou expirado.");

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        user.PasswordPlain = request.NewPassword; // ⚠️ apenas para fins acadêmicos
        user.PasswordResetToken = null;
        user.PasswordResetTokenExpiry = null;

        await userRepository.UpdateAsync(user);
    }

    private string GenerateJwtToken(User user)
    {
        var jwtSettings = configuration.GetSection("Jwt");
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSettings["Key"]!));

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(JwtRegisteredClaimNames.Name, user.Nome),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: jwtSettings["Issuer"],
            audience: jwtSettings["Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256)
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static string GenerateResetCode() =>
        RandomNumberGenerator.GetInt32(100000, 999999).ToString();
}
