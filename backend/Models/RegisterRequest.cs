using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace TCHO.Models;

public class RegisterRequest
{
    [Required]
    public string Nome { get; set; } = string.Empty;

    [Required]
    public string Sobrenome { get; set; } = string.Empty;

    [Required, EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Telefone { get; set; } = string.Empty;

    [Required]
    public string CPF { get; set; } = string.Empty;

    [Required, MinLength(8)]
    public string Password { get; set; } = string.Empty;

    [JsonConverter(typeof(JsonStringEnumConverter))]
    public UserRole Role { get; set; } = UserRole.Voluntario;
}
