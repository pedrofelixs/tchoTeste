using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class VoluntarioRequest
{
    [Required] public string Nome { get; set; } = string.Empty;
    [Required] public string CPF { get; set; } = string.Empty;
    [Required, EmailAddress] public string Email { get; set; } = string.Empty;
    [Required] public string Telefone { get; set; } = string.Empty;
    [Required] public DateOnly DataNascimento { get; set; }
    [Required] public string Habilidades { get; set; } = string.Empty;
    [Required] public string Disponibilidade { get; set; } = string.Empty;
    [Required] public string Cidade { get; set; } = string.Empty;
    [Required] public string Estado { get; set; } = string.Empty;
}
