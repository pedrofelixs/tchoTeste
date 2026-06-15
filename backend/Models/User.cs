namespace TCHO.Models;

public class User
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public string Sobrenome { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Telefone { get; set; } = string.Empty;
    public string CPF { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    /// <summary>⚠️ Apenas para fins acadêmicos — armazena a senha em texto plano.</summary>
    public string PasswordPlain { get; set; } = string.Empty;
    public UserRole Role { get; set; } = UserRole.Voluntario;
    public UserStatus Status { get; set; } = UserStatus.Ativo;
    public string? PasswordResetToken { get; set; }
    public DateTime? PasswordResetTokenExpiry { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
