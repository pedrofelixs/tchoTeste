using System.ComponentModel.DataAnnotations;

namespace TCHO.Models;

public class InscricaoVoluntarioRequest
{
    [Required(ErrorMessage = "Nome é obrigatório.")]
    [MaxLength(100)]
    public string Nome { get; set; } = string.Empty;

    [Required(ErrorMessage = "Sobrenome é obrigatório.")]
    [MaxLength(100)]
    public string Sobrenome { get; set; } = string.Empty;

    [Required(ErrorMessage = "E-mail é obrigatório.")]
    [EmailAddress(ErrorMessage = "E-mail inválido.")]
    [MaxLength(200)]
    public string Email { get; set; } = string.Empty;
}
